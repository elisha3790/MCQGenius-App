// googleAuthService.js — Google Sign-In via @react-native-google-signin/google-signin + Firebase JS SDK
//
// ──────────────────────────────────────────────────────────────────────────────
// SHA-1 REMINDER:
// Run: cd android && ./gradlew signingReport
// Add SHA-1 in Firebase Console → Project Settings → Your App → Add Fingerprint
// Re-download google-services.json after adding SHA-1
// ──────────────────────────────────────────────────────────────────────────────

import { GoogleAuthProvider, signInWithCredential, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../../firebase';
import { Alert, ToastAndroid, Platform } from 'react-native';

// Gracefully handle native modules not loaded in Expo Go
let GoogleSignin = null;
let statusCodes = {};
try {
  const GoogleModule = require('@react-native-google-signin/google-signin');
  GoogleSignin = GoogleModule.GoogleSignin;
  statusCodes = GoogleModule.statusCodes;
} catch (e) {
  console.warn('Google Sign-In native module not available. This is expected in Expo Go.');
}

const showToast = (msg) => {
  if (Platform.OS === 'android') {
    ToastAndroid.show(msg, ToastAndroid.LONG);
  } else {
    Alert.alert('Google Sign-In', msg);
  }
};

/**
 * Configure GoogleSignin once at app start.
 * webClientId comes from Firebase Console → Authentication → Google → Web client ID
 * You MUST set EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID in your .env file.
 */
export const configureGoogleSignIn = () => {
  if (!GoogleSignin) {
    console.log('Google Sign-In native module not loaded. Skipping configuration.');
    return;
  }
  GoogleSignin.configure({
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    scopes: ['email', 'profile'],
    offlineAccess: true,
  });
};

/**
 * Full Google Sign-In flow:
 *  1. Check Play Services availability
 *  2. Native Google Sign-In → idToken
 *  3. Exchange idToken for Firebase credential
 *  4. signInWithCredential on Firebase JS SDK
 *  5. Create / update Firestore user profile
 *
 * @returns {object} Firebase user object
 */
export const signInWithGoogle = async () => {
  if (!GoogleSignin) {
    Alert.alert(
      'Custom Development Build Required',
      'Google Sign-In requires native module support and is not compatible with Expo Go.\n\nTo test Google Sign-In, please build and run the app with native binaries:\n\nnpx expo run:android'
    );
    throw new Error('Google Sign-In native module is not available in Expo Go.');
  }

  try {
    // 1. Ensure Google Play Services are available
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });

    // 2. Native Google Sign-In prompt
    const response = await GoogleSignin.signIn();
    const idToken = response?.data?.idToken;

    if (!idToken) {
      throw new Error('Google Sign-In succeeded but no ID token was returned.');
    }

    // 3. Create a Firebase credential from the Google idToken
    const googleCredential = GoogleAuthProvider.credential(idToken);

    // 4. Sign in to Firebase with the Google credential
    const userCredential = await signInWithCredential(auth, googleCredential);
    const user = userCredential.user;

    console.log('Google sign-in success:', user.uid);

    // 5. Firestore profile — create for new users, update lastActive for returning users
    await handleFirestoreProfile(user);

    showToast('Signed in successfully with Google!');
    return user;
  } catch (error) {
    handleGoogleError(error);
    throw error;
  }
};

/**
 * Creates a Firestore profile for new Google users or updates lastActive for existing ones.
 * Profile path: users/{uid}/profile/stats
 */
const handleFirestoreProfile = async (user) => {
  try {
    const profileRef = doc(db, 'users', user.uid, 'profile', 'stats');
    const profileSnap = await getDoc(profileRef);

    if (!profileSnap.exists()) {
      // ── New user → create full profile ──
      await setDoc(profileRef, {
        name: user.displayName || 'Genius Scholar',
        email: user.email || '',
        photoURL: user.photoURL || '',
        createdAt: new Date().toISOString(),
        totalTests: 0,
        avgScore: 0,
        bestScore: 0,
        streak: 0,
        lastActiveDate: null,
        provider: 'google',
      });
      console.log('Firestore profile created for Google user:', user.uid);
    } else {
      // ── Existing user → update lastActive only ──
      await setDoc(profileRef, { lastActive: new Date().toISOString() }, { merge: true });
      console.log('Firestore lastActive updated for Google user:', user.uid);
    }
  } catch (err) {
    console.warn('Non-blocking: Failed to sync Firestore profile:', err);
  }
};

/**
 * Full Google Sign-Out flow:
 *  1. Revoke Google access
 *  2. Sign out of Google
 *  3. Sign out of Firebase
 */
export const signOutGoogle = async () => {
  if (GoogleSignin) {
    try {
      await GoogleSignin.revokeAccess();
    } catch {
      // revokeAccess can fail if user already revoked — safe to ignore
    }
    try {
      await GoogleSignin.signOut();
    } catch {
      // signOut can fail if not signed in with Google — safe to ignore
    }
  }
  await signOut(auth);
  console.log('Google user signed out.');
  showToast('Signed out successfully.');
};

/**
 * Maps Google Sign-In error codes to friendly toast/alert messages.
 */
const handleGoogleError = (error) => {
  if (!GoogleSignin) return;

  if (error?.code === statusCodes.SIGN_IN_CANCELLED) {
    // User cancelled — show a short toast
    showToast('Sign-In cancelled.');
    return;
  }

  if (error?.code === statusCodes.IN_PROGRESS) {
    showToast('Sign-In already in progress.');
    return;
  }

  if (error?.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
    showToast('Google Play Services not available.');
    return;
  }

  // Generic fallback
  console.error('Google Sign-In error:', error);
  showToast('Google Sign-In failed. Please try again.');
};
