import { useSelector } from '../../services/store';
import { RootState } from '../../services/store';

type AuthHook = {
  isAuth: boolean;
  authChecked: boolean;
  user: { email: string; name: string } | null;
};

export const useAuth = (): AuthHook => {
  const { user, isAuth, authChecked } = useSelector(
    (state: RootState) => state.auth
  );

  return {
    user,
    isAuth,
    authChecked
  };
};
