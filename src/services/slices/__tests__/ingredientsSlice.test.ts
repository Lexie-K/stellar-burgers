import { configureStore } from '@reduxjs/toolkit';
import {
  ingredientsReducer,
  fetchIngredients,
  TIngredientsState
} from '../ingredientsSlice';
import * as api from '@api';
import { TIngredient } from '@utils-types';

jest.mock('@api', () => ({
  getIngredientsApi: jest.fn()
}));

const mockGetIngredientsApi = api.getIngredientsApi as jest.MockedFunction<
  typeof api.getIngredientsApi
>;

const mockBun: TIngredient = {
  _id: '643d69a5c3f7b9001cfa093d',
  name: 'Флюоресцентная булка R2-D3',
  type: 'bun',
  proteins: 44,
  fat: 26,
  carbohydrates: 85,
  calories: 643,
  price: 988,
  image: 'https://code.s3.yandex.net/react/code/bun-01.png',
  image_mobile: 'https://code.s3.yandex.net/react/code/bun-01-mobile.png',
  image_large: 'https://code.s3.yandex.net/react/code/bun-01-large.png'
};
const mockMain: TIngredient = {
  _id: '643d69a5c3f7b9001cfa0947',
  name: 'Плоды Фалленианского дерева',
  type: 'main',
  proteins: 20,
  fat: 5,
  carbohydrates: 55,
  calories: 77,
  price: 874,
  image: 'https://code.s3.yandex.net/react/code/sp_1.png',
  image_mobile: 'https://code.s3.yandex.net/react/code/sp_1-mobile.png',
  image_large: 'https://code.s3.yandex.net/react/code/sp_1-large.png'
};
const mockSauce: TIngredient = {
  _id: '643d69a5c3f7b9001cfa0944',
  name: 'Соус традиционный галактический',
  type: 'sauce',
  proteins: 42,
  fat: 24,
  carbohydrates: 42,
  calories: 99,
  price: 15,
  image: 'https://code.s3.yandex.net/react/code/sauce-03.png',
  image_mobile: 'https://code.s3.yandex.net/react/code/sauce-03-mobile.png',
  image_large: 'https://code.s3.yandex.net/react/code/sauce-03-large.png'
};
const mockIngredients: TIngredient[] = [mockBun, mockMain, mockSauce, mockBun];

const initialState: TIngredientsState = {
  ingredients: [],
  buns: [],
  mains: [],
  sauces: [],
  ingredientsRequest: false,
  isLoading: false,
  ingredientsError: null
};

const setupStore = (preloadedState: TIngredientsState) =>
  configureStore({
    reducer: { ingredients: ingredientsReducer },
    preloadedState: { ingredients: preloadedState }
  });

type AppStore = ReturnType<typeof setupStore>;
let store: AppStore;

describe('ingredientsSlice', () => {
  beforeEach(() => {
    store = setupStore(initialState);
    mockGetIngredientsApi.mockClear();
  });

  describe('Thunk Execution (fetchIngredients)', () => {
    it('should dispatch fulfilled action and update state on successful API call', async () => {
      mockGetIngredientsApi.mockResolvedValue(mockIngredients);

      await store.dispatch(fetchIngredients());

      expect(mockGetIngredientsApi).toHaveBeenCalledTimes(1);

      const state = store.getState().ingredients;
      expect(state.isLoading).toBe(false);
      expect(state.ingredientsRequest).toBe(false);
      expect(state.ingredients).toEqual(mockIngredients);
      expect(state.buns.length).toBe(2);
    });

    it('should dispatch rejected action and set error state on API failure', async () => {
      const expectedErrorMsg = 'Rejected';

      mockGetIngredientsApi.mockRejectedValue(new Error(expectedErrorMsg));

      await store.dispatch(fetchIngredients());

      expect(mockGetIngredientsApi).toHaveBeenCalledTimes(1);

      const state = store.getState().ingredients;
      expect(state.isLoading).toBe(false);
      expect(state.ingredientsRequest).toBe(false);

      expect(state.ingredientsError).toBe(expectedErrorMsg);
      expect(state.ingredients).toEqual([]);
    });
  });

  it('should return the initial state', () => {
    expect(ingredientsReducer(undefined, { type: '@@INIT' })).toEqual(
      initialState
    );
  });

  it('should set loading flags correctly when pending', () => {
    const newState = ingredientsReducer(
      initialState,
      fetchIngredients.pending('requestId', undefined)
    );
    expect(newState.ingredientsRequest).toBe(true);
    expect(newState.isLoading).toBe(true);
    expect(newState.ingredientsError).toBeNull();
  });

  it('should load ingredients and categorize them correctly when fulfilled', () => {
    const stateBeforeFulfilled: TIngredientsState = {
      ...initialState,
      ingredientsRequest: true,
      isLoading: true
    };

    const action = fetchIngredients.fulfilled(
      mockIngredients,
      'requestId',
      undefined
    );
    const newState = ingredientsReducer(stateBeforeFulfilled, action);

    expect(newState.ingredientsRequest).toBe(false);
    expect(newState.isLoading).toBe(false);
    expect(newState.ingredients).toEqual(mockIngredients);
    expect(newState.buns.length).toBe(2);
    expect(newState.mains.length).toBe(1);
    expect(newState.sauces.length).toBe(1);
  });

  it('should handle rejection and set error state in reducer', () => {
    const stateBeforeRejected: TIngredientsState = {
      ...initialState,
      ingredientsRequest: true,
      isLoading: true
    };
    const errorMsg = 'Rejected';

    const action = fetchIngredients.rejected(
      null,
      'requestId',
      undefined,
      errorMsg
    );

    const newState = ingredientsReducer(stateBeforeRejected, action);

    expect(newState.ingredientsRequest).toBe(false);
    expect(newState.isLoading).toBe(false);
    expect(newState.ingredientsError).toBe(errorMsg);
  });
});
