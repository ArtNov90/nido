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
}

export interface Household {
  id: string;
  name: string;
  members: Member[];
}

export interface Task {
  id: string;
  household_id: string;
  assigned_to: string; // member id
  title: string;
  category: Category;
  is_invisible: boolean; // charge invisible (planification, coordination, anticipation)
  due_date?: string;     // ISO date string YYYY-MM-DD
  completed_at?: string; // ISO datetime string
  created_at: string;
}

// Stats calculées côté client
export interface MemberStats {
  member: Member;
  total: number;
  completed: number;
  invisible: number;
  loadPercent: number; // % de la charge totale du foyer
}

export interface WeeklyStats {
  members: MemberStats[];
  totalTasks: number;
  completedTasks: number;
  overdueTasks: number;
  invisibleTasks: number;
  isBalanced: boolean; // true si aucun membre dépasse 60%
}
