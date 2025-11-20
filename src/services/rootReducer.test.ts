import { RootState, rootReducer } from './store';

const mockInitialState = {
  auth: {
    user: null,
    isAuth: false,
    authChecked: false,
    isLoading: false,
    error: null
  },
  ingredients: {
    ingredients: [],
    buns: [],
    mains: [],
    sauces: [],
    ingredientsRequest: false,
    isLoading: false,
    ingredientsError: null
  },
  ingredientDetails: {
    ingredient: null,
    isLoading: false,
    error: null
  },
  burgerConstructor: {
    constructorItems: {
      bun: null,
      ingredients: []
    },
    orderRequest: false,
    orderModalData: null
  },
  modal: {
    type: null,
    isOpen: false
  },
  orderDetails: {
    order: null,
    isLoading: false,
    error: null
  },
  feed: {
    orders: [],
    isLoading: false,
    error: null,
    total: 0,
    totalToday: 0
  },
  userOrders: {
    orders: [],
    isLoading: false,
    error: null
  }
};

const authFulfilled = 'auth/checkAuth/fulfilled';

const mockUserPayload = { email: 'lexieee@example.com', name: 'Alexa' };

const authDelegationAction = {
  type: authFulfilled,
  payload: mockUserPayload
};

const expectedAuthStateAfterAction = {
  ...mockInitialState.auth,
  isAuth: true,
  user: mockUserPayload,
  authChecked: true,
  isLoading: false
};

describe('rootReducer', () => {
  it('should return the correct initial state when passed undefined state / unknown action', () => {
    const initialState = rootReducer(undefined, {
      type: '@@INIT'
    }) as RootState;

    expect(initialState).toEqual(mockInitialState);
  });

  it('should correctly delegate an action to the "auth" slice and leave all others unchanged', () => {
    const initialState: RootState = mockInitialState as RootState;

    const newState = rootReducer(
      initialState,
      authDelegationAction
    ) as RootState;

    expect(newState.auth).toEqual(expectedAuthStateAfterAction);

    expect(newState.burgerConstructor).toBe(initialState.burgerConstructor);
    expect(newState.ingredients).toBe(initialState.ingredients);
    expect(newState.modal).toBe(initialState.modal);
    expect(newState.ingredientDetails).toBe(initialState.ingredientDetails);
    expect(newState.feed).toBe(initialState.feed);
    expect(newState.orderDetails).toBe(initialState.orderDetails);
    expect(newState.userOrders).toBe(initialState.userOrders);
  });

  it('should return the current state for all slices when receiving an unhandled action', () => {
    const initialState: RootState = mockInitialState as RootState;

    const unhandledAction = { type: 'unknown/someAction' };
    const newState = rootReducer(initialState, unhandledAction) as RootState;

    expect(newState).toEqual(initialState);
  });
});
