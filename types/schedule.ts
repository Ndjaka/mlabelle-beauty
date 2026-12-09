// Shared TypeScript types for schedule domain

export interface ScheduleRule {
  id: string;
  day_of_week: number;
  open_time: string;
  close_time: string;
  is_active: boolean;
}

export interface DayOff {
  id: string;
  date: string;
  reason?: string;
}

export interface TimeBlockInput {
  start_date: string;
  end_date: string;
  start_time: string;
  end_time: string;
  reason?: string;
}

export interface TimeBlock extends TimeBlockInput {
  id: string;
}

export interface TimeBlockWithConflicts extends TimeBlock {
  conflictCount: number;
}
