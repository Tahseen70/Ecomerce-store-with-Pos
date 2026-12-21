import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../services/api";

export const fetchStaff = createAsyncThunk(
  "staffAdmin/fetchStaff",
  async (_, { rejectWithValue }) => {
    try {
      const [staffRes, logsRes] = await Promise.all([
        api.get("/admin/users"),
        api.get("/admin/audit-logs"),
      ]);
      return {
        staffList: staffRes.data.staff || [],
        auditLogs: logsRes.data.logs || [],
      };
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to load staff accounts",
      );
    }
  },
);

export const createStaffAccount = createAsyncThunk(
  "staffAdmin/createStaffAccount",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/admin/users", payload);
      return data.staff;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to create staff account",
      );
    }
  },
);

export const updateStaffRoleAndStatus = createAsyncThunk(
  "staffAdmin/updateStaffRoleAndStatus",
  async ({ id, updates }, { rejectWithValue }) => {
    try {
      const { data } = await api.patch(`/admin/users/${id}`, updates);
      return data.staff;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to update staff account",
      );
    }
  },
);

export const deleteStaffAccount = createAsyncThunk(
  "staffAdmin/deleteStaffAccount",
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/admin/users/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to delete staff account",
      );
    }
  },
);

const staffAdminSlice = createSlice({
  name: "staffAdmin",
  initialState: {
    staffList: [],
    selectedStaff: null,
    auditLogs: [],
    loading: false,
    error: null,
  },
  reducers: {
    selectStaff: (state, action) => {
      state.selectedStaff = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStaff.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStaff.fulfilled, (state, action) => {
        state.loading = false;
        state.staffList = action.payload.staffList;
        state.auditLogs = action.payload.auditLogs;
      })
      .addCase(fetchStaff.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createStaffAccount.fulfilled, (state, action) => {
        state.staffList.unshift(action.payload);
      })
      .addCase(updateStaffRoleAndStatus.fulfilled, (state, action) => {
        const idx = state.staffList.findIndex(
          (s) => s._id === action.payload._id,
        );
        if (idx !== -1) state.staffList[idx] = action.payload;
      })
      .addCase(deleteStaffAccount.fulfilled, (state, action) => {
        state.staffList = state.staffList.filter((s) => s._id !== action.payload);
      });
  },
});

export const { selectStaff } = staffAdminSlice.actions;
export default staffAdminSlice.reducer;
