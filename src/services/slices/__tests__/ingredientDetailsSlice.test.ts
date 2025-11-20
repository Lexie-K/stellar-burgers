import { configureStore } from '@reduxjs/toolkit';
import {
  ingredientDetailsReducer,
  fetchIngredientById,
  IngredientDetailState
} from '../ingredientDetailsSlice';
import * as api from '@api';

jest.mock('@api', () => ({
  getIngredientsApi: jest.fn()
}));

const mockGetIngredientsApi = api.getIngredientsApi as jest.MockedFunction<
  typeof api.getIngredientsApi
>;

type TIngredient = {
  _id: string;
  name: string;
  type: 'bun' | 'main' | 'sauce';
  price: number;
  image: string;
  proteins: number;
  fat: number;
  carbohydrates: number;
  calories: number;
  image_mobile: string;
  image_large: string;
};

const mockBun: TIngredient = {
  _id: '643d69a5c3f7b9001cfa093c',
  name: 'Краторная булка N-200i',
  type: 'bun',
  proteins: 80,
  fat: 24,
  carbohydrates: 53,
  calories: 420,
  price: 1255,
  image: 'https://code.s3.yandex.net/react/code/bun-02.png',
  image_mobile: 'https://code.s3.yandex.net/react/code/bun-02-mobile.png',
  image_large: 'https://code.s3.yandex.net/react/code/bun-02-large.png'
};
const mockMain: TIngredient = {
  _id: '643d69a5c3f7b9001cfa0941',
  name: 'Биокотлета из марсианской Магнолии',
  type: 'main',
  proteins: 420,
  fat: 142,
  carbohydrates: 242,
  calories: 4242,
  price: 424,
  image: 'https://code.s3.yandex.net/react/code/meat-01.png',
  image_mobile: 'https://code.s3.yandex.net/react/code/meat-01-mobile.png',
  image_large: 'https://code.s3.yandex.net/react/code/meat-01-large.png'
};

const mockIngredients: TIngredient[] = [mockBun, mockMain];

const initialState: IngredientDetailState = {
  ingredient: null,
  isLoading: false,
  error: null
};

const createTestStore = (preloadedState: {
  ingredientDetails: IngredientDetailState;
}) =>
  configureStore({
    reducer: { ingredientDetails: ingredientDetailsReducer },
    preloadedState
  });

type AppStore = ReturnType<typeof createTestStore>;
let store: AppStore;

describe('ingredientDetailsSlice', () => {
  beforeEach(() => {
    store = createTestStore({ ingredientDetails: initialState });
    mockGetIngredientsApi.mockClear();
  });

  it('should return the initial state', () => {
    expect(ingredientDetailsReducer(undefined, { type: '@@INIT' })).toEqual(
      initialState
    );
  });

  describe('fetchIngredientById Thunk Execution', () => {
    const existingIngredientId = '643d69a5c3f7b9001cfa093c';
    const nonExistingIngredientId = 'nonExistentId';

    it('should set loading flags correctly when pending', () => {
      const newState = ingredientDetailsReducer(
        initialState,
        fetchIngredientById.pending('requestId', existingIngredientId)
      );
      expect(newState.isLoading).toBe(true);
      expect(newState.error).toBeNull();
      expect(newState.ingredient).toBeNull();
    });

    it('should dispatch fulfilled action and load the correct ingredient on successful find', async () => {
      mockGetIngredientsApi.mockResolvedValue(mockIngredients);

      await store.dispatch(fetchIngredientById(existingIngredientId));

      expect(mockGetIngredientsApi).toHaveBeenCalledTimes(1);

      const state = store.getState().ingredientDetails;
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
      expect(state.ingredient).toEqual(mockBun);
    });

    it('should dispatch rejected action with specific message if ingredient is not found in the list', async () => {
      mockGetIngredientsApi.mockResolvedValue(mockIngredients);
      const expectedErrorMsg = 'Rejected';

      await store.dispatch(fetchIngredientById(nonExistingIngredientId));

      expect(mockGetIngredientsApi).toHaveBeenCalledTimes(1);

      const state = store.getState().ingredientDetails;
      expect(state.isLoading).toBe(false);
      expect(state.ingredient).toBeNull();
      expect(state.error).toBe(expectedErrorMsg);
    });

    it('should dispatch rejected action and set error state on API failure', async () => {
      const apiErrorMsg = 'Rejected';
      mockGetIngredientsApi.mockRejectedValue(new Error(apiErrorMsg));

      await store.dispatch(fetchIngredientById(existingIngredientId));

      expect(mockGetIngredientsApi).toHaveBeenCalledTimes(1);

      const state = store.getState().ingredientDetails;
      expect(state.isLoading).toBe(false);
      expect(state.ingredient).toBeNull();
      expect(state.error).toBe(apiErrorMsg);
    });
  });
});
