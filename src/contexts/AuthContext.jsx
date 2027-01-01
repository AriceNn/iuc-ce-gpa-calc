import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';
import { adoptLocalData, clearNamespace, readJson, writeJson } from '../lib/storage';

const AuthContext = createContext(null);

const USER_KEY = 'iuc:user';
const SIGN_OUT_KEY = 'iuc:sign-out-pending';
const CONFIG_KEY = 'iuc:config';
const NO_SERVER = { accounts: false, google: false, passwordReset: false };

/**
 * Oturum bilgisi cihazda saklanır, sunucu arka planda doğrular.
 * Sunucu yanıt vermezse uygulama son bilinen kullanıcıyla çalışmaya devam eder.
 */
export function AuthProvider({ children }) {
  const [user, setUserState] = useState(() => readJson(USER_KEY));
  const [expired, setExpired] = useState(false);
  const [config, setConfig] = useState(() => readJson(CONFIG_KEY, NO_SERVER));

  const setUser = useCallback((next) => {
    if (next) {
      const { id, name, email } = next;
      adoptLocalData(id);
      writeJson(USER_KEY, { id, name, email });
      setUserState((prev) =>
        prev?.id === id && prev.name === name && prev.email === email ? prev : { id, name, email },
      );
    } else {
      localStorage.removeItem(USER_KEY);
      setUserState(null);
    }
    setExpired(false);
  }, []);

  const markExpired = useCallback(() => setExpired(true), []);

  const refresh = useCallback(async () => {
    const session = await api('/auth/get-session');
    if (session?.user) setUser(session.user);
    else if (readJson(USER_KEY)) setExpired(true); // notlar cihazda kalır, yeniden giriş istenir
  }, [setUser]);

  useEffect(() => {
    (async () => {
      try {
        const next = await api('/config');
        writeJson(CONFIG_KEY, next);
        setConfig(next);
        if (!next.accounts) return;
        if (readJson(SIGN_OUT_KEY)) {
          await api('/auth/sign-out', { method: 'POST', body: {} });
          localStorage.removeItem(SIGN_OUT_KEY);
        }
        await refresh();
      } catch {
        // Sunucu yok: cihazdaki verilerle devam
      }
    })();
  }, [refresh]);

  const value = useMemo(() => {
    const enter = async (path, body) => {
      const { user: next } = await api(path, { body });
      localStorage.removeItem(SIGN_OUT_KEY);
      setUser(next);
    };
    return {
      user,
      expired,
      config,
      markExpired,
      signIn: (email, password) => enter('/auth/sign-in/email', { email, password }),
      signUp: (email, password, name) => enter('/auth/sign-up/email', { email, password, name }),
      signInWithGoogle: async () => {
        const { url } = await api('/auth/sign-in/social', {
          body: { provider: 'google', callbackURL: '/app', errorCallbackURL: '/login' },
        });
        localStorage.removeItem(SIGN_OUT_KEY);
        window.location.assign(url);
      },
      sendPasswordReset: (email) =>
        api('/auth/request-password-reset', { body: { email, redirectTo: '/reset-password' } }),
      resetPassword: (token, newPassword) =>
        api('/auth/reset-password', { body: { token, newPassword } }),
      signOut: async () => {
        setUser(null);
        writeJson(SIGN_OUT_KEY, 1);
        try {
          await api('/auth/sign-out', { method: 'POST', body: {} });
          localStorage.removeItem(SIGN_OUT_KEY);
        } catch {
          // Sunucu yanıt vermedi: bir sonraki açılışta tamamlanır
        }
      },
      deleteAccount: async () => {
        await api('/auth/delete-user', { body: {} });
        clearNamespace(user.id);
        setUser(null);
      },
    };
  }, [user, expired, config, markExpired, setUser]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// oxlint-disable-next-line react/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}
