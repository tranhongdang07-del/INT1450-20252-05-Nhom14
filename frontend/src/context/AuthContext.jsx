import { createContext, useState, useEffect, useContext } from 'react';
import { authService, userService } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadUser = async () => {
      const storedToken = localStorage.getItem('token');
      if (storedToken) {
        try {
          const res = await userService.getProfile();
          if (res.data && res.data.success) {
            const currentUser = res.data.user;
            setUser({ ...currentUser, _id: currentUser._id || currentUser.id });
          } else {
            // invalid token structure or response
            logout();
          }
        } catch (err) {
          console.error('Failed to load user profile:', err);
          logout();
        }
      }
      setLoading(false);
    };

    loadUser();
  }, [token]);

  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await authService.login({ email, password });
      if (res.data && res.data.success) {
        const userToken = res.data.token;
        localStorage.setItem('token', userToken);
        setToken(userToken);
        const currentUser = res.data.user;
        setUser({ ...currentUser, _id: currentUser._id || currentUser.id });
        return { success: true };
      } else {
        throw new Error(res.data?.message || 'Đăng nhập thất bại');
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || 'Lỗi đăng nhập';
      setError(errMsg);
      setLoading(false);
      return { success: false, message: errMsg };
    }
  };

  const register = async (userData) => {
    setLoading(true);
    setError(null);
    try {
      const res = await authService.register(userData);
      if (res.data && res.data.success) {
        const userToken = res.data.token;
        localStorage.setItem('token', userToken);
        setToken(userToken);
        const currentUser = res.data.user;
        setUser({ ...currentUser, _id: currentUser._id || currentUser.id });
        return { success: true };
      } else {
        throw new Error(res.data?.message || 'Đăng ký thất bại');
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || 'Lỗi đăng ký';
      setError(errMsg);
      setLoading(false);
      return { success: false, message: errMsg };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setLoading(false);
  };

  const updateProfileState = (updatedUser) => {
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        error,
        login,
        register,
        logout,
        updateProfileState,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        isOwner: user?.role === 'field_owner',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
