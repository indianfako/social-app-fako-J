import React, { createContext, useState, useContext, useEffect } from 'react';
import { base44, isBase44Configured } from '@/api/base44Client';
import { appParams } from '@/lib/app-params';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [isLoadingPublicSettings, setIsLoadingPublicSettings] = useState(true);
  const [authError, setAuthError] = useState(null);
  const [appPublicSettings, setAppPublicSettings] = useState(null);

  useEffect(() => {
    checkAppState();
  }, []);

  const checkAppState = async () => {
    if (!isBase44Configured) {
      try {
        const localUser = await base44.auth.me();
        setAppPublicSettings({ id: 'local', public_settings: {} });
        setUser(localUser);
        setIsAuthenticated(true);
        setAuthError(null);
      } catch {
        setIsAuthenticated(false);
      } finally {
        setIsLoadingPublicSettings(false);
        setIsLoadingAuth(false);
      }
      return;
    }

    try {
      setIsLoadingPublicSettings(true);
      setAuthError(null);

      if (appParams.appBaseUrl) {
        try {
          const res = await fetch(
            `${appParams.appBaseUrl}/api/apps/public/prod/public-settings/by-id/${appParams.appId}`,
            { headers: { 'X-App-Id': appParams.appId } }
          );
          if (res.ok) {
            const publicSettings = await res.json();
            setAppPublicSettings(publicSettings);
          } else {
            setAppPublicSettings({ id: appParams.appId, public_settings: {} });
          }
        } catch {
          setAppPublicSettings({ id: appParams.appId, public_settings: {} });
        }
      } else {
        setAppPublicSettings({ id: appParams.appId, public_settings: {} });
      }

      setIsLoadingPublicSettings(false);
      await checkUserAuth();
    } catch {
      setIsLoadingPublicSettings(false);
      setIsLoadingAuth(false);
    }
  };

  const checkUserAuth = async () => {
    try {
      setIsLoadingAuth(true);
      const currentUser = await base44.auth.me();
      setUser(currentUser);
      setIsAuthenticated(true);
    } catch {
      // Personal Access Tokens or unauthenticated sessions may not expose /User/me
      setIsAuthenticated(false);
    } finally {
      setIsLoadingAuth(false);
    }
  };

  const logout = (shouldRedirect = true) => {
    setUser(null);
    setIsAuthenticated(false);

    if (shouldRedirect) {
      base44.auth.logout(window.location.href);
    } else {
      base44.auth.logout();
    }
  };

  const navigateToLogin = () => {
    base44.auth.redirectToLogin(window.location.href);
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated,
      isLoadingAuth,
      isLoadingPublicSettings,
      authError,
      appPublicSettings,
      logout,
      navigateToLogin,
      checkAppState
    }}>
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
