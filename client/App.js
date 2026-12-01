
import React, { useEffect } from 'react';
import { AuthProvider } from './src/context/AuthContext';
import RootNavigator from './src/navigation/RootNavigator';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LogBox } from 'react-native';
export default function App() {
    useEffect(() => {
    // Hide React Native warning notifications.
    LogBox.ignoreAllLogs(true);
  }, []);
  return (
    <SafeAreaProvider>
      <StatusBar
        style="light"
        backgroundColor="#0F172A"
        translucent={false}
      />

      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
