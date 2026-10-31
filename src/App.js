import React from 'react';
import { View, ActivityIndicator, LogBox } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { AppProvider, useApp } from './context/AppContext';
import AppNavigator from './navigation/AppNavigator';

LogBox.ignoreLogs([
    '[Reanimated] Dependencies should only be used on the web',
]);

function MainApp() {
    const { theme, isReady } = useApp();

    if (!isReady) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#d4cbff' }}>
                <ActivityIndicator size="large" color="#6366F1" />
            </View>
        );
    }

    const navigationTheme = theme
        ? {
            ...DarkTheme,
            colors: {
                ...DarkTheme.colors,
                background: '#0F172A',
                card: '#1E293B',
                text: '#F8FAFC',
                border: '#334155',
            },
        }
        : {
            ...DefaultTheme,
            colors: {
                ...DefaultTheme.colors,
                background: '#d4cbff',
                card: '#FFFFFF',
                text: '#1E293B',
                border: '#E2E8F0',
            },
        };

    return (
        <NavigationContainer theme={navigationTheme}>
            <AppNavigator />
            <StatusBar style={theme ? 'light' : 'dark'} />
        </NavigationContainer>
    );
}

export default function App() {
    return (
        <AppProvider>
            <MainApp />
        </AppProvider>
    );
}