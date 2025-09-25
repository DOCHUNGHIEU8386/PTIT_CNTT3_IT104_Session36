export interface Task {
  id: number;
  name: string;
  priority: "High" | "Medium" | "Low";
}

export interface TasksState {
  tasks: Task[];
  loading: boolean;
  actionLoading: boolean; 
  error: string | null;
}
