import { modalReducer, openModal, closeModal, ModalState } from '../modalSlice';

const initialState: ModalState = {
  type: null,
  isOpen: false
};

describe('modalSlice', () => {
  it('should return the initial state', () => {
    expect(modalReducer(undefined, { type: '@@INIT' })).toEqual(initialState);
  });

  it('should handle openModal and set the type and isOpen to true', () => {
    const actionPayload = { type: 'ingredientDetails' };
    const expectedState = {
      type: 'ingredientDetails',
      isOpen: true
    };

    const newState = modalReducer(initialState, openModal(actionPayload));

    expect(newState).toEqual(expectedState);
    expect(newState.isOpen).toBe(true);
    expect(newState.type).toBe('ingredientDetails');
  });

  it('should handle closeModal and set isOpen to false and type to empty string', () => {
    const stateWithOpenModal = {
      type: 'orderDetails',
      isOpen: true
    };

    const expectedState = {
      type: '',
      isOpen: false
    };

    const newState = modalReducer(stateWithOpenModal, closeModal());

    expect(newState).toEqual(expectedState);
    expect(newState.isOpen).toBe(false);
    expect(newState.type).toBe('');
  });

  it('should handle openModal and overwrite the existing type', () => {
    const stateWithOpenModal = {
      type: 'oldType',
      isOpen: true
    };

    const actionPayload = { type: 'newType' };

    const newState = modalReducer(stateWithOpenModal, openModal(actionPayload));

    expect(newState.isOpen).toBe(true);
    expect(newState.type).toBe('newType');
  });
});
