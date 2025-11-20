import { configureStore } from '@reduxjs/toolkit';
import * as api from '@api';
import {
  publicFeedReducer,
  fetchPublicFeed,
  TPublicFeedState
} from '../publicFeedSlice';
import { TOrder } from '@utils-types';

jest.mock('@api', () => ({
  getFeedsApi: jest.fn()
}));

const mockGetFeedsApi = api.getFeedsApi as jest.MockedFunction<
  typeof api.getFeedsApi
>;

const initialState: TPublicFeedState = {
  orders: [],
  isLoading: false,
  error: null,
  total: 0,
  totalToday: 0
};

const mockOrders = [
  {
    ingredients: [
      'Флюоресцентная булка R2-D3',
      'Биокотлета из марсианской Магнолии',
      'Хрустящие минеральные кольца',
      'Плоды Фалленианского дерева',
      'Кристаллы марсианских альфа-сахаридов',
      'Флюоресцентная булка R2-D3'
    ],
    _id: '23ey16756789456t456234',
    status: 'done',
    name: 'Флюоресцентный фалленианский минеральный альфа-сахаридный био-марсианский бургер',
    createdAt: '2025-10-26T13:50:15.048Z',
    updatedAt: '2025-10-26T13:50:16.201Z',
    number: 1000
  },
  {
    ingredients: [
      'Флюоресцентная булка R2-D3',
      'Биокотлета из марсианской Магнолии',
      'Плоды Фалленианского дерева',
      'Кристаллы марсианских альфа-сахаридов',
      'Флюоресцентная булка R2-D3'
    ],
    _id: '23ey16756789456t456235',
    status: 'done',
    name: 'Флюоресцентный фалленианский альфа-сахаридный био-марсианский бургер',
    createdAt: '2025-10-26T15:50:15.048Z',
    updatedAt: '2025-10-26T15:50:16.201Z',
    number: 1500
  }
] as TOrder[];

const mockFeedResponse = {
  success: true,
  orders: mockOrders,
  total: 1000,
  totalToday: 50
};

interface RootState {
  feed: TPublicFeedState;
}

const setupStore = (preloadedState?: Partial<TPublicFeedState>) =>
  configureStore({
    reducer: {
      feed: publicFeedReducer
    },
    preloadedState: preloadedState
      ? ({ feed: preloadedState } as RootState)
      : undefined
  });

type AppStore = ReturnType<typeof setupStore>;

describe('publicFeedSlice Pure Reducer Logic', () => {
  test('should return the initial state', () => {
    expect(publicFeedReducer(undefined, { type: '@@INIT' })).toEqual(
      initialState
    );
  });
});

describe('publicFeedSlice Async Thunk Execution', () => {
  let store: AppStore;

  beforeEach(() => {
    store = setupStore(initialState);
    mockGetFeedsApi.mockClear();
  });

  test('should handle fetchPublicFeed.pending: set loading and clear error', async () => {
    mockGetFeedsApi.mockImplementation(() => new Promise(() => {}));

    store.dispatch(fetchPublicFeed());

    const state = store.getState().feed;
    expect(state.isLoading).toBe(true);
    expect(state.error).toBeNull();
  });

  test('should handle fetchPublicFeed.fulfilled: load data and stop loading', async () => {
    mockGetFeedsApi.mockResolvedValue(mockFeedResponse);

    await store.dispatch(fetchPublicFeed());

    const state = store.getState().feed;

    expect(mockGetFeedsApi).toHaveBeenCalledTimes(1);
    expect(state.isLoading).toBe(false);
    expect(state.error).toBeNull();
    expect(state.orders).toEqual(mockOrders);
    expect(state.total).toBe(mockFeedResponse.total);
    expect(state.totalToday).toBe(mockFeedResponse.totalToday);
  });

  test('should handle fetchPublicFeed.rejected: set error on API failure', async () => {
    const apiErrorMsg = 'Network connection failed';

    mockGetFeedsApi.mockRejectedValue(new Error(apiErrorMsg));

    await store.dispatch(fetchPublicFeed());

    const state = store.getState().feed;

    expect(mockGetFeedsApi).toHaveBeenCalledTimes(1);
    expect(state.isLoading).toBe(false);
    expect(state.orders).toEqual([]);
    expect(state.error).toBe(apiErrorMsg);
  });

  test('should handle fetchPublicFeed.rejected: set "Unknown error!" when a non-Error object is thrown', async () => {
    mockGetFeedsApi.mockRejectedValue('Something strange happened');

    await store.dispatch(fetchPublicFeed());

    const state = store.getState().feed;

    expect(state.isLoading).toBe(false);
    expect(state.error).toBe('Unknown error!');
  });
});
