export interface DayTask {
  day: number;
  task: string;
  reason: string;
}

export interface Goal {
  id: string;
  title: string;
  summary: string;
  days: DayTask[];
  progress: number;
  created_at: string;
}

export interface PlanResponse {
  title: string;
  summary: string;
  days: DayTask[];
}

export interface ReviewResponse {
  progress: number;
  message: string;
  updatedDays: DayTask[];
}
