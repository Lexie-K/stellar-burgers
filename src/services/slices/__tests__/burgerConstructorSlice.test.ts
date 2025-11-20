import { configureStore } from '@reduxjs/toolkit';
import * as api from '@api';
import { TConstructorIngredient, TOrder, TIngredient } from '@utils-types';
import {
  burgerConstructorReducer,
  addIngredient,
  removeIngredient,
  moveIngredient,
  postOrder,
  TBurgerConstructorState,
  clearConstructor,
  clearOrderModalData
} from '../burgerConstructorSlice';

const mockUuidV4 = jest.fn();
jest.mock('uuid', () => ({
  v4: () => mockUuidV4()
}));

jest.mock('@api', () => ({
  orderBurgerApi: jest.fn()
}));

const orderBurgerApiMock = api.orderBurgerApi as jest.MockedFunction<
  typeof api.orderBurgerApi
>;

const setupStore = (preloadedState?: {
  burgerConstructor: TBurgerConstructorState;
}) =>
  configureStore({
    reducer: {
      burgerConstructor: burgerConstructorReducer
    },
    preloadedState
  });

type AppStore = ReturnType<typeof setupStore>;
type AppDispatch = AppStore['dispatch'];

const bunMock: TConstructorIngredient = {
  _id: '643d69a5c3f7b9001cfa093c',
  id: 'bun-1',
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
const mainMock1: TConstructorIngredient = {
  _id: '643d69a5c3f7b9001cfa0941',
  id: 'main-1',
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
const mainMock2: TConstructorIngredient = {
  _id: '643d69a5c3f7b9001cfa0942',
  id: 'main-2',
  name: 'Соус Spicy-X',
  type: 'sauce',
  proteins: 30,
  fat: 20,
  carbohydrates: 40,
  calories: 30,
  price: 90,
  image: 'https://code.s3.yandex.net/react/code/sauce-02.png',
  image_mobile: 'https://code.s3.yandex.net/react/code/sauce-02-mobile.png',
  image_large: 'https://code.s3.yandex.net/react/code/sauce-02-large.png'
};
const mainMock3: TConstructorIngredient = {
  _id: '643d69a5c3f7b9001cfa0946',
  id: 'main-3',
  name: 'Хрустящие минеральные кольца',
  type: 'main',
  proteins: 808,
  fat: 689,
  carbohydrates: 609,
  calories: 986,
  price: 300,
  image: 'https://code.s3.yandex.net/react/code/mineral_rings.png',
  image_mobile:
    'https://code.s3.yandex.net/react/code/mineral_rings-mobile.png',
  image_large: 'https://code.s3.yandex.net/react/code/mineral_rings-large.png'
};

const initialIngredientState: TConstructorIngredient[] = [
  mainMock1,
  mainMock2,
  mainMock3
];
const mockInitialState: TBurgerConstructorState = {
  constructorItems: { bun: bunMock, ingredients: initialIngredientState },
  orderRequest: false,
  orderModalData: null
};

const mockIngredientToAdd: TIngredient = {
  _id: '643d69a5c3f7b9001cfa0946',
  name: 'Хрустящие минеральные кольца',
  type: 'main',
  proteins: 808,
  fat: 689,
  carbohydrates: 609,
  calories: 986,
  price: 300,
  image: 'https://code.s3.yandex.net/react/code/mineral_rings.png',
  image_mobile:
    'https://code.s3.yandex.net/react/code/mineral_rings-mobile.png',
  image_large: 'https://code.s3.yandex.net/react/code/mineral_rings-large.png'
};
const mockBunToAdd: TIngredient = {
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

const mockOrder: TOrder = {
  _id: '23ey16756789456t456234',
  status: 'done',
  name: 'Флюоресцентный фалленианский минеральный альфа-сахаридный био-марсианский бургер',
  createdAt: '2025-10-26T13:50:15.048Z',
  updatedAt: '2025-10-26T13:50:16.201Z',
  number: 1000,
  ingredients: [
    '643d69a5c3f7b9001cfa093d',
    '643d69a5c3f7b9001cfa0941',
    '643d69a5c3f7b9001cfa0946',
    '643d69a5c3f7b9001cfa093d'
  ]
};

const mockOrderApiResponse = { order: mockOrder, name: '', success: true };
const mockStateWithOrderData: TBurgerConstructorState = {
  ...mockInitialState,
  orderModalData: mockOrder
};

afterEach(() => {
  jest.clearAllMocks();
  orderBurgerApiMock.mockReset();
});

describe('BurgerConstructor Reducer (Synchronous Actions)', () => {
  it('should add a non-bun ingredient and assign a unique id', () => {
    mockUuidV4.mockReturnValueOnce('new-id-4');
    const newState = burgerConstructorReducer(
      mockInitialState,
      addIngredient(mockIngredientToAdd)
    );
    const newIngredient = newState.constructorItems.ingredients[3];
    expect(newState.constructorItems.ingredients.length).toBe(
      initialIngredientState.length + 1
    );
    expect(newIngredient?.id).toBe('new-id-4');
  });

  it('should replace the existing bun when a new bun ingredient is added', () => {
    mockUuidV4.mockReturnValueOnce('new-bun-id');
    const newState = burgerConstructorReducer(
      mockInitialState,
      addIngredient(mockBunToAdd)
    );
    expect(newState.constructorItems.bun?.name).toBe(mockBunToAdd.name);
    expect(newState.constructorItems.bun?.id).toBe('new-bun-id');
  });

  it('should remove an ingredient by its unique ID', () => {
    const idToDelete = 'main-2';
    const newState = burgerConstructorReducer(
      mockInitialState,
      removeIngredient(idToDelete)
    );
    expect(newState.constructorItems.ingredients.length).toBe(
      initialIngredientState.length - 1
    );
    expect(
      newState.constructorItems.ingredients.some((i) => i.id === idToDelete)
    ).toBe(false);
  });

  it('should correctly reorder ingredients using moveIngredient', () => {
    const initialStateWithItems = {
      ...mockInitialState,
      constructorItems: {
        bun: bunMock,
        ingredients: [mainMock1, mainMock2, mainMock3]
      }
    };
    const action = moveIngredient({ fromIndex: 2, toIndex: 0 });
    const newState = burgerConstructorReducer(initialStateWithItems, action);
    const reorderedIds = newState.constructorItems.ingredients.map((i) => i.id);
    expect(reorderedIds).toEqual(['main-3', 'main-1', 'main-2']);
  });

  it('should clear all constructor items when clearConstructor is dispatched', () => {
    const newState = burgerConstructorReducer(
      mockInitialState,
      clearConstructor()
    );
    expect(newState.constructorItems.bun).toBeNull();
    expect(newState.constructorItems.ingredients).toEqual([]);
  });

  it('should set orderModalData to null when clearOrderModalData is dispatched', () => {
    const newState = burgerConstructorReducer(
      mockStateWithOrderData,
      clearOrderModalData()
    );
    expect(newState.orderModalData).toBeNull();
  });
});

describe('BurgerConstructor Asynchronous Thunk (postOrder)', () => {
  let store: AppStore;
  let dispatch: AppDispatch;
  const ingredientIds = [
    bunMock._id,
    mainMock1._id,
    mainMock2._id,
    mainMock3._id,
    bunMock._id
  ];

  beforeEach(() => {
    store = setupStore({ burgerConstructor: mockInitialState });

    dispatch = store.dispatch;
  });

  it('should handle postOrder.pending state correctly', () => {
    orderBurgerApiMock.mockImplementation(() => new Promise(() => {}));

    dispatch(postOrder(ingredientIds));

    const state = store.getState().burgerConstructor;
    expect(state.orderRequest).toBe(true);
    expect(state.orderModalData).toBeNull();
  });

  it('should handle postOrder.fulfilled: set modal data and clear constructor', async () => {
    orderBurgerApiMock.mockResolvedValue(mockOrderApiResponse);

    const result = await dispatch(postOrder(ingredientIds));

    expect(orderBurgerApiMock).toHaveBeenCalledWith(ingredientIds);
    expect(result.payload).toEqual(mockOrderApiResponse);

    const state = store.getState().burgerConstructor;

    expect(state.orderRequest).toBe(false);
    expect(state.orderModalData).toEqual(mockOrder);

    expect(state.constructorItems.bun).toBeNull();
    expect(state.constructorItems.ingredients).toEqual([]);
  });

  it('should handle postOrder.rejected: reset request flag but keep constructor items', async () => {
    const errorMsg = 'Order failed';
    orderBurgerApiMock.mockRejectedValue(new Error(errorMsg));

    const stateBefore = store.getState().burgerConstructor;

    const result = await dispatch(postOrder(ingredientIds));

    expect(result.type).toBe(postOrder.rejected.type);

    const stateAfter = store.getState().burgerConstructor;

    expect(stateAfter.orderRequest).toBe(false);
    expect(stateAfter.orderModalData).toBeNull();

    expect(stateAfter.constructorItems.bun).toEqual(
      stateBefore.constructorItems.bun
    );
    expect(stateAfter.constructorItems.ingredients).toEqual(
      stateBefore.constructorItems.ingredients
    );
  });
});
