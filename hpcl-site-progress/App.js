import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';

import SubmitForm from './src/screens/SubmitForm';
import Preview from './src/screens/Preview';
import AdminPanel from './src/screens/AdminPanel';
import SuccessScreen from './src/screens/SuccessScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <>
      <StatusBar style="light" />
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="SubmitForm"
          screenOptions={{
            headerStyle: { backgroundColor: '#1a237e' },
            headerTintColor: '#fff',
            headerTitleStyle: { fontWeight: 'bold', fontSize: 18 },
            contentStyle: { backgroundColor: '#f5f5f5' },
          }}
        >
          <Stack.Screen
            name="SubmitForm"
            component={SubmitForm}
            options={{ title: 'HPCL Site Progress Update' }}
          />
          <Stack.Screen
            name="Preview"
            component={Preview}
            options={{ title: 'Preview Submission' }}
          />
          <Stack.Screen
            name="Success"
            component={SuccessScreen}
            options={{ title: 'Submitted', headerBackVisible: false }}
          />
          <Stack.Screen
            name="AdminPanel"
            component={AdminPanel}
            options={{ title: 'Admin Panel' }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </>
  );
}
