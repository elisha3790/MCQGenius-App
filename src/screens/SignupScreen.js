// SignupScreen.js — Professional dark-themed registration screen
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
import { registerWithEmail, signInWithGoogle } from '../services/firebaseService';
import AuthInput from '../components/AuthInput';
import GradientButton from '../components/GradientButton';
import PasswordStrengthBar from '../components/PasswordStrengthBar';

/**
 * SignupScreen
 * Allows new users to create an account with Email/Password or Google.
 * Creates a Firestore profile document on successful registration.
 */
export default function SignupScreen({ navigation }) {
  const [name, setName]         = useState('');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm]   = useState('');
  const [agreed, setAgreed]     = useState(false);
  const [loading, setLoading]   = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errors, setErrors]     = useState({});

  const isAnyLoading = loading || googleLoading;

  // ─── Validation ────────────────────────────────────────────────────────────
  const validate = () => {
    const e = {};
    if (!name.trim())                         e.name     = 'Full name is required.';
    if (!email.trim())                        e.email    = 'Email is required.';
    else if (!/\S+@\S+\.\S+/.test(email))     e.email    = 'Enter a valid email address.';
    if (!password)                            e.password = 'Password is required.';
    else if (password.length < 8)             e.password = 'Password must be at least 8 characters.';
    if (!confirm)                             e.confirm  = 'Please confirm your password.';
    else if (confirm !== password)            e.confirm  = 'Passwords do not match.';
    if (!agreed)                              e.agreed   = 'You must agree to the Terms & Privacy Policy.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // ─── Handlers ──────────────────────────────────────────────────────────────
  const handleRegister = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await registerWithEmail(email.trim(), password, name.trim());
      // Auth state listener in AppNavigator will route user to Main
    } catch (err) {
      const msg = friendlyError(err.code);
      Alert.alert('Sign Up Failed', msg);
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

  // Maps Firebase error codes to user-friendly messages
  const friendlyError = (code) => {
    switch (code) {
      case 'auth/email-already-in-use': return 'This email is already registered. Try logging in.';
      case 'auth/invalid-email':         return 'Invalid email format.';
      case 'auth/weak-password':         return 'Password is too weak. Use at least 8 characters.';
      default:                           return 'Registration failed. Please try again.';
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
        {/* Background glow */}
        <LinearGradient
          colors={['rgba(255,101,132,0.15)', 'transparent']}
          style={styles.glowBg}
          pointerEvents="none"
        />

        {/* Logo – fades in top */}
        <Animatable.View animation="fadeInDown" duration={700} style={styles.logoSection}>
          <LinearGradient colors={['#FF6584', '#6C63FF']} style={styles.logoCircle}>
            <Ionicons name="person-add" size={32} color="#FFF" />
          </LinearGradient>
          <Text style={styles.heading}>Create Account</Text>
          <Text style={styles.subheading}>Join thousands of smart learners</Text>
        </Animatable.View>

        {/* Form – slides up */}
        <Animatable.View animation="fadeInUp" duration={700} delay={200} style={styles.form}>
          {/* Full Name */}
          <AuthInput
            iconName="person-outline"
            placeholder="Full Name"
            value={name}
            onChangeText={t => { setName(t); setErrors(e => ({ ...e, name: '' })); }}
            autoCapitalize="words"
            error={errors.name}
          />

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
            placeholder="Password (min 8 characters)"
            value={password}
            onChangeText={t => { setPassword(t); setErrors(e => ({ ...e, password: '' })); }}
            secureTextEntry
            error={errors.password}
          />

          {/* Live password strength bar */}
          <PasswordStrengthBar password={password} />

          {/* Confirm Password */}
          <AuthInput
            iconName="shield-checkmark-outline"
            placeholder="Confirm Password"
            value={confirm}
            onChangeText={t => { setConfirm(t); setErrors(e => ({ ...e, confirm: '' })); }}
            secureTextEntry
            error={errors.confirm}
          />

          {/* Terms checkbox */}
          <TouchableOpacity
            style={styles.termsRow}
            onPress={() => { setAgreed(a => !a); setErrors(e => ({ ...e, agreed: '' })); }}
            activeOpacity={0.8}
          >
            <View style={[styles.checkbox, agreed && styles.checkboxChecked]}>
              {agreed && <Ionicons name="checkmark" size={12} color="#FFF" />}
            </View>
            <Text style={styles.termsText}>
              I agree to{' '}
              <Text style={styles.termsLink}>Terms &amp; Privacy Policy</Text>
            </Text>
          </TouchableOpacity>
          {!!errors.agreed && <Text style={styles.termsError}>{errors.agreed}</Text>}

          {/* Create Account button */}
          <GradientButton
            label="Create Account"
            onPress={handleRegister}
            loading={loading}
            disabled={isAnyLoading}
            colors={['#FF6584', '#6C63FF']}
            style={{ marginTop: 10 }}
          />

          {/* OR divider */}
          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>OR</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Google button */}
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

          {/* Login link */}
          <View style={styles.loginRow}>
            <Text style={styles.loginBase}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')} activeOpacity={0.7} disabled={isAnyLoading}>
              <Text style={styles.loginLink}>Login</Text>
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
    top: -80,
    alignSelf: 'center',
    width: 400,
    height: 400,
    borderRadius: 200,
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: 28,
  },
  logoCircle: {
    width: 72,
    height: 72,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#FF6584',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
  heading: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 24,
    color: '#FFFFFF',
  },
  subheading: {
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
  termsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    marginTop: 4,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: 'rgba(108,99,255,0.5)',
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  checkboxChecked: {
    backgroundColor: '#6C63FF',
    borderColor: '#6C63FF',
  },
  termsText: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 12,
    color: '#8A8A9E',
    flex: 1,
  },
  termsLink: {
    color: '#6C63FF',
    fontFamily: 'Poppins_600SemiBold',
  },
  termsError: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 11,
    color: '#FF5B5B',
    marginBottom: 8,
    marginLeft: 4,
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
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  loginBase: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 13,
    color: '#8A8A9E',
  },
  loginLink: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 13,
    color: '#6C63FF',
  },
});
