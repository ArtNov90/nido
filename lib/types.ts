export type Category =
  | 'Maison'
  | 'Admin'
  | 'Nourriture'
  | 'Santé'
  | 'Animaux'
  | 'Enfants'
  | 'Finance'
  | 'Autre';

export interface Member {
  id: string;
  household_id: string;
  name: string;
  emoji: string;
  user_id?: string;
  xp: number;
}

export interface Household {
  id: string;
  name: string;
  invite_code?: string;
  members: Member[];
}

export interface Task {
  id: string;
  household_id: string;
  assigned_to: string;
  title: string;
  category: Category;
  is_invisible: boolean;
  due_date?: string;
  completed_at?: string;
  created_at: string;
}

export interface MemberStats {
  member: Member;
  total: number;
  completed: number;
  invisible: number;
  loadPercent: number;
}

export interface WeeklyStats {
  members: MemberStats[];
  totalTasks: number;
  completedTasks: number;
  overdueTasks: number;
  invisibleTasks: number;
  isBalanced: boolean;
}

export interface TaskTemplate {
  id: string;
  household_id: string;
  title: string;
  category: Category;
  is_invisible: boolean;
  created_at: string;
}

// --- Système de niveaux ---

export const LEVELS = [
  { min: 0,    title: 'Esprit Nouveau', emoji: '🌱' },
  { min: 100,  title: 'Voyageur',       emoji: '🌿' },
  { min: 300,  title: 'Gardien',        emoji: '🌳' },
  { min: 700,  title: 'Maître',         emoji: '✨' },
  { min: 1500, title: 'Esprit Ancien',  emoji: '🏔️' },
] as const;

export const XP_QUEST = 15;
export const XP_INVISIBLE = 25;

export const getLevel = (xp: number) => {
  let idx = 0;
  for (let i = 0; i < LEVELS.length; i++) {
    if (xp >= LEVELS[i].min) idx = i;
  }
  const level = LEVELS[idx];
  const next = idx < LEVELS.length - 1 ? LEVELS[idx + 1] : null;
  const progress = next
    ? Math.round(((xp - level.min) / (next.min - level.min)) * 100)
    : 100;
  return { ...level, number: idx + 1, next, progress };
};
