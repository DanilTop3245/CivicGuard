import { StatusBar } from 'expo-status-bar'
import { Animated, Easing, Text, TouchableOpacity, View } from 'react-native'
import Svg, { Circle, Line, Path } from 'react-native-svg'
import Calendar from "./components/Calendar/Calendar"
import DayTaskScreen from "./components/Calendar/DayTaskScreen"
import { styles, darkTheme } from "./assets/styles"
import { useEffect, useRef, useState } from "react"
import { createTasksTable, createUsersTable, fetchAllTasks } from "./db/database"
import AsyncStorage from "@react-native-async-storage/async-storage"
import AuthScreen from "./Auth/AuthScreen"

export default function App() {
    const [tasks, setTasks] = useState([])
    const [selectedDate, setSelectedDate] = useState(null)
    const [currentUser, setCurrentUser] = useState(null)
    const [theme, setTheme] = useState(false)

    const spinAnim = useRef(new Animated.Value(0)).current
    const rotationCount = useRef(0)

    useEffect(() => {
        async function initDb() {
            await createTasksTable()
            await createUsersTable()
            const storedUser = await AsyncStorage.getItem('current_user')
            const storedTheme = await AsyncStorage.getItem('app_theme')

            if (storedUser) {
                const user = JSON.parse(storedUser)
                setCurrentUser(user)
                const userTasks = await fetchAllTasks(user.id)
                setTasks(userTasks)
            }
            if (storedTheme !== null) {
                const parsedTheme = JSON.parse(storedTheme)
                setTheme(parsedTheme)
                rotationCount.current = parsedTheme ? 1 : 0
                spinAnim.setValue(rotationCount.current)
            }
        }

        initDb()
    }, [])

    async function refreshTasks(userId = currentUser?.id) {
        if (!userId) return
        const userTasks = await fetchAllTasks(userId)
        setTasks(userTasks)
    }

    async function handleLogin(user) {
        setCurrentUser(user)
        const userTasks = await fetchAllTasks(user.id)
        setTasks(userTasks)
    }

    async function handleLogout() {
        await AsyncStorage.removeItem('current_user')
        setCurrentUser(null)
        setSelectedDate(null)
        setTasks([])
    }

    function handleTheme() {
        const newTheme = !theme
        rotationCount.current += 1

        Animated.timing(spinAnim, {
            toValue: rotationCount.current,
            duration: 400,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
        }).start()

        setTheme(newTheme)
        AsyncStorage.setItem('app_theme', JSON.stringify(newTheme))
    }

    const spin = spinAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '180deg'],
    })

    if (!currentUser) {
        return (
            <View style={[styles.mainContainer, theme && darkTheme.mainContainer]}>
                <AuthScreen onLogin={handleLogin} theme={theme} />
                <StatusBar hidden={true} animated={true} />
            </View>
        )
    }

    return (
        <View style={[styles.mainContainer, theme && darkTheme.mainContainer]}>
            <View style={[styles.topBar, theme && darkTheme.card]}>
                <View style={styles.userInfo}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>
                            {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
                        </Text>
                    </View>
                    <View>
                        <Text style={[styles.userLabel, theme && darkTheme.textSecondary]}>Account</Text>
                        <Text style={[styles.userNameText, theme && darkTheme.textPrimary]}>{currentUser.name}</Text>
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
                                <Svg
                                    width="18"
                                    height="18"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    style={{ transform: [{ rotate: '180deg' }] }}
                                >
                                    <Path
                                        d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"
                                        fill="#F8FAFC"
                                        stroke="#F8FAFC"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </Svg>
                            ) : (
                                <Svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                                    <Circle cx="12" cy="12" r="5" fill="#F59E0B" stroke="#F59E0B" strokeWidth="2" />
                                    <Line x1="12" y1="1" x2="12" y2="3" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
                                    <Line x1="12" y1="21" x2="12" y2="23" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
                                    <Line x1="4.22" y1="4.22" x2="5.64" y2="5.64" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
                                    <Line x1="18.36" y1="18.36" x2="19.78" y2="19.78" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
                                    <Line x1="1" y1="12" x2="3" y2="12" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
                                    <Line x1="21" y1="12" x2="23" y2="12" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
                                    <Line x1="4.22" y1="19.78" x2="5.64" y2="18.36" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
                                    <Line x1="18.36" y1="5.64" x2="19.78" y2="4.22" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
                                </Svg>
                            )}
                        </Animated.View>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={handleLogout}
                        style={[styles.exitBtn, theme && darkTheme.exitBtnDark]}
                        activeOpacity={0.7}
                    >
                        <Svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                            <Path
                                d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"
                                stroke="#EF4444"
                                strokeWidth="2.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </Svg>
                        <Text style={styles.exitBtnText}>Exit</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {selectedDate ? (
                <DayTaskScreen
                    theme={theme}
                    date={selectedDate}
                    tasks={tasks}
                    userId={currentUser.id}
                    onBack={() => setSelectedDate(null)}
                    onRefresh={() => refreshTasks(currentUser.id)}
                />
            ) : (
                <Calendar
                    theme={theme}
                    onSelectedDay={(date) => setSelectedDate(date)}
                    tasks={tasks}
                />
            )}
            <StatusBar hidden={true} animated={true} />
        </View>
    )
}