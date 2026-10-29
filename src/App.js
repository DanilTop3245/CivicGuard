import { StatusBar } from 'expo-status-bar';
import { Animated, Easing, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { styles, darkTheme } from "./assets/styles";
import { useEffect, useRef, useState } from "react";
import { createViolationsTable, createUsersTable, fetchAllViolations } from "./db/database";
import AsyncStorage from "@react-native-async-storage/async-storage";
import AuthScreen from "./Auth/AuthScreen";
import AppNavigator from "./navigation/AppNavigator";

export default function App() {
    const [tasks, setTasks] = useState([]);
    const [selectedDate, setSelectedDate] = useState(null);
    const [currentUser, setCurrentUser] = useState(null);
    const [theme, setTheme] = useState(false);
    const [activeTab, setActiveTab] = useState('calendar'); // 'calendar', 'map', 'report', 'auth'

    const spinAnim = useRef(new Animated.Value(0)).current;
    const rotationCount = useRef(0);

    useEffect(() => {
        async function initDb() {
            await createViolationsTable();
            await createUsersTable();
            const storedUser = await AsyncStorage.getItem('current_user');
            const storedTheme = await AsyncStorage.getItem('app_theme');

            if (storedUser) {
                const user = JSON.parse(storedUser);
                setCurrentUser(user);
            }

            const allViolations = await fetchAllViolations();
            setTasks(allViolations);

            if (storedTheme !== null) {
                const parsedTheme = JSON.parse(storedTheme);
                setTheme(parsedTheme);
                rotationCount.current = parsedTheme ? 1 : 0;
                spinAnim.setValue(rotationCount.current);
            }
        }

        initDb();
    }, []);

    async function refreshTasks() {
        const allViolations = await fetchAllViolations();
        setTasks(allViolations);
    }

    async function handleLogin(user) {
        setCurrentUser(user);
        setActiveTab('calendar');
        await refreshTasks();
    }

    async function handleLogout() {
        await AsyncStorage.removeItem('current_user');
        setCurrentUser(null);
        setSelectedDate(null);
        await refreshTasks();
    }

    function handleTheme() {
        const newTheme = !theme;
        rotationCount.current += 1;

        Animated.timing(spinAnim, {
            toValue: rotationCount.current,
            duration: 400,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
        }).start();

        setTheme(newTheme);
        AsyncStorage.setItem('app_theme', JSON.stringify(newTheme));
    }

    const spin = spinAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '180deg'],
    });

    return (
        <View style={[styles.mainContainer, theme && darkTheme.mainContainer]}>
            {/* Верхний бар управления */}
            <View style={[styles.topBar, theme && darkTheme.card]}>
                <View style={styles.userInfo}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>
                            {currentUser?.email ? currentUser.email.charAt(0).toUpperCase() : 'G'}
                        </Text>
                    </View>
                    <View>
                        <Text style={[styles.userLabel, theme && darkTheme.textSecondary]}>
                            {currentUser ? 'Account' : 'Guest Mode'}
                        </Text>
                        <Text style={[styles.userNameText, theme && darkTheme.textPrimary]}>
                            {currentUser ? currentUser.email : 'Not signed in'}
                        </Text>
                    </View>
                </View>

                <View style={styles.topBarActions}>
                    <TouchableOpacity
                        onPress={handleTheme}
                        style={[styles.themeBtn, theme && darkTheme.surfaceSecondary]}
                        activeOpacity={0.7}
                    >
                        <Animated.View style={{ transform: [{ rotate: spin }] }}>
                            {theme ? (
                                <Svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{ transform: [{ rotate: '180deg' }] }}>
                                    <Path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" fill="#F8FAFC" stroke="#F8FAFC" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                </Svg>
                            ) : (
                                <Svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                                    <Circle cx="12" cy="12" r="5" fill="#F59E0B" stroke="#F59E0B" strokeWidth="2" />
                                </Svg>
                            )}
                        </Animated.View>
                    </TouchableOpacity>

                    {currentUser ? (
                        <TouchableOpacity
                            onPress={handleLogout}
                            style={[styles.exitBtn, theme && darkTheme.exitBtnDark]}
                            activeOpacity={0.7}
                        >
                            <Text style={styles.exitBtnText}>Exit</Text>
                        </TouchableOpacity>
                    ) : (
                        <TouchableOpacity
                            onPress={() => setActiveTab('auth')}
                            style={[styles.exitBtn, { backgroundColor: '#EFF6FF', borderColor: '#BFDBFE' }]}
                            activeOpacity={0.7}
                        >
                            <Text style={[styles.exitBtnText, { color: '#3B82F6' }]}>Sign In</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            {/* Рендеринг экранов через AppNavigator или AuthScreen */}
            {activeTab === 'auth' && !currentUser ? (
                <AuthScreen onLogin={handleLogin} theme={theme} />
            ) : (
                <AppNavigator
                    activeTab={activeTab}
                    theme={theme}
                    tasks={tasks}
                    selectedDate={selectedDate}
                    setSelectedDate={setSelectedDate}
                    currentUser={currentUser}
                    refreshTasks={refreshTasks}
                />
            )}

            {/* Нижняя панель вкладок (Tabs) */}
            <View style={[styles.topBar, theme && darkTheme.card, { position: 'absolute', bottom: 15, top: 'auto', justifyContent: 'space-around', paddingVertical: 12 }]}>
                <TouchableOpacity onPress={() => { setActiveTab('calendar'); setSelectedDate(null); }}>
                    <Text style={[styles.userNameText, { color: activeTab === 'calendar' ? '#A390F1' : '#6B7280' }]}>📅 Calendar</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setActiveTab('map')}>
                    <Text style={[styles.userNameText, { color: activeTab === 'map' ? '#A390F1' : '#6B7280' }]}>🗺️ Map</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setActiveTab('report')}>
                    <Text style={[styles.userNameText, { color: activeTab === 'report' ? '#A390F1' : '#6B7280' }]}>📸 Report</Text>
                </TouchableOpacity>
            </View>

            <StatusBar hidden={true} animated={true} />
        </View>
    );
}