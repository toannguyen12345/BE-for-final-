/**
 * Auth Context Provider
 * Sử dụng Context API để chia sẻ authentication state cho toàn bộ app
 */

import React, { createContext, useContext } from 'react';
import useAuth from './useAuth.hook';

// Tạo Context
const AuthContext = createContext(null);

/**
 * Auth Provider Component
 * Wrap component này ở root của app để sử dụng auth ở mọi nơi
 */
export const AuthProvider = ({ children }) => {
  const auth = useAuth();

  return (
    <AuthContext.Provider value={auth}>
      {children}
    </AuthContext.Provider>
  );
};

/**
 * Custom hook để sử dụng Auth Context
 * @returns {Object} Auth context value
 */
export const useAuthContext = () => {
  const context = useContext(AuthContext);
  
  if (!context) {
    throw new Error('useAuthContext phải được sử dụng trong AuthProvider');
  }
  
  return context;
};

export default AuthContext;
