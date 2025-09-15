import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getIngredientsApi } from '@api';
import { TIngredient } from '@utils-types';

export type IngredientDetailState = {
  ingredient: TIngredient | null;
  isLoading: boolean;
  error: string | null;
};

const initialState: IngredientDetailState = {
  ingredient: null,
  isLoading: false,
  error: null
};

export const fetchIngredientById = createAsyncThunk(
  'ingredientDetails/fetchIngredientById',
  async (id: string, { rejectWithValue }) => {
    try {
      const allIngredients = await getIngredientsApi();
      const ingredient = allIngredients.find(
        (item: TIngredient) => item._id === id
      );
      if (!ingredient) {
        return rejectWithValue('Ingredient not found');
      }
      return ingredient;
    } catch (error) {
      if (error instanceof Error) {
        return rejectWithValue(error.message);
      }
      return rejectWithValue('Unknown error!');
    }
  }
);

const ingredientDetailsSlice = createSlice({
  name: 'ingredientDetails',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchIngredientById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.ingredient = null;
      })
      .addCase(fetchIngredientById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.ingredient = action.payload;
      })
      .addCase(fetchIngredientById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Unknown error!';
        state.ingredient = null;
      });
  }
});

export const ingredientDetailsReducer = ingredientDetailsSlice.reducer;
