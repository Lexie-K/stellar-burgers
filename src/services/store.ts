import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { ingredientsReducer } from './slices/ingredientsSlice';
import { burgerConstructorReducer } from './slices/burgerConstructorSlice';
import { modalReducer } from './slices/modalSlice';
import { authReducer } from './slices/authSlice';
import { ingredientDetailsReducer } from './slices/ingredientDetailsSlice';
import { publicFeedReducer } from './slices/publicFeedSlice';
import { orderDetailsReducer } from './slices/orderDetailsSlice';
import {
  TypedUseSelectorHook,
  useDispatch as dispatchHook,
  useSelector as selectorHook
} from 'react-redux';
import { userOrdersReducer } from './slices/userOrdersSlice';

export const rootReducer = combineReducers({
  burgerConstructor: burgerConstructorReducer,
  ingredients: ingredientsReducer,
  modal: modalReducer,
  ingredientDetails: ingredientDetailsReducer,
  auth: authReducer,
  feed: publicFeedReducer,
  orderDetails: orderDetailsReducer,
  userOrders: userOrdersReducer
});

const store = configureStore({
  reducer: rootReducer,
  devTools: process.env.NODE_ENV !== 'production'
});

export type RootState = ReturnType<typeof rootReducer>;

export type AppDispatch = typeof store.dispatch;

export const useDispatch: () => AppDispatch = () => dispatchHook();
export const useSelector: TypedUseSelectorHook<RootState> = selectorHook;

export default store;
