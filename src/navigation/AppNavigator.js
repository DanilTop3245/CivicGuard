import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import TabNavigator from './TabNavigator';
import SignInScreen from '../Auth/SignInScreen';
import SignUpScreen from '../Auth/SignUpScreen';
import CustomDrawerContent from './CustomDrawerContent';
import { useApp } from '../context/AppContext';

const Drawer = createDrawerNavigator();

export default function AppNavigator() {
    const { theme } = useApp();

    return (
        <Drawer.Navigator
            drawerContent={(props) => <CustomDrawerContent {...props} />}
            screenOptions={{
                drawerType: 'front',
                drawerStyle: {
                    width: 290,
                    backgroundColor: theme ? '#1E293B' : '#FFFFFF',
                },
                headerStyle: {
                    backgroundColor: theme ? '#1E293B' : '#FFFFFF',
                    shadowColor: '#000',
                    elevation: 3,
                },
                headerTintColor: theme ? '#F8FAFC' : '#1E293B',
                headerTitleStyle: {
                    fontWeight: 'bold',
                    fontSize: 18,
                },
            }}
        >
            <Drawer.Screen
                name="MainTabs"
                component={TabNavigator}
                options={{
                    headerShown: false,
                    title: 'Violations & Map',
                }}
            />
            <Drawer.Screen
                name="SignIn"
                component={SignInScreen}
                options={{
                    title: 'Sign In',
                }}
            />
            <Drawer.Screen
                name="SignUp"
                component={SignUpScreen}
                options={{
                    title: 'Sign Up',
                }}
            />
        </Drawer.Navigator>
    );
}