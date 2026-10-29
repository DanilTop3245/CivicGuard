import { Alert, Text, TextInput, TouchableOpacity, View } from "react-native"
import { styles, darkTheme } from '../assets/styles'
import { useState } from "react"
import { loginUser, registerUser } from "../db/database"
import AsyncStorage from "@react-native-async-storage/async-storage"

export default function AuthScreen({ onLogin, theme }) {
    const [isSignUp, setIsSignUp] = useState(false)
    const [userName, setUserName] = useState('')
    const [password, setPassword] = useState('')

    async function handleAuth() {
        if (userName.trim() && password.trim()) {
            if (isSignUp) {
                const user = await registerUser(userName.trim(), password.trim())
                if (user) {
                    await AsyncStorage.setItem('current_user', JSON.stringify(user))
                    onLogin(user)
                } else {
                    Alert.alert('Error', 'This user is already exist')
                }
            } else {
                const user = await loginUser(userName.trim(), password)
                if (user) {
                    await AsyncStorage.setItem('current_user', JSON.stringify(user))
                    onLogin(user)
                } else {
                    Alert.alert('Error', 'Invalid username or password')
                }
            }
        } else {
            Alert.alert('Error', 'Please enter username and password')
        }
    }

    return (
        <View style={[styles.detailContainer, theme && darkTheme.card]}>
            <Text style={[styles.dateText, { textAlign: 'center', marginBottom: 16, fontSize: 16 }, theme && darkTheme.textPrimary]}>
                {isSignUp ? 'Create Account' : 'Welcome Back'}
            </Text>

            <TextInput
                style={[styles.detailInput, theme && darkTheme.input]}
                placeholder="Username"
                placeholderTextColor={theme ? "#94A3B8" : "#9CA3AF"}
                value={userName}
                onChangeText={setUserName}
                autoCapitalize="none"
            />

            <TextInput
                style={[styles.detailInput, theme && darkTheme.input]}
                placeholder="Password"
                placeholderTextColor={theme ? "#94A3B8" : "#9CA3AF"}
                value={password}
                secureTextEntry={true}
                onChangeText={setPassword}
                autoCapitalize="none"
            />

            <TouchableOpacity
                style={styles.detailSaveBtn}
                onPress={handleAuth}
            >
                <Text style={styles.detailSaveBtnText}>
                    {isSignUp ? 'Sign Up' : 'Sign In'}
                </Text>
            </TouchableOpacity>

            <TouchableOpacity
                onPress={() => setIsSignUp(!isSignUp)}
                style={{ marginTop: 10, alignItems: 'center' }}
            >
                <Text style={[styles.detailBackBtnText, { color: theme ? '#94A3B8' : '#6B7280', fontSize: 12 }]}>
                    {isSignUp
                        ? 'Already have an account? Sign In'
                        : "Don't have an account? Sign Up"}
                </Text>
            </TouchableOpacity>
        </View>
    )
}