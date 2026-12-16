
export interface Task {
  id: number;
  title: string;
  description: string;
  isCompleted: boolean;
  createdAt: string;
}

export interface CreateTaskRequest {
  title: string;
  description: string;
}

export interface UpdateTaskRequest {
  title: string;
  description: string;
  isCompleted: boolean;
}

export interface TaskListResponse {
  items: Task[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}
