import { createContext, useContext, useEffect, useState } from 'react';
import {
  getCurrentUser,
  signIn as serviceSignIn,
  signInAsDemoUser as serviceDemoSignIn,
  signOut as serviceSignOut,
  signUp as serviceSignUp,
  updateProfile as serviceUpdateProfile,
} from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((foundUser) => {
        if (active) setUser(foundUser);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function signIn(credentials) {
    const loggedIn = await serviceSignIn(credentials);
    setUser(loggedIn);
    return loggedIn;
  }

  async function signUp(payload) {
    const created = await serviceSignUp(payload);
    setUser(created);
    return created;
  }

  async function signInDemo(userId) {
    const loggedIn = await serviceDemoSignIn(userId);
    setUser(loggedIn);
    return loggedIn;
  }

  async function signOut() {
    await serviceSignOut();
    setUser(null);
  }

  async function updateProfile(updates) {
    if (!user) throw new Error('No user signed in.');
    const updated = await serviceUpdateProfile(user.id, updates);
    setUser(updated);
    return updated;
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        signIn,
        signUp,
        signInDemo,
        signOut,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return ctx;
}
