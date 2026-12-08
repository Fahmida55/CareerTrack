import { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('careertrack_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('careertrack_theme') === 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('careertrack_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('careertrack_theme', 'light');
    }
  }, [darkMode]);

  const login = (data) => {
    localStorage.setItem('careertrack_token', data.token);
    const userInfo = {
      _id: data._id,
      name: data.name,
      email: data.email,
      careerGoal: data.careerGoal,
      bio: data.bio || '',
    };
    localStorage.setItem('careertrack_user', JSON.stringify(userInfo));
    setUser(userInfo);
  };

  const updateUser = (updated) => {
    const userInfo = { ...user, ...updated };
    localStorage.setItem('careertrack_user', JSON.stringify(userInfo));
    setUser(userInfo);
  };

  const logout = () => {
    localStorage.removeItem('careertrack_token');
    localStorage.removeItem('careertrack_user');
    setUser(null);
  };

  const toggleDarkMode = () => setDarkMode((prev) => !prev);

  return (
    <AuthContext.Provider
      value={{ user, login, logout, updateUser, darkMode, toggleDarkMode }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);