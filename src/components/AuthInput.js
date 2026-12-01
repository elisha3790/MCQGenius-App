// AuthInput.js — Reusable dark-themed input for Login/Signup screens
import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

/**
 * AuthInput
 * Props:
 *   iconName       – Ionicons icon name (e.g. "mail-outline")
 *   placeholder    – placeholder string
 *   value          – controlled value
 *   onChangeText   – change handler
 *   secureTextEntry– if true, shows an eye toggle button
 *   error          – inline error string shown below the input in red
 *   ...rest        – forwarded to TextInput (keyboardType, autoCapitalize, etc.)
 */
export default function AuthInput({
  iconName,
  placeholder,
  value,
  onChangeText,
  secureTextEntry = false,
  error,
  ...rest
}) {
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(!secureTextEntry);

  return (
    <View style={styles.wrapper}>
      {/* Input row */}
      <View
        style={[
          styles.container,
          focused && styles.containerFocused,
          error  && styles.containerError,
        ]}
      >
        {/* Left icon */}
        <Ionicons
          name={iconName}
          size={18}
          color={focused ? '#6C63FF' : '#8A8A9E'}
          style={styles.icon}
        />

        {/* Text field */}
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor="#8A8A9E"
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry && !visible}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          autoCapitalize="none"
          {...rest}
        />

        {/* Eye toggle (only for password fields) */}
        {secureTextEntry && (
          <TouchableOpacity onPress={() => setVisible(v => !v)} activeOpacity={0.7}>
            <Ionicons
              name={visible ? 'eye-outline' : 'eye-off-outline'}
              size={18}
              color="#8A8A9E"
            />
          </TouchableOpacity>
        )}
      </View>

      {/* Inline error message */}
      {!!error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 14,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A1A24',
    borderWidth: 1,
    borderColor: 'rgba(108,99,255,0.3)',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 52,
  },
  containerFocused: {
    borderColor: '#6C63FF',
  },
  containerError: {
    borderColor: '#FF5B5B',
  },
  icon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontFamily: 'Poppins_400Regular',
    fontSize: 14,
    color: '#FFFFFF',
  },
  errorText: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 11,
    color: '#FF5B5B',
    marginTop: 4,
    marginLeft: 4,
  },
});
