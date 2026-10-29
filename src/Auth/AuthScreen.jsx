import { Alert, Text, TextInput, TouchableOpacity, View, ScrollView } from "react-native"
import { styles, darkTheme } from '../assets/styles'
import { useState } from "react"
import { loginUser, registerUser } from "../db/database"
import AsyncStorage from "@react-native-async-storage/async-storage"

export default function AuthScreen({ onLogin, theme }) {
    const [isSignUp, setIsSignUp] = useState(false)
    const [firstName, setFirstName] = useState('')
    const [lastName, setLastName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')

    async function handleAuth() {
        if (isSignUp) {
            if (firstName.trim() && lastName.trim() && email.trim() && password.trim()) {
                const user = await registerUser(firstName.trim(), lastName.trim(), email.trim(), password.trim())
                if (user) {
                    await AsyncStorage.setItem('current_user', JSON.stringify(user))
                    onLogin(user)
                } else {
                    Alert.alert('Error', 'This email is already exist or invalid data')
                }
            } else {
                Alert.alert('Error', 'Please fill in all fields for registration')
            }
        } else {
            if (email.trim() && password.trim()) {
                const user = await loginUser(email.trim(), password)
                if (user) {
                    await AsyncStorage.setItem('current_user', JSON.stringify(user))
                    onLogin(user)
                } else {
                    Alert.alert('Error', 'Invalid email or password')
                }
            } else {
                Alert.alert('Error', 'Please enter email and password')
            }
        }
    }

    return (
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center', width: '100%' }}>
            <View style={[styles.detailContainer, theme && darkTheme.card, { width: '90%' }]}>
                <Text style={[styles.dateText, { textAlign: 'center', marginBottom: 16, fontSize: 16 }, theme && darkTheme.textPrimary]}>
                    {isSignUp ? 'Create Account' : 'Welcome Back'}
                </Text>

                {isSignUp && (
                    <>
                        <TextInput
                            style={[styles.detailInput, theme && darkTheme.input]}
                            placeholder="First Name"
                            placeholderTextColor={theme ? "#94A3B8" : "#9CA3AF"}
                            value={firstName}
                            onChangeText={setFirstName}
                        />
                        <TextInput
                            style={[styles.detailInput, theme && darkTheme.input]}
                            placeholder="Last Name"
                            placeholderTextColor={theme ? "#94A3B8" : "#9CA3AF"}
                            value={lastName}
                            onChangeText={setLastName}
                        />
                    </>
                )}

                <TextInput
                    style={[styles.detailInput, theme && darkTheme.input]}
                    placeholder="Email"
                    placeholderTextColor={theme ? "#94A3B8" : "#9CA3AF"}
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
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
        </ScrollView>
    )
}