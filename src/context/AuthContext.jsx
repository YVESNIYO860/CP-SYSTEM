import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useData } from './DataContext';
import { supabase } from '../lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const { getUsers, logEvent, refresh } = useData();

  const MASTER_EMAIL = 'yvesniyonkuru2022@gmail.com';

  useEffect(() => {
    async function initAuth() {
      // 1. Check for current session on mount (Master Auto-Login)
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user?.email === MASTER_EMAIL) {
         try {
           const users = getUsers();
           const masterProfile = users.find(u => u.role === 'SYSTEM_BUILDER' && u.email === MASTER_EMAIL);
           if (masterProfile) {
             setUser(masterProfile);
             localStorage.setItem('ur_cp_session', JSON.stringify({ id: masterProfile.id }));
             setLoading(false);
             return;
           }
         } catch (err) {
           console.error("Auto-login failed:", err);
         }
      }

      // 2. Restore Standard Session from localStorage
      const sessionStr = localStorage.getItem('ur_cp_session');
      if (sessionStr) {
        try {
          const parsed = JSON.parse(sessionStr);
          const users = getUsers();
          const freshUser = users.find(u => u.id === parsed.id);
          if (freshUser) setUser(freshUser);
        } catch {
          localStorage.removeItem('ur_cp_session');
        }
      }
      setLoading(false);
    }

    initAuth();

    // 3. Listen for Supabase Authentication (from returning Magic Links)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (event === 'SIGNED_IN' && session?.user?.email === MASTER_EMAIL) {
          const users = getUsers();
          const masterProfile = users.find(u => u.role === 'SYSTEM_BUILDER' && u.email === MASTER_EMAIL);
          if (masterProfile) {
            setUser(masterProfile);
            localStorage.setItem('ur_cp_session', JSON.stringify({ id: masterProfile.id }));
            logEvent('LOGIN', masterProfile, 'Identity authenticated via Native Supabase Magic Link');
          }
        } else if (event === 'SIGNED_OUT') {
           setUser(null);
           localStorage.removeItem('ur_cp_session');
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [getUsers, logEvent]);

  async function login(identifier, password) {
    const cleanId = identifier?.trim();
    const cleanPw = password?.trim();
    
    if (!cleanId || !cleanPw) {
      throw new Error('Please enter both your identity information and access key.');
    }

    // Force a fresh fetch from Supabase so newly-added users are always found
    await refresh();

    // After refresh completes, read the updated user list directly from Supabase
    const { data: freshUsersRaw, error: fetchError } = await supabase.from('users').select('*');
    if (fetchError) {
      throw new Error('Could not connect to database. Please try again.');
    }

    // Normalise keys the same way DataContext does (snake_case → camelCase)
    function toCamelLocal(obj) {
      if (!obj || typeof obj !== 'object') return obj;
      return Object.keys(obj).reduce((res, key) => {
        const camelKey = key.replace(/([-_][a-z])/ig, ($1) => $1.toUpperCase().replace('-', '').replace('_', ''));
        res[camelKey] = obj[key];
        return res;
      }, {});
    }
    const freshUsers = (freshUsersRaw || []).map(toCamelLocal);

    const matchesUser = freshUsers.find(
      u => (u.email?.toLowerCase() === cleanId.toLowerCase() || u.regNo?.toString().toLowerCase() === cleanId.toLowerCase())
    );

    if (!matchesUser) {
      throw new Error('Identity not found. Please check your Registration Number or Email.');
    }

    if (matchesUser.password !== cleanPw) {
      // Provide helpful feedback for common password issues
      if (matchesUser.password?.toLowerCase() === cleanPw.toLowerCase()) {
         throw new Error('Invalid credentials: Password is case-sensitive (check capital letters).');
      }
      throw new Error('Invalid credentials: Password incorrect.');
    }

    if (matchesUser.role === 'SYSTEM_BUILDER' && matchesUser.email !== MASTER_EMAIL) {
       throw new Error('Access Denied: Master Identity Mismatch.');
    }

    setUser(matchesUser);
    localStorage.setItem('ur_cp_session', JSON.stringify({ id: matchesUser.id }));
    logEvent('LOGIN', matchesUser, `Identity authenticated via ${cleanId.includes('@') ? 'email' : 'Registration Number'}`);
    return matchesUser;
  }

  async function requestMagicLink(email) {
    if (email.toLowerCase() !== MASTER_EMAIL) {
      throw new Error('Authorized master email only.');
    }
    
    // Native Supabase Magic Link Integration
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        // Redirection after user clicks the link in their email
        emailRedirectTo: `${window.location.origin}/builder`
      }
    });

    if (error) {
       console.error("Supabase Email Error:", error);
       throw new Error(error.message);
    }

    logEvent('ACTION', { name: 'Guest' }, `Native Supabase Login Link generated and dispatched for: ${email}`);
    return true;
  }

  async function logout() {
    setUser(null);
    localStorage.removeItem('ur_cp_session');
    await supabase.auth.signOut(); // Ensure we also sign out of Supabase runtime
  }

  const refreshUser = useCallback(() => {
    if (!user) return;
    const users = getUsers();
    const fresh = users.find(u => u.id === user.id);
    if (fresh) setUser(fresh);
  }, [user, getUsers]);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser, requestMagicLink, MASTER_EMAIL }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
