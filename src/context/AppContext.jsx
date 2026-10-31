import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import {
    createViolationsTable,
    createUsersTable,
    fetchAllViolations,
    deleteViolation,
    loginUser,
    registerUser,
    saveUserLocally
} from '../db/database';
import { loginApi, registerApi, deleteViolationApi } from '../services/apiService';
import { syncAll } from '../utils/syncService';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [theme, setTheme] = useState(false);
    const [violations, setViolations] = useState([]);
    const [selectedDate, setSelectedDate] = useState(null);
    const [isOnline, setIsOnline] = useState(true);
    const [isReady, setIsReady] = useState(false);

    const refreshViolations = async () => {
        try {
            const data = await fetchAllViolations();
            setViolations(data);
        } catch (error) {
            console.error('Refresh violations error:', error);
        }
    };

    useEffect(() => {
        const initializeApp = async () => {
            try {
                await createViolationsTable();
                await createUsersTable();

                const storedUser = await AsyncStorage.getItem('current_user');
                if (storedUser) {
                    setCurrentUser(JSON.parse(storedUser));
                }

                const storedTheme = await AsyncStorage.getItem('app_theme');
                if (storedTheme !== null) {
                    setTheme(JSON.parse(storedTheme));
                }

                const data = await fetchAllViolations();
                setViolations(data);

                syncAll().then(async () => {
                    const freshData = await fetchAllViolations();
                    setViolations(freshData);
                }).catch(() => {});
            } catch (error) {
                console.error('Initialization error:', error);
            } finally {
                setIsReady(true);
            }
        };

        initializeApp();

        const unsubscribe = NetInfo.addEventListener((state) => {
            const online = Boolean(state.isConnected && state.isInternetReachable !== false);
            setIsOnline(online);
            if (online) {
                syncAll().then(async () => {
                    const freshData = await fetchAllViolations();
                    setViolations(freshData);
                }).catch(() => {});
            }
        });

        return () => unsubscribe();
    }, []);

    const toggleTheme = async () => {
        const nextTheme = !theme;
        setTheme(nextTheme);
        await AsyncStorage.setItem('app_theme', JSON.stringify(nextTheme));
    };

    const handleLogin = async (email, password) => {
        const apiResult = await loginApi(email, password);

        if (apiResult.success) {
            const user = apiResult.user;
            await saveUserLocally(user, password);
            await AsyncStorage.setItem('current_user', JSON.stringify(user));
            setCurrentUser(user);
            await syncAll();
            await refreshViolations();
            return { success: true, user };
        }

        if (apiResult.isOffline) {
            const localUser = await loginUser(email, password);
            if (localUser) {
                await AsyncStorage.setItem('current_user', JSON.stringify(localUser));
                setCurrentUser(localUser);
                await refreshViolations();
                return { success: true, user: localUser };
            }
            return { success: false, error: 'Offline mode: User not found in local cache' };
        }

        return { success: false, error: apiResult.error || 'Invalid credentials' };
    };

    const handleRegister = async (firstName, lastName, email, password) => {
        const apiResult = await registerApi(firstName, lastName, email, password);

        if (apiResult.success) {
            const user = apiResult.user;
            await saveUserLocally(user, password);
            await AsyncStorage.setItem('current_user', JSON.stringify(user));
            setCurrentUser(user);
            await syncAll();
            await refreshViolations();
            return { success: true, user };
        }

        if (apiResult.isOffline) {
            const localUser = await registerUser(firstName, lastName, email, password);
            if (localUser) {
                await AsyncStorage.setItem('current_user', JSON.stringify(localUser));
                setCurrentUser(localUser);
                await refreshViolations();
                return { success: true, user: localUser };
            }
            return { success: false, error: 'User already exists locally or invalid data' };
        }

        return { success: false, error: apiResult.error || 'Registration failed' };
    };

    const handleLogout = async () => {
        await AsyncStorage.removeItem('current_user');
        setCurrentUser(null);
        setSelectedDate(null);
        await refreshViolations();
    };

    const removeViolation = async (id, userId = null) => {
        const authorId = userId !== null && userId !== undefined ? userId : (currentUser?.id || null);
        const row = violations.find((v) => v.id === id);
        if (!row || row.isSynced) {
            const result = await deleteViolationApi(id, authorId);
            if (!result.success && (result.status === 401 || result.status === 403)) {
                throw new Error(result.error || 'Permission denied');
            }
        }
        await deleteViolation(id);
        setViolations((prev) => prev.filter((v) => v.id !== id));
    };

    return (
        <AppContext.Provider
            value={{
                currentUser,
                theme,
                toggleTheme,
                violations,
                refreshViolations,
                removeViolation,
                selectedDate,
                setSelectedDate,
                login: handleLogin,
                register: handleRegister,
                logout: handleLogout,
                isOnline,
                isReady
            }}
        >
            {children}
        </AppContext.Provider>
    );
};

export const useApp = () => {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('useApp must be used within an AppProvider');
    }
    return context;
};
