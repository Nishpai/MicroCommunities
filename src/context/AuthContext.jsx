import { createContext, useContext, useState, useEffect } from 'react';
import { 
  auth, 
  onAuthStateChanged, 
  signUpWithEmail, 
  signInWithEmail, 
  signInWithGoogle, 
  signOut as firebaseSignOut,
  getUserData 
} from '../firebase/auth';

const AuthContext = createContext({});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Listen for auth state changes
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      
      if (user) {
        // Fetch user data from Firestore
        try {
          const data = await getUserData(user.uid);
          setUserData(data);
        } catch (err) {
          console.error('Error fetching user data:', err);
          setError(err.message);
        }
      } else {
        setUserData(null);
      }
      
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  /**
   * Sign up with email and password
   */
  const signup = async (email, password, username, displayName) => {
    try {
      setError(null);
      const user = await signUpWithEmail(email, password, username, displayName);
      return user;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  /**
   * Sign in with email and password
   */
  const login = async (email, password) => {
    try {
      setError(null);
      const user = await signInWithEmail(email, password);
      return user;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  /**
   * Sign in with Google
   */
  const loginWithGoogle = async () => {
    try {
      setError(null);
      const user = await signInWithGoogle();
      return user;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  /**
   * Sign out
   */
  const logout = async () => {
    try {
      setError(null);
      await firebaseSignOut();
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  /**
   * Refresh user data from Firestore
   */
  const refreshUserData = async () => {
    if (currentUser) {
      try {
        const data = await getUserData(currentUser.uid);
        setUserData(data);
      } catch (err) {
        console.error('Error refreshing user data:', err);
      }
    }
  };

  const value = {
    currentUser,
    userData,
    loading,
    error,
    signup,
    login,
    loginWithGoogle,
    logout,
    refreshUserData,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
