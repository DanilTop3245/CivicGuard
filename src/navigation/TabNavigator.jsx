import React from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Svg, { Path, Circle } from 'react-native-svg';
import CalendarScreen from '../components/Calendar/CalendarScreen';
import MapScreen from '../components/Map/MapScreen';
import ReportScreen from '../components/Report/ReportScreen';
import { useApp } from '../context/AppContext';
import { CalendarIcon, MapIcon, CameraIcon } from '../components/icons/AppIcons';

const Tab = createBottomTabNavigator();

export default function TabNavigator({ navigation }) {
    const { theme, toggleTheme, currentUser } = useApp();

    const renderHeaderLeft = () => (
        <TouchableOpacity
            onPress={() => navigation.toggleDrawer()}
            style={localStyles.headerButton}
            activeOpacity={0.7}
        >
            <Svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <Path
                    d="M4 6h16M4 12h16M4 18h16"
                    stroke={theme ? '#F8FAFC' : '#1E293B'}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                />
            </Svg>
        </TouchableOpacity>
    );

    const renderHeaderRight = () => (
        <TouchableOpacity
            onPress={toggleTheme}
            style={[localStyles.headerButton, { marginRight: 16 }]}
            activeOpacity={0.7}
        >
            <Svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                {theme ? (
                    <Path
                        d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"
                        fill="#F8FAFC"
                        stroke="#F8FAFC"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                ) : (
                    <Circle cx="12" cy="12" r="5" fill="#F59E0B" stroke="#F59E0B" strokeWidth="2" />
                )}
            </Svg>
        </TouchableOpacity>
    );

    return (
        <Tab.Navigator
            screenOptions={{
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
                headerLeft: renderHeaderLeft,
                headerRight: renderHeaderRight,
                tabBarStyle: {
                    backgroundColor: theme ? '#1E293B' : '#FFFFFF',
                    borderTopColor: theme ? '#334155' : '#E2E8F0',
                    height: 60,
                    paddingBottom: 8,
                    paddingTop: 6,
                },
                tabBarActiveTintColor: '#6366F1',
                tabBarInactiveTintColor: theme ? '#94A3B8' : '#64748B',
                tabBarLabelStyle: {
                    fontSize: 12,
                    fontWeight: '600',
                },
            }}
        >
            <Tab.Screen
                name="Calendar"
                component={CalendarScreen}
                options={{
                    title: 'Calendar',
                    tabBarLabel: 'Calendar',
                    tabBarIcon: ({ color }) => <CalendarIcon color={color} size={22} />,
                }}
            />
            <Tab.Screen
                name="Map"
                component={MapScreen}
                options={{
                    title: 'Violations Map',
                    tabBarLabel: 'Map',
                    tabBarIcon: ({ color }) => <MapIcon color={color} size={22} />,
                }}
            />
            {currentUser && (
                <Tab.Screen
                    name="Report"
                    component={ReportScreen}
                    options={{
                        title: 'Report Violation',
                        tabBarLabel: 'Report',
                        tabBarIcon: ({ color }) => <CameraIcon color={color} size={22} />,
                    }}
                />
            )}
        </Tab.Navigator>
    );
}

const localStyles = StyleSheet.create({
    headerButton: {
        marginLeft: 16,
        padding: 6,
        borderRadius: 8,
    },
});
