// Firebase Operations Service
import { auth, db, storage } from '../../firebase';
import {
  signInAnonymously as firebaseSignInAnonymously,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  GoogleAuthProvider,
  signInWithCredential,
} from 'firebase/auth';
import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  deleteDoc,
  arrayUnion
} from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';

/**
 * Signs in a user anonymously and returns the user object.
 * Persistence is managed automatically by getReactNativePersistence(AsyncStorage).
 */
export const signInUserAnonymously = async () => {
  try {
    const userCredential = await firebaseSignInAnonymously(auth);
    console.log('Anonymous sign-in success:', userCredential.user.uid);
    return userCredential.user;
  } catch (error) {
    console.error('Error in anonymous sign-in:', error);
    throw new Error('Could not connect to authentication services.');
  }
};

/**
 * Retrieves the user profile from Firestore.
 * Creates a default profile if none exists.
 * 
 * @param {string} uid - User ID
 */
export const getUserProfile = async (uid) => {
  try {
    const profileRef = doc(db, 'users', uid, 'profile', 'stats');
    const profileSnap = await getDoc(profileRef);
    
    if (profileSnap.exists()) {
      return profileSnap.data();
    } else {
      // Initialize a default profile document
      const defaultProfile = {
        totalTests: 0,
        avgScore: 0,
        bestScore: 0,
        streak: 0,
        lastActiveDate: null,
      };
      await setDoc(profileRef, defaultProfile);
      return defaultProfile;
    }
  } catch (error) {
    console.error('Error fetching user profile:', error);
    throw new Error('Failed to load user profile statistics.');
  }
};

/**
 * Updates the user profile statistics in Firestore.
 * 
 * @param {string} uid - User ID
 * @param {object} stats - Profile stats to update
 */
export const updateUserProfile = async (uid, stats) => {
  try {
    const profileRef = doc(db, 'users', uid, 'profile', 'stats');
    await setDoc(profileRef, stats, { merge: true });
    console.log('User profile stats updated successfully.');
  } catch (error) {
    console.error('Error updating user profile:', error);
    throw new Error('Failed to update study statistics.');
  }
};

/**
 * Uploads a local PDF to Firebase Storage and returns its download URL.
 * 
 * @param {string} uid - User ID
 * @param {string} fileUri - Local file URI
 * @param {string} fileName - File name
 * @param {function} onProgress - Optional callback for upload progress
 */
export const uploadPdfToStorage = async (uid, fileUri, fileName, onProgress = () => {}) => {
  try {
    const storagePath = `users/${uid}/pdfs/${Date.now()}_${fileName}`;
    const storageRef = ref(storage, storagePath);

    // Fetch the file as a blob to upload
    const response = await fetch(fileUri);
    const blob = await response.blob();

    const uploadTask = uploadBytesResumable(storageRef, blob);

    return new Promise((resolve, reject) => {
      uploadTask.on(
        'state_changed',
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          onProgress(progress);
        },
        (error) => {
          console.error('Upload to Firebase Storage failed:', error);
          reject(new Error('Failed to upload PDF file to Cloud Storage.'));
        },
        async () => {
          const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
          console.log('PDF upload complete. Download URL:', downloadUrl);
          resolve(downloadUrl);
        }
      );
    });
  } catch (error) {
    console.error('Error uploading PDF:', error);
    throw new Error('Failed to prepare document for cloud upload.');
  }
};

/**
 * Saves a completed test result in Firestore.
 * Also handles updating the user profile with the new test stats.
 * 
 * @param {string} uid - User ID
 * @param {object} testResult - Test results
 */
export const saveTestResult = async (uid, testResult) => {
  try {
    // Add test to global tests collection
    const testsCollection = collection(db, 'tests');
    const docRef = await addDoc(testsCollection, {
      userId: uid,
      ...testResult,
      createdAt: new Date().toISOString(),
    });
    
    console.log('Test result saved with ID:', docRef.id);
    
    // Update user stats
    const currentProfile = await getUserProfile(uid);
    const totalTests = currentProfile.totalTests + 1;
    const scoreVal = testResult.score; // percentage 0-100
    
    // Recalculate average score
    const avgScore = Math.round(
      ((currentProfile.avgScore * currentProfile.totalTests) + scoreVal) / totalTests
    );
    
    const bestScore = Math.max(currentProfile.bestScore, scoreVal);
    
    // Update Streak
    let streak = currentProfile.streak || 0;
    const todayStr = new Date().toISOString().split('T')[0];
    const lastActiveStr = currentProfile.lastActiveDate;

    if (!lastActiveStr) {
      streak = 1;
    } else {
      const lastActiveDate = new Date(lastActiveStr);
      const todayDate = new Date(todayStr);
      const diffTime = Math.abs(todayDate - lastActiveDate);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        streak += 1;
      } else if (diffDays > 1) {
        streak = 1;
      } // If diffDays === 0, keep streak the same
    }

    const updatedProfile = {
      totalTests,
      avgScore,
      bestScore,
      streak,
      lastActiveDate: todayStr,
    };

    await updateUserProfile(uid, updatedProfile);
    
    return {
      testId: docRef.id,
      updatedProfile,
    };
  } catch (error) {
    console.error('Error saving test result:', error);
    throw new Error('Failed to save test results to the cloud.');
  }
};

/**
 * Fetches all past test logs from Firestore for a given user.
 * 
 * @param {string} uid - User ID
 */
export const getUserTests = async (uid) => {
  try {
    const testsRef = collection(db, 'tests');
    const q = query(
      testsRef,
      where('userId', '==', uid),
      orderBy('createdAt', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    const tests = [];
    querySnapshot.forEach((doc) => {
      tests.push({
        id: doc.id,
        ...doc.data(),
      });
    });
    
    return tests;
  } catch (error) {
    console.error('Error fetching user tests:', error);
    throw new Error('Failed to load test logs.');
  }
};

/**
 * Deletes a test result document from Firestore.
 * 
 * @param {string} testId - Test ID
 */
export const deleteTestResult = async (testId) => {
  try {
    const testRef = doc(db, 'tests', testId);
    await deleteDoc(testRef);
    console.log(`Deleted test result: ${testId}`);
  } catch (error) {
    console.error('Error deleting test result:', error);
    throw new Error('Failed to delete the test log.');
  }
};

/**
 * Saves bookmarked MCQ to the user's bookmark list.
 * 
 * @param {string} uid - User ID
 * @param {object} question - MCQ Question object
 */
export const saveBookmark = async (uid, question) => {
  try {
    const bookmarkRef = doc(db, 'users', uid, 'bookmarks', question.id);
    await setDoc(bookmarkRef, {
      ...question,
      bookmarkedAt: new Date().toISOString(),
    });
    console.log('Bookmarked question:', question.id);
  } catch (error) {
    console.error('Error saving bookmark:', error);
    throw new Error('Failed to save bookmark.');
  }
};

/**
 * Removes a bookmarked question.
 * 
 * @param {string} uid - User ID
 * @param {string} questionId - Question ID
 */
export const removeBookmark = async (uid, questionId) => {
  try {
    const bookmarkRef = doc(db, 'users', uid, 'bookmarks', questionId);
    await deleteDoc(bookmarkRef);
    console.log('Removed bookmark:', questionId);
  } catch (error) {
    console.error('Error removing bookmark:', error);
    throw new Error('Failed to remove bookmark.');
  }
};

/**
 * Fetches all bookmarked questions for a user.
 * 
 * @param {string} uid - User ID
 */
export const getUserBookmarks = async (uid) => {
  try {
    const bookmarksRef = collection(db, 'users', uid, 'bookmarks');
    const querySnapshot = await getDocs(bookmarksRef);
    const bookmarks = [];
    querySnapshot.forEach((doc) => {
      bookmarks.push({
        id: doc.id,
        ...doc.data(),
      });
    });
    return bookmarks;
  } catch (error) {
    console.error('Error loading bookmarks:', error);
    throw new Error('Failed to load bookmarks.');
  }
};

/**
 * Tracks generated questions' texts for a specific PDF.
 * This is saved under a global `pdfQuestions` collection.
 * 
 * @param {string} pdfHash - Unique identifier of the PDF.
 * @param {Array<string>} questionTexts - Array of question texts newly generated.
 */
export const saveGeneratedQuestions = async (pdfHash, questionTexts) => {
  try {
    const pdfRef = doc(db, 'pdfQuestions', pdfHash);
    const pdfSnap = await getDoc(pdfRef);
    
    if (pdfSnap.exists()) {
      await updateDoc(pdfRef, {
        questions: arrayUnion(...questionTexts)
      });
    } else {
      await setDoc(pdfRef, {
        questions: questionTexts
      });
    }
    console.log('Logged generated questions for PDF uniqueness.');
  } catch (error) {
    console.warn('Non-blocking: Failed to save generated questions for uniqueness:', error);
  }
};

/**
 * Fetches all previously generated question texts for a PDF to ensure uniqueness.
 * 
 * @param {string} pdfHash - Unique identifier of the PDF.
 */
export const getGeneratedQuestions = async (pdfHash) => {
  try {
    const pdfRef = doc(db, 'pdfQuestions', pdfHash);
    const pdfSnap = await getDoc(pdfRef);
    
    if (pdfSnap.exists()) {
      return pdfSnap.data().questions || [];
    }
    return [];
  } catch (error) {
    console.warn('Non-blocking: Failed to get generated questions for uniqueness, using empty list:', error);
    return [];
  }
};

/**
 * Helper to compute a unique identifier for a PDF.
 * Combines cleaned file name and file size.
 * 
 * @param {string} fileName - PDF filename
 * @param {number} fileSize - PDF file size in bytes
 */
export const getPdfHash = (fileName, fileSize) => {
  const cleanName = fileName.replace(/[^a-zA-Z0-9]/g, '_');
  return `${cleanName}_${fileSize || 0}`;
};

// ─── Authentication Functions ─────────────────────────────────────────────────

/**
 * Signs in an existing user with email and password.
 * @param {string} email
 * @param {string} password
 */
export const signInWithEmail = async (email, password) => {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  return credential.user;
};

/**
 * Registers a new user with email and password,
 * then creates their initial Firestore profile doc.
 * @param {string} email
 * @param {string} password
 * @param {string} name - Display name
 */
export const registerWithEmail = async (email, password, name) => {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  const user = credential.user;

  // Create initial Firestore profile for the new user
  await createUserProfile(user.uid, { name, email });
  return user;
};

/**
 * Creates (or updates) the Firestore user profile on first sign-up.
 * Stored at users/{uid}/profile/stats
 * @param {string} uid
 * @param {object} extra - { name, email, photoURL, provider }
 */
export const createUserProfile = async (uid, extra = {}) => {
  const profileRef = doc(db, 'users', uid, 'profile', 'stats');
  const snap = await getDoc(profileRef);

  if (!snap.exists()) {
    await setDoc(profileRef, {
      name: extra.name || 'Genius Scholar',
      email: extra.email || '',
      photoURL: extra.photoURL || '',
      createdAt: new Date().toISOString(),
      totalTests: 0,
      avgScore: 0,
      bestScore: 0,
      streak: 0,
      lastActiveDate: null,
      provider: extra.provider || 'email',
    });
    console.log('Firestore profile created for UID:', uid);
  }
};

/**
 * Google Sign-In — delegates to the dedicated googleAuthService module.
 * Re-exported here so LoginScreen/SignupScreen imports remain unchanged.
 */
export { signInWithGoogle } from './googleAuthService';

/**
 * Sends a password reset email to the given address.
 * @param {string} email
 */
export const sendPasswordReset = async (email) => {
  await sendPasswordResetEmail(auth, email);
};

/**
 * Signs the current user out.
 * If the user signed in via Google, also revokes Google access.
 * @param {string} provider - 'google' or 'email' (default: 'email')
 */
export const signOutUser = async (provider) => {
  if (provider === 'google') {
    const { signOutGoogle } = require('./googleAuthService');
    await signOutGoogle();
  } else {
    await signOut(auth);
  }
  console.log('User signed out.');
};

