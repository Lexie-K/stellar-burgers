import { useLocation, Outlet, Navigate } from 'react-router-dom';
import { ReactNode } from 'react';
import { Preloader } from '@ui';
import { useAuth } from '../components/hooks/useAuth';
interface PrivateRoutesProps {
  children?: ReactNode;
}

const PrivateRoutes = ({ children }: PrivateRoutesProps) => {
  const location = useLocation();
  const { isAuth, authChecked } = useAuth();

  if (!authChecked) {
    return <Preloader />;
  }

  if (isAuth) {
    return children ? children : <Outlet />;
  }

  return <Navigate to='/login' state={{ from: location }} replace />;
};

export default PrivateRoutes;
