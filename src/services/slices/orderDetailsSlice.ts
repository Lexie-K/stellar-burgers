import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getFeedsApi } from '@api';
import { TOrder } from '@utils-types';

export type IngredientDetailState = {
  order: TOrder | null;
  isLoading: boolean;
  error: string | null;
};

const initialState: IngredientDetailState = {
  order: null,
  isLoading: false,
  error: null
};

export const fetchOrderById = createAsyncThunk(
  'orderDetails/fetchOrderById',
  async (number: string, { rejectWithValue }) => {
    try {
      const allFeeds = await getFeedsApi();

      const order = allFeeds.orders.find(
        (item: TOrder) => String(item.number) === number
      );
      if (!order) {
        return rejectWithValue('Order not found');
      }
      return order;
    } catch (error) {
      if (error instanceof Error) {
        return rejectWithValue(error.message);
      }
      return rejectWithValue('Unknown error!');
    }
  }
);

const orderDetailsSlice = createSlice({
  name: 'orderDetails',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrderById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.order = null;
      })
      .addCase(fetchOrderById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.error = null;
        state.order = action.payload;
      })
      .addCase(fetchOrderById.rejected, (state, action) => {
        state.isLoading = false;
        state.order = null;
        state.error =
          (action.payload as string) ||
          action.error.message ||
          'Unknown error!';
      });
  }
});

export const orderDetailsReducer = orderDetailsSlice.reducer;
