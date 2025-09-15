import { useLocation, Outlet, Navigate } from 'react-router-dom';
import { ReactNode } from 'react';
import { getCookie } from './cookie';
interface PrivateRoutesProps {
  children?: ReactNode;
}

const PrivateRoutes = ({ children }: PrivateRoutesProps) => {
  const token = getCookie('accessToken');
  const location = useLocation();

  if (!token) {
    return <Navigate to='/login' state={{ from: location }} replace />;
  }

  return children ? children : <Outlet />;
};

export default PrivateRoutes;
