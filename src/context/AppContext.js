// AppContext.js — Global state: auth, profile, bookmarks, cache, haptics
import React, { createContext, useState, useEffect, useContext } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { auth } from '../../firebase';
import { configureGoogleSignIn } from '../services/googleAuthService';
import {
  getUserProfile,
  getUserBookmarks,
  saveBookmark as saveFirestoreBookmark,
  removeBookmark as removeFirestoreBookmark,
} from '../services/firebaseService';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  // authLoading = true while Firebase resolves the initial auth state
  const [authLoading, setAuthLoading] = useState(true);
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    photoURL: '',
    provider: 'email',
    totalTests: 0,
    avgScore: 0,
    bestScore: 0,
    streak: 0,
    lastActiveDate: null,
  });
  const [bookmarks, setBookmarks]     = useState([]);
  const [cachedTests, setCachedTests] = useState([]);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState(null);

  // ─── Configure Google Sign-In once on mount ─────────────────────────────
  useEffect(() => {
    configureGoogleSignIn();
  }, []);

  // ─── Auth state listener ──────────────────────────────────────────────────
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      try {
        if (currentUser) {
          console.log('Auth state: signed in as', currentUser.uid);
          setUser(currentUser);
          await loadUserData(currentUser.uid);
        } else {
          // Not signed in — show Auth screens
          console.log('Auth state: no user. Showing Login screen.');
          setUser(null);
        }
      } catch (err) {
        console.error('Error during Auth state change:', err);
        setError('Failed to connect to backend. Operating in offline mode.');
        await loadOfflineCache();
      } finally {
        // Always stop the initial loader once Firebase responds
        setAuthLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  // ─── Data loading ─────────────────────────────────────────────────────────
  const loadUserData = async (uid) => {
    try {
      setLoading(true);
      setError(null);

      const userProfile  = await getUserProfile(uid);
      setProfile(userProfile);

      const userBookmarks = await getUserBookmarks(uid);
      setBookmarks(userBookmarks);

      await loadOfflineCache();
    } catch (err) {
      console.error('Failed to load user data, falling back to cache:', err);
      setError('Could not sync data. Using cached information.');
      await loadOfflineCache();
    } finally {
      setLoading(false);
    }
  };

  // ─── Offline cache ────────────────────────────────────────────────────────
  const loadOfflineCache = async () => {
    try {
      const cached = await AsyncStorage.getItem('@mcqgenius_cached_tests');
      if (cached) setCachedTests(JSON.parse(cached));
    } catch (err) {
      console.error('Failed to load offline cache:', err);
    }
  };

  const saveToOfflineCache = async (newTest) => {
    try {
      const updatedCache = [newTest, ...cachedTests.filter(t => t.id !== newTest.id)].slice(0, 3);
      setCachedTests(updatedCache);
      await AsyncStorage.setItem('@mcqgenius_cached_tests', JSON.stringify(updatedCache));
    } catch (err) {
      console.error('Failed to save to offline cache:', err);
    }
  };

  // ─── Haptics ──────────────────────────────────────────────────────────────
  const triggerHaptic = async (type = 'selection') => {
    try {
      if (type === 'selection') {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } else if (type === 'success') {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else if (type === 'error') {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      } else if (type === 'heavy') {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      }
    } catch {
      // Haptics fail silently on unsupported devices / emulators
    }
  };

  // ─── Bookmarks ────────────────────────────────────────────────────────────
  const toggleBookmark = async (question) => {
    if (!user) return;
    const isBookmarked = bookmarks.some(item => item.id === question.id);

    try {
      triggerHaptic('heavy');
      if (isBookmarked) {
        setBookmarks(prev => prev.filter(item => item.id !== question.id));
        await removeFirestoreBookmark(user.uid, question.id);
      } else {
        const newBookmark = { ...question, bookmarkedAt: new Date().toISOString() };
        setBookmarks(prev => [...prev, newBookmark]);
        await saveFirestoreBookmark(user.uid, newBookmark);
      }
    } catch (err) {
      console.error('Failed to toggle bookmark:', err);
      // Revert optimistic update on error
      if (isBookmarked) {
        setBookmarks(prev => [...prev, question]);
      } else {
        setBookmarks(prev => prev.filter(item => item.id !== question.id));
      }
      triggerHaptic('error');
    }
  };

  // ─── Profile refresh ──────────────────────────────────────────────────────
  const refreshProfile = async () => {
    if (!user) return;
    try {
      const userProfile = await getUserProfile(user.uid);
      setProfile(userProfile);
    } catch (err) {
      console.error('Failed to refresh profile:', err);
    }
  };

  // ─── Clear user state on logout ───────────────────────────────────────────
  const clearUser = () => {
    setUser(null);
    setProfile({
      name: '',
      email: '',
      photoURL: '',
      provider: 'email',
      totalTests: 0,
      avgScore: 0,
      bestScore: 0,
      streak: 0,
      lastActiveDate: null,
    });
    setBookmarks([]);
    setCachedTests([]);
    setError(null);
  };

  // ─── Context value ────────────────────────────────────────────────────────
  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        authLoading,
        profile,
        setProfile,
        bookmarks,
        toggleBookmark,
        cachedTests,
        saveToOfflineCache,
        triggerHaptic,
        refreshProfile,
        clearUser,
        loading,
        setLoading,
        error,
        setError,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
