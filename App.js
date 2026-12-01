// Main Entry Point
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { 
  useFonts, 
  Poppins_400Regular, 
  Poppins_500Medium, 
  Poppins_600SemiBold, 
  Poppins_700Bold 
} from '@expo-google-fonts/poppins';
import { PaperProvider, MD3DarkTheme, ActivityIndicator } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { View, StyleSheet } from 'react-native';
import { AppProvider } from './src/context/AppContext';
import AppNavigator from './src/navigation/AppNavigator';

// Custom Premium Dark Theme matching strict specs
const theme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    background: '#0A0A0F',
    surface: '#13131A',
    primary: '#6C63FF',
    accent: '#6C63FF',
    success: '#00D9A5',
    text: '#FFFFFF',
    onSurface: '#FFFFFF',
    outline: '#262633',
  },
};

export default function App() {
  // Load Google Poppins Font
  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  // Loader screen while loading fonts
  if (!fontsLoaded) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6C63FF" />
      </View>
    );
  }

  return (
    <AppProvider>
      <PaperProvider theme={theme}>
        <SafeAreaProvider>
          <AppNavigator />
          <StatusBar style="light" translucent backgroundColor="transparent" />
        </SafeAreaProvider>
      </PaperProvider>
    </AppProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1, 
    backgroundColor: '#0A0A0F', 
    justifyContent: 'center', 
    alignItems: 'center'
  }
});
