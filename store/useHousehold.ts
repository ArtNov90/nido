import { create } from 'zustand';
import { Task, Member, Household, WeeklyStats, MemberStats, TaskTemplate, XP_QUEST, XP_INVISIBLE } from '../lib/types';
import { supabase } from '../lib/supabase';
import { startOfWeek, endOfWeek, isWithinInterval, parseISO, startOfDay, addDays, format } from 'date-fns';

export interface WeeklyPlanEntry {
  template: TaskTemplate;
  assigned_to: string;
  dayOfWeek: number; // 0=Lun … 6=Dim
}

interface HouseholdState {
  household: Household | null;
  tasks: Task[];
  templates: TaskTemplate[];
  loading: boolean;
  initialized: boolean;
  error: string | null;

  fetchHousehold: (userId: string) => Promise<void>;
  fetchTasks: () => Promise<void>;
  addTask: (task: Omit<Task, 'id' | 'created_at'>) => Promise<void>;
  toggleTask: (taskId: string) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
  reset: () => void;
  setHousehold: (household: Household) => void;

  fetchTemplates: () => Promise<void>;
  addTemplate: (t: Omit<TaskTemplate, 'id' | 'created_at'>) => Promise<void>;
  deleteTemplate: (id: string) => Promise<void>;
  generateWeeklyTasks: (entries: WeeklyPlanEntry[]) => Promise<void>;

  getWeeklyStats: () => WeeklyStats;
  getTasksForDate: (date: Date) => Task[];
}

export const useHousehold = create<HouseholdState>((set, get) => ({
  household: null,
  tasks: [],
  templates: [],
  loading: false,
  initialized: false,
  error: null,

  fetchHousehold: async (userId: string) => {
    set({ loading: true, error: null });
    try {
      const { data: member, error: memberError } = await supabase
        .from('members')
        .select('*, households(*)')
        .eq('user_id', userId)
        .single();

      if (memberError) {
        // PGRST116 = no rows found → user has no team yet, not an error
        if (memberError.code === 'PGRST116') {
          set({ loading: false, initialized: true });
          return;
        }
        throw memberError;
      }

      const { data: members, error: membersError } = await supabase
        .from('members')
        .select('*')
        .eq('household_id', member.household_id);

      if (membersError) throw membersError;

      set({
        household: {
          id: member.household_id,
          name: member.households.name,
          invite_code: member.households.invite_code ?? undefined,
          members: (members ?? []).map((m) => ({ ...m, xp: m.xp ?? 0 })),
        },
        loading: false,
        initialized: true,
      });

      await get().fetchTasks(); // tasks dépendent du household, doit être après le set
    } catch (e: any) {
      set({ error: e.message, loading: false, initialized: true });
    }
  },

  fetchTasks: async () => {
    const { household } = get();
    if (!household) return;

    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('household_id', household.id)
      .order('due_date', { ascending: true });

    if (error) { set({ error: error.message }); return; }
    set({ tasks: data ?? [] });
  },

  addTask: async (task) => {
    const { data, error } = await supabase
      .from('tasks')
      .insert([task])
      .select()
      .single();

    if (error) { set({ error: error.message }); return; }
    set((state) => ({ tasks: [...state.tasks, data] }));
  },

  toggleTask: async (taskId: string) => {
    const task = get().tasks.find((t) => t.id === taskId);
    if (!task) return;

    const wasCompleted = !!task.completed_at;
    const completed_at = wasCompleted ? null : new Date().toISOString();
    const xpGain = task.is_invisible ? XP_INVISIBLE : XP_QUEST;
    const xpDelta = wasCompleted ? -xpGain : xpGain;

    const member = get().household?.members.find((m) => m.id === task.assigned_to);
    if (member) {
      const newXp = Math.max(0, (member.xp ?? 0) + xpDelta);
      const { error: xpErr } = await supabase.from('members').update({ xp: newXp }).eq('id', member.id);
      if (xpErr) { set({ error: xpErr.message }); return; }
      set((state) => ({
        household: state.household ? {
          ...state.household,
          members: state.household.members.map((m) =>
            m.id === member.id ? { ...m, xp: newXp } : m
          ),
        } : null,
      }));
    }

    const { error } = await supabase.from('tasks').update({ completed_at }).eq('id', taskId);
    if (error) { set({ error: error.message }); return; }

    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === taskId ? { ...t, completed_at: completed_at ?? undefined } : t
      ),
    }));
  },

  deleteTask: async (taskId: string) => {
    const { error } = await supabase.from('tasks').delete().eq('id', taskId);
    if (error) { set({ error: error.message }); return; }
    set((state) => ({ tasks: state.tasks.filter((t) => t.id !== taskId) }));
  },

  reset: () => set({ household: null, tasks: [], templates: [], initialized: false, error: null }),

  setHousehold: (household: Household) => set({ household, initialized: true }),

  fetchTemplates: async () => {
    const { household } = get();
    if (!household) return;
    const { data, error } = await supabase
      .from('task_templates')
      .select('*')
      .eq('household_id', household.id)
      .order('created_at', { ascending: true });
    if (error) { set({ error: error.message }); return; }
    set({ templates: data ?? [] });
  },

  addTemplate: async (t) => {
    const { data, error } = await supabase
      .from('task_templates')
      .insert([t])
      .select()
      .single();
    if (error) { set({ error: error.message }); return; }
    set((state) => ({ templates: [...state.templates, data] }));
  },

  deleteTemplate: async (id) => {
    const { error } = await supabase.from('task_templates').delete().eq('id', id);
    if (error) { set({ error: error.message }); return; }
    set((state) => ({ templates: state.templates.filter((t) => t.id !== id) }));
  },

  generateWeeklyTasks: async (entries) => {
    const { household } = get();
    if (!household) return;
    const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
    const rows = entries.map(({ template, assigned_to, dayOfWeek }) => ({
      household_id: household.id,
      assigned_to,
      title: template.title,
      category: template.category,
      is_invisible: template.is_invisible,
      due_date: format(addDays(weekStart, dayOfWeek), 'yyyy-MM-dd'),
    }));
    const { data, error } = await supabase.from('tasks').insert(rows).select();
    if (error) { set({ error: error.message }); return; }
    set((state) => ({ tasks: [...state.tasks, ...(data ?? [])] }));
  },

  getWeeklyStats: (): WeeklyStats => {
    const { household, tasks } = get();
    if (!household) return {
      members: [], totalTasks: 0, completedTasks: 0,
      overdueTasks: 0, invisibleTasks: 0, isBalanced: true,
    };

    const now = new Date();
    const weekStart = startOfWeek(now, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(now, { weekStartsOn: 1 });

    const weekTasks = tasks.filter((t) => {
      if (!t.due_date) return false;
      return isWithinInterval(parseISO(t.due_date), { start: weekStart, end: weekEnd });
    });

    const total = weekTasks.length;

    const memberStats: MemberStats[] = household.members.map((member) => {
      const memberTasks = weekTasks.filter((t) => t.assigned_to === member.id);
      const completed = memberTasks.filter((t) => !!t.completed_at).length;
      const invisible = memberTasks.filter((t) => t.is_invisible).length;
      return {
        member,
        total: memberTasks.length,
        completed,
        invisible,
        loadPercent: total > 0 ? Math.round((memberTasks.length / total) * 100) : 0,
      };
    });

    const today = startOfDay(now);
    const overdue = weekTasks.filter((t) => {
      if (t.completed_at || !t.due_date) return false;
      return startOfDay(parseISO(t.due_date)) < today;
    }).length;

    return {
      members: memberStats,
      totalTasks: total,
      completedTasks: weekTasks.filter((t) => !!t.completed_at).length,
      overdueTasks: overdue,
      invisibleTasks: weekTasks.filter((t) => t.is_invisible).length,
      isBalanced: memberStats.every((s) => s.loadPercent <= 60),
    };
  },

  getTasksForDate: (date: Date): Task[] => {
    const dateStr = date.toISOString().split('T')[0];
    return get().tasks.filter((t) => t.due_date === dateStr);
  },
}));
