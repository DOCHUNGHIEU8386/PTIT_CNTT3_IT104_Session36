import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";
import type { Task, TasksState } from "../../utils/types";

const API = "http://localhost:8080/tasks";

// Fetch all tasks
export const fetchTasks = createAsyncThunk<Task[], void, { rejectValue: string }>(
  "tasks/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axios.get<Task[]>(API);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.message || "Failed to fetch tasks");
    }
  }
);

// Add task
export const addTask = createAsyncThunk<Task, { name: string; priority: Task["priority"] }, { rejectValue: string }>(
  "tasks/add",
  async (payload, { rejectWithValue }) => {
    try {
      const res = await axios.post<Task>(API, payload);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.message || "Failed to add task");
    }
  }
);

// Update task
export const updateTask = createAsyncThunk<Task, Task, { rejectValue: string }>(
  "tasks/update",
  async (task, { rejectWithValue }) => {
    try {
      const res = await axios.put<Task>(`${API}/${task.id}`, task);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.message || "Failed to update task");
    }
  }
);

// Delete task
export const deleteTask = createAsyncThunk<number, number, { rejectValue: string }>(
  "tasks/delete",
  async (id, { rejectWithValue }) => {
    try {
      await axios.delete(`${API}/${id}`);
      return id;
    } catch (err: any) {
      return rejectWithValue(err.message || "Failed to delete task");
    }
  }
);

const initialState: TasksState = {
  tasks: [],
  loading: false,
  actionLoading: false,
  error: null,
};

const taskSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetch
      .addCase(fetchTasks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTasks.fulfilled, (state, action: PayloadAction<Task[]>) => {
        state.loading = false;
        state.tasks = action.payload;
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Unable to load tasks";
      })

      // add
      .addCase(addTask.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(addTask.fulfilled, (state, action: PayloadAction<Task>) => {
        state.actionLoading = false;
        state.tasks.push(action.payload);
      })
      .addCase(addTask.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload ?? "Unable to add task";
      })

      // update
      .addCase(updateTask.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(updateTask.fulfilled, (state, action: PayloadAction<Task>) => {
        state.actionLoading = false;
        state.tasks = state.tasks.map((t) => (t.id === action.payload.id ? action.payload : t));
      })
      .addCase(updateTask.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload ?? "Unable to update task";
      })

      // delete
      .addCase(deleteTask.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(deleteTask.fulfilled, (state, action: PayloadAction<number>) => {
        state.actionLoading = false;
        state.tasks = state.tasks.filter((t) => t.id !== action.payload);
      })
      .addCase(deleteTask.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload ?? "Unable to delete task";
      });
  },
});

export const { clearError } = taskSlice.actions;
export default taskSlice.reducer;
