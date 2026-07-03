import { createContext, useContext, useState, useEffect } from 'react';
import { account, isAppwriteConfigured, ID } from '../lib/appwrite';

const AuthContext = createContext({});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Oturumu yenilemek için yardımcı fonksiyon
  const checkSession = async () => {
    try {
      const currentAccount = await account.get();
      setUser(currentAccount);
    } catch (err) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAppwriteConfigured) {
      setLoading(false);
      return;
    }
    checkSession();
  }, []);

  const signUp = async (email, password) => {
    try {
      await account.create(ID.unique(), email, password);
      // Appwrite'da kayıt olduktan sonra otomatik giriş yapılmaz, biz yapıyoruz
      const session = await account.createEmailPasswordSession(email, password);
      await checkSession();
      return { data: session, error: null };
    } catch (error) {
      return { data: null, error };
    }
  };

  const signIn = async (email, password) => {
    try {
      const session = await account.createEmailPasswordSession(email, password);
      await checkSession();
      return { data: session, error: null };
    } catch (error) {
      return { data: null, error };
    }
  };

  // Google OAuth
  const signInWithGoogle = async () => {
    try {
      account.createOAuth2Session(
        'google',
        window.location.origin + '/app', // Success URL
        window.location.origin + '/login' // Failure URL
      );
      // OAuth yönlendirme yaptığı için buradaki kod çalışmayabilir ama return ekliyoruz
      return { data: true, error: null };
    } catch (error) {
      return { data: null, error };
    }
  };

  const signOut = async () => {
    try {
      await account.deleteSession('current');
      setUser(null);
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  const value = {
    user,
    loading,
    isConfigured: isAppwriteConfigured,
    signUp,
    signIn,
    signInWithGoogle,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
