import { useEffect, FC, PropsWithChildren } from 'react';
import { useDispatch } from '../store';
import { checkAuth } from '../slices/authSlice';

type AuthWrapperProps = PropsWithChildren;

export const AuthWrapper: FC<AuthWrapperProps> = ({ children }) => {
  const dispatch = useDispatch();
  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch]);
  return <>{children}</>;
};
