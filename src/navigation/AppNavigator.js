import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SendOtpScreen from '../screens/SendOtpScreen';
import VerifyOtpScreen from '../screens/VerifyOtpScreen';

const Stack = createNativeStackNavigator();

/**
 * Main application navigation stack.
 * Configures the authentication flow: SendOtpScreen -> VerifyOtpScreen.
 */
const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="SendOtpScreen"
        screenOptions={{
          headerShown: false, // Hides standard navigation bar for a custom full-screen UI
          contentStyle: { backgroundColor: '#FFFFFF' }, // Keep background white
        }}
      >
        <Stack.Screen name="SendOtpScreen" component={SendOtpScreen} />
        <Stack.Screen name="VerifyOtpScreen" component={VerifyOtpScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
