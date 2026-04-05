import { createContext, useState, useEffect } from 'react';
import api from '../HelperFunctions/api_wrapper';

export const UserContext = createContext(null);

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkUser();
  }, []);

  async function checkUser() {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setUser(null);
        setIsLoading(false);
        return;
      }

      const data = await api.get('/api/Users/me');

      setUser({
        userId: data.id,
        email: data.email,
        name: data.name,
        userType: data.userType,
        isAdmin: data.userType === 'ADMIN',
        token: token
      });
    } catch (error) {
      if (error.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
      }
      console.log("No valid session:", error);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }

  async function logout() {
    try {
      await api.post('/api/Users/logout');
    } catch (e) {
       console.error("Logout error", e);
    }
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    setUser(null);
  }

  return (
    <UserContext.Provider value={{ user, setUser, isLoading, logout, checkUser }}>
      {!isLoading && children}
    </UserContext.Provider>
  );
};