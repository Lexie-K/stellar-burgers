import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { TIngredient } from '@utils-types';

export type ModalState = {
  type: string | null;
  isOpen: boolean;
};

const initialState: ModalState = {
  type: null,
  isOpen: false
};

const modalSlice = createSlice({
  name: 'modal',
  initialState,
  reducers: {
    openModal(state, action: PayloadAction<{ type: string }>) {
      state.type = action.payload.type;
      state.isOpen = true;
    },
    closeModal(state) {
      state.isOpen = false;
      state.type = '';
    }
  }
});

export const { openModal, closeModal } = modalSlice.actions;
export const modalReducer = modalSlice.reducer;
