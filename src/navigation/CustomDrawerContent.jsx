import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { DrawerContentScrollView, DrawerItem } from '@react-navigation/drawer';
import Svg, { Path, Circle } from 'react-native-svg';
import { useApp } from '../context/AppContext';
import { ListIcon, KeyIcon, UserPlusIcon, LogOutIcon } from '../components/icons/AppIcons';

export default function CustomDrawerContent(props) {
    const { currentUser, logout, theme, toggleTheme } = useApp();
    const { navigation, state } = props;

    const activeRouteName = state.routes[state.index]?.name;

    const handleSignOut = () => {
        Alert.alert(
            'Sign Out',
            'Are you sure you want to sign out of your account?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Sign Out',
                    style: 'destructive',
                    onPress: async () => {
                        await logout();
                        navigation.navigate('MainTabs');
                    }
                }
            ]
        );
    };

    return (
        <View style={[localStyles.container, { backgroundColor: theme ? '#1E293B' : '#FFFFFF' }]}>
            <View style={[localStyles.header, { backgroundColor: theme ? '#0F172A' : '#F1F5F9' }]}>
                <View style={localStyles.avatar}>
                    <Text style={localStyles.avatarText}>
                        {currentUser?.firstName ? currentUser.firstName.charAt(0).toUpperCase() : 'G'}
                    </Text>
                </View>
                <View style={localStyles.userMeta}>
                    <Text style={[localStyles.userName, { color: theme ? '#F8FAFC' : '#0F172A' }]}>
                        {currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : 'Guest Citizen'}
                    </Text>
                    <Text style={[localStyles.userEmail, { color: theme ? '#94A3B8' : '#64748B' }]}>
                        {currentUser ? currentUser.email : 'Not signed in'}
                    </Text>
                    <View style={[localStyles.badge, { backgroundColor: currentUser ? '#DCFCE7' : '#FEF3C7' }]}>
                        <Text style={[localStyles.badgeText, { color: currentUser ? '#166534' : '#92400E' }]}>
                            {currentUser ? `Citizen ID #${currentUser.id}` : 'Guest Mode'}
                        </Text>
                    </View>
                </View>
            </View>

            <DrawerContentScrollView {...props} contentContainerStyle={{ paddingTop: 10 }}>
                <DrawerItem
                    label="Violations & Map"
                    focused={activeRouteName === 'MainTabs'}
                    activeTintColor="#6366F1"
                    inactiveTintColor={theme ? '#E2E8F0' : '#334155'}
                    icon={({ color }) => <ListIcon size={20} color={color} />}
                    onPress={() => navigation.navigate('MainTabs')}
                />

                {!currentUser ? (
                    <>
                        <DrawerItem
                            label="Sign In"
                            focused={activeRouteName === 'SignIn'}
                            activeTintColor="#6366F1"
                            inactiveTintColor={theme ? '#E2E8F0' : '#334155'}
                            icon={({ color }) => <KeyIcon size={20} color={color} />}
                            onPress={() => navigation.navigate('SignIn')}
                        />
                        <DrawerItem
                            label="Sign Up"
                            focused={activeRouteName === 'SignUp'}
                            activeTintColor="#6366F1"
                            inactiveTintColor={theme ? '#E2E8F0' : '#334155'}
                            icon={({ color }) => <UserPlusIcon size={20} color={color} />}
                            onPress={() => navigation.navigate('SignUp')}
                        />
                    </>
                ) : (
                    <DrawerItem
                        label="Sign Out"
                        inactiveTintColor="#EF4444"
                        icon={({ color }) => <LogOutIcon size={20} color="#EF4444" />}
                        onPress={handleSignOut}
                    />
                )}
            </DrawerContentScrollView>

            <View style={[localStyles.footer, { borderTopColor: theme ? '#334155' : '#E2E8F0' }]}>
                <TouchableOpacity
                    style={[localStyles.themeButton, { backgroundColor: theme ? '#334155' : '#E2E8F0' }]}
                    onPress={toggleTheme}
                    activeOpacity={0.7}
                >
                    <Svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                        {theme ? (
                            <Path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" fill="#F8FAFC" stroke="#F8FAFC" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        ) : (
                            <Circle cx="12" cy="12" r="5" fill="#F59E0B" stroke="#F59E0B" strokeWidth="2" />
                        )}
                    </Svg>
                    <Text style={[localStyles.themeButtonText, { color: theme ? '#F8FAFC' : '#1E293B' }]}>
                        {theme ? 'Light Mode' : 'Dark Mode'}
                    </Text>
                </TouchableOpacity>

                <Text style={[localStyles.versionText, { color: theme ? '#64748B' : '#94A3B8' }]}>
                    CivicGuard v1.0.0
                </Text>
            </View>
        </View>
    );
}

const localStyles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        padding: 20,
        paddingTop: 45,
        alignItems: 'center',
        flexDirection: 'row',
        gap: 14,
    },
    avatar: {
        width: 52,
        height: 52,
        borderRadius: 26,
        backgroundColor: '#6366F1',
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarText: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    userMeta: {
        flex: 1,
    },
    userName: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    userEmail: {
        fontSize: 12,
        marginTop: 2,
    },
    badge: {
        marginTop: 6,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 10,
        alignSelf: 'flex-start',
    },
    badgeText: {
        fontSize: 10,
        fontWeight: 'bold',
    },
    footer: {
        padding: 16,
        borderTopWidth: 1,
    },
    themeButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 10,
        borderRadius: 10,
        marginBottom: 10,
    },
    themeButtonText: {
        fontSize: 14,
        fontWeight: '600',
    },
    versionText: {
        textAlign: 'center',
        fontSize: 11,
    },
});
