import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import DashboardScreen from '../screens/app/DashboardScreen';
import ProfileScreen from '../screens/app/ProfileScreen';
import NoteEditorScreen from '../screens/app/NoteEditorScreen';
import SummaryScreen from '../screens/app/SummaryScreen';
const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Dashboard" component={DashboardScreen} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen name="NoteEditor" component={NoteEditorScreen}/>
      <Stack.Screen name="Summary" component={SummaryScreen}/>
      
      
    </Stack.Navigator>
  );
}