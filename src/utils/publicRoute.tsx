import { ReactNode } from 'react';
import { useAuth } from '../components/hooks/useAuth';
import { Navigate, Outlet } from 'react-router-dom';
import { Preloader } from '@ui';

type PublicRouteProps = {
  children?: ReactNode;
};

const PublicRoute = ({ children }: PublicRouteProps) => {
  const { isAuth, authChecked } = useAuth();

  if (!authChecked) {
    return <Preloader />;
  }

  if (isAuth) {
    return <Navigate to='/' replace />;
  }

  return children ? children : <Outlet />;
};

export default PublicRoute;
