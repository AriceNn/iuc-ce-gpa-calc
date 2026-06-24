/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

const AuthContext = createContext({});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [localProfile, setLocalProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load local profile for unauthenticated users
    const savedProfile = localStorage.getItem('gpa-local-profile');
    if (savedProfile) {
      try { setLocalProfile(JSON.parse(savedProfile)); } catch { /* ignore */ }
    }

    if (!isSupabaseConfigured) {
      // Supabase not configured — skip auth, go straight to app
      setLoading(false);
      return;
    }

    // Get initial session
    supabase.auth.getSession()
      .then(({ data: { session } }) => {
        setUser(session?.user ?? null);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const signUp = async (email, password) => {
    const { data, error } = await supabase.auth.signUp({ email, password });
    return { data, error };
  };

  const signIn = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    return { data, error };
  };

  // Google OAuth
  const signInWithGoogle = async () => {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin + '/app', // Oturum açıldıktan sonra doğrudan uygulamaya dönecek
      }
    });
    return { data, error };
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    setUser(null);
    return { error };
  };

  const updateProfile = async (facultyId, departmentId) => {
    const profileData = { faculty: facultyId, department: departmentId };
    if (isSupabaseConfigured && user) {
      const { data, error } = await supabase.auth.updateUser({
        data: profileData
      });
      if (error) throw error;
      setUser(data.user);
    } else {
      setLocalProfile(profileData);
      localStorage.setItem('gpa-local-profile', JSON.stringify(profileData));
    }
  };

  const userProfile = user?.user_metadata || localProfile;

  const value = {
    user,
    userProfile,
    loading,
    isConfigured: isSupabaseConfigured,
    signUp,
    signIn,
    signInWithGoogle,
    signOut,
    updateProfile,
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
