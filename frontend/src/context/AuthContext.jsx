import {
  createContext,
  useContext,
  useState
} from 'react';

import api from '../services/api';

const C = createContext(null);

export function AuthProvider({ children }) {

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('finpilot_user'));
    } catch {
      return null;
    }
  });

  const updateUser = (updatedUser) => {
    setUser(updatedUser);

    localStorage.setItem(
      'finpilot_user',
      JSON.stringify(updatedUser)
    );
  };

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', {
      email,
      password
    });

    localStorage.setItem('finpilot_token', data.token);
    updateUser(data.user);
  };

  const register = async (name, email, password) => {
    const { data } = await api.post('/auth/register', {
      name,
      email,
      password
    });

    localStorage.setItem('finpilot_token', data.token);
    updateUser(data.user);
  };

  const refreshUser = async () => {
    const { data } = await api.get('/auth/me');
    updateUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('finpilot_token');
    localStorage.removeItem('finpilot_user');
    setUser(null);
  };

  return (
    <C.Provider
      value={{
        user,
        login,
        register,
        logout,
        updateUser,
        refreshUser
      }}
    >
      {children}
    </C.Provider>
  );
}

export const useAuth = () => useContext(C);