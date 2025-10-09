import { getIngredientsApi } from '@api';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { TIngredient } from '@utils-types';
export type TIngredientsState = {
  ingredients: TIngredient[];
  buns: TIngredient[];
  mains: TIngredient[];
  sauces: TIngredient[];
  ingredientsRequest: boolean;
  isLoading: boolean;
  ingredientsError: string | null;
};
const initialState: TIngredientsState = {
  ingredients: [],
  buns: [],
  mains: [],
  sauces: [],
  ingredientsRequest: false,
  isLoading: false,
  ingredientsError: null
};

export const fetchIngredients = createAsyncThunk(
  'ingredients/fetchIngredients',
  async (_, { rejectWithValue }) => {
    try {
      const data = await getIngredientsApi();
      return data;
    } catch (error) {
      if (error instanceof Error) {
        return rejectWithValue(error.message);
      }
      return rejectWithValue('Unknown error!');
    }
  }
);

const ingredientsSlice = createSlice({
  name: 'ingredients',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchIngredients.pending, (state) => {
        state.ingredientsRequest = true;
        state.ingredientsError = null;
        state.isLoading = true;
      })
      .addCase(fetchIngredients.fulfilled, (state, action) => {
        state.ingredientsRequest = false;
        state.ingredients = action.payload;
        state.isLoading = false;

        state.buns = action.payload.filter(
          (item: TIngredient) => item.type === 'bun'
        );
        state.mains = action.payload.filter(
          (item: TIngredient) => item.type === 'main'
        );
        state.sauces = action.payload.filter(
          (item: TIngredient) => item.type === 'sauce'
        );
      })
      .addCase(fetchIngredients.rejected, (state, action) => {
        state.ingredientsRequest = false;
        state.ingredientsError = action.error.message || 'Request error';
        state.isLoading = false;
      });
  }
});
export const ingredientsReducer = ingredientsSlice.reducer;
