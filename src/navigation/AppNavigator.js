// AppNavigator.js — Root router with conditional Auth vs Main routing
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator, CardStyleInterpolators } from '@react-navigation/stack';
import { View, ActivityIndicator } from 'react-native';
import { useApp } from '../context/AppContext';
import AuthNavigator from './AuthNavigator';

// Main app screens
import SplashScreen    from '../screens/SplashScreen';
import TabNavigator    from './TabNavigator';
import ConfigScreen    from '../screens/ConfigScreen';
import GeneratingScreen from '../screens/GeneratingScreen';
import TestScreen      from '../screens/TestScreen';
import ResultScreen    from '../screens/ResultScreen';
import ReviewScreen    from '../screens/ReviewScreen';

const Stack = createStackNavigator();

/**
 * MainStack — All screens accessible after the user is authenticated.
 */
function MainStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: '#0A0A0F' },
        cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
      }}
      initialRouteName="Splash"
    >
      {/* Splash intro then navigates to Main tabs */}
      <Stack.Screen name="Splash" component={SplashScreen} />

      {/* Bottom tab host */}
      <Stack.Screen name="Main" component={TabNavigator} />

      {/* Quiz flow — overlaid on top of tabs */}
      <Stack.Screen name="Config" component={ConfigScreen} />
      <Stack.Screen
        name="Generating"
        component={GeneratingScreen}
        options={{
          gestureEnabled: false,
          cardStyleInterpolator: CardStyleInterpolators.forFadeFromBottomAndroid,
        }}
      />
      <Stack.Screen
        name="Test"
        component={TestScreen}
        options={{ gestureEnabled: false }}
      />
      <Stack.Screen
        name="Result"
        component={ResultScreen}
        options={{ gestureEnabled: false }}
      />
      <Stack.Screen name="Review" component={ReviewScreen} />
    </Stack.Navigator>
  );
}

/**
 * AppNavigator — Root NavigationContainer.
 * Watches auth state from AppContext and conditionally renders:
 *   - A loading spinner while auth state is initialising
 *   - AuthNavigator (Login / Signup) when not logged in
 *   - MainStack (Splash → Tabs → Quiz flow) when logged in
 */
export default function AppNavigator() {
  const { user, authLoading } = useApp();

  // Show SplashScreen while Firebase resolves the auth state on launch
  if (authLoading) {
    return <SplashScreen />;
  }

  return (
    <NavigationContainer>
      {user ? <MainStack /> : <AuthNavigator />}
    </NavigationContainer>
  );
}
