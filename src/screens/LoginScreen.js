// LoginScreen.js — Professional dark-themed login screen
import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import * as Animatable from 'react-native-animatable';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import {
  signInWithEmail,
  signInWithGoogle,
  sendPasswordReset,
} from '../services/firebaseService';
import AuthInput from '../components/AuthInput';
import GradientButton from '../components/GradientButton';

/**
 * LoginScreen
 * Allows existing users to sign in with Email/Password or Google.
 * Navigates to SignupScreen or directly to Main on success.
 */
export default function LoginScreen({ navigation }) {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading]   = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errors, setErrors]     = useState({});

  const isAnyLoading = loading || googleLoading;

  // ─── Validation ────────────────────────────────────────────────────────────
  const validate = () => {
    const e = {};
    if (!email.trim())            e.email    = 'Email is required.';
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Enter a valid email address.';
    if (!password)                e.password = 'Password is required.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // ─── Handlers ──────────────────────────────────────────────────────────────
  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await signInWithEmail(email.trim(), password);
      // AppNavigator's auth listener will automatically navigate to Main
    } catch (err) {
      const msg = friendlyError(err.code);
      Alert.alert('Login Failed', msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      // Errors are already handled inside googleAuthService
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      Alert.alert('Enter Email', 'Type your email address first, then tap Forgot Password.');
      return;
    }
    try {
      await sendPasswordReset(email.trim());
      Alert.alert('Email Sent ✅', `A password reset link has been sent to ${email.trim()}.`);
    } catch (err) {
      Alert.alert('Error', 'Could not send reset email. Please check the address and try again.');
    }
  };

  // Maps Firebase error codes to friendly human messages
  const friendlyError = (code) => {
    switch (code) {
      case 'auth/user-not-found':       return 'No account found with this email.';
      case 'auth/wrong-password':       return 'Incorrect password. Please try again.';
      case 'auth/invalid-email':        return 'Invalid email format.';
      case 'auth/too-many-requests':    return 'Too many attempts. Please wait a moment.';
      case 'auth/invalid-credential':   return 'Invalid credentials. Check your email and password.';
      default:                          return 'Login failed. Please try again.';
    }
  };

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Radial glow background accent */}
        <LinearGradient
          colors={['rgba(108,99,255,0.18)', 'transparent']}
          style={styles.glowBg}
          pointerEvents="none"
        />

        {/* Logo + tagline – fades in from top */}
        <Animatable.View animation="fadeInDown" duration={700} style={styles.logoSection}>
          <LinearGradient colors={['#6C63FF', '#FF6584']} style={styles.logoCircle}>
            <Ionicons name="school" size={36} color="#FFF" />
          </LinearGradient>
          <Text style={styles.appName}>MCQGenius</Text>
          <Text style={styles.tagline}>Test Smarter, Learn Faster</Text>
        </Animatable.View>

        {/* Form – slides up from bottom */}
        <Animatable.View animation="fadeInUp" duration={700} delay={200} style={styles.form}>
          <Text style={styles.heading}>Welcome Back</Text>
          <Text style={styles.subheading}>Sign in to continue your journey</Text>

          {/* Email */}
          <AuthInput
            iconName="mail-outline"
            placeholder="Email address"
            value={email}
            onChangeText={t => { setEmail(t); setErrors(e => ({ ...e, email: '' })); }}
            keyboardType="email-address"
            error={errors.email}
          />

          {/* Password */}
          <AuthInput
            iconName="lock-closed-outline"
            placeholder="Password"
            value={password}
            onChangeText={t => { setPassword(t); setErrors(e => ({ ...e, password: '' })); }}
            secureTextEntry
            error={errors.password}
          />

          {/* Forgot password */}
          <TouchableOpacity
            onPress={handleForgotPassword}
            style={styles.forgotRow}
            activeOpacity={0.7}
            disabled={isAnyLoading}
          >
            <Text style={styles.forgotText}>Forgot Password?</Text>
          </TouchableOpacity>

          {/* Login button */}
          <GradientButton
            label="Login"
            onPress={handleLogin}
            loading={loading}
            disabled={isAnyLoading}
          />

          {/* OR divider */}
          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>OR</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Google sign-in */}
          <TouchableOpacity
            style={[styles.googleBtn, isAnyLoading && styles.googleBtnDisabled]}
            onPress={handleGoogle}
            activeOpacity={0.8}
            disabled={isAnyLoading}
          >
            {googleLoading ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <>
                <Ionicons name="logo-google" size={18} color="#FFFFFF" style={{ marginRight: 10 }} />
                <Text style={styles.googleText}>Continue with Google</Text>
              </>
            )}
          </TouchableOpacity>

          {/* Signup link */}
          <View style={styles.signupRow}>
            <Text style={styles.signupBase}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Signup')} activeOpacity={0.7} disabled={isAnyLoading}>
              <Text style={styles.signupLink}>Sign Up</Text>
            </TouchableOpacity>
          </View>
        </Animatable.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#0A0A0F' },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  glowBg: {
    position: 'absolute',
    top: -100,
    alignSelf: 'center',
    width: 400,
    height: 400,
    borderRadius: 200,
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: 36,
  },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
  appName: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 28,
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  tagline: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 13,
    color: '#8A8A9E',
    marginTop: 4,
  },
  form: {
    backgroundColor: '#13131A',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: '#262633',
  },
  heading: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 22,
    color: '#FFFFFF',
    marginBottom: 4,
  },
  subheading: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 13,
    color: '#8A8A9E',
    marginBottom: 20,
  },
  forgotRow: {
    alignSelf: 'flex-end',
    marginBottom: 16,
    marginTop: -6,
  },
  forgotText: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 12,
    color: '#6C63FF',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 18,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#262633',
  },
  dividerText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 12,
    color: '#8A8A9E',
    marginHorizontal: 14,
  },
  googleBtn: {
    flexDirection: 'row',
    height: 52,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    marginBottom: 6,
  },
  googleBtnDisabled: {
    opacity: 0.5,
  },
  googleText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 14,
    color: '#FFFFFF',
  },
  signupRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  signupBase: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 13,
    color: '#8A8A9E',
  },
  signupLink: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 13,
    color: '#6C63FF',
  },
});
