import { getOrdersApi } from '@api';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { TOrder } from '@utils-types';

export type TUserOrdersState = {
  orders: TOrder[];
  isLoading: boolean;
  error: string | null;
};
const initialState: TUserOrdersState = {
  orders: [],
  isLoading: false,
  error: null
};

export const fetchUserOrders = createAsyncThunk(
  'userOrders/fetchUserOrders',
  async (_, { rejectWithValue }) => {
    try {
      const data = await getOrdersApi();
      return data;
    } catch (error) {
      if (error instanceof Error) {
        return rejectWithValue(error.message);
      }
      return rejectWithValue('Unknown error!');
    }
  }
);

const userOrdersSlice = createSlice({
  name: 'userOrders',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserOrders.pending, (state) => {
        state.error = null;
        state.isLoading = true;
        state.orders = [];
      })
      .addCase(fetchUserOrders.fulfilled, (state, action) => {
        state.orders = action.payload;

        state.isLoading = false;
      })
      .addCase(fetchUserOrders.rejected, (state, action) => {
        state.error = action.payload as string;
        state.isLoading = false;
      });
  }
});
export const userOrdersReducer = userOrdersSlice.reducer;
