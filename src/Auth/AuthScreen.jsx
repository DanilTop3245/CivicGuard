import React, { useState } from 'react';
import { Alert, Text, TextInput, TouchableOpacity, View, ScrollView } from 'react-native';
import { styles, darkTheme } from '../assets/styles';
import { useApp } from '../context/AppContext';

export default function AuthScreen({ onLogin, navigation }) {
    const { login, register, theme } = useApp();
    const [isSignUp, setIsSignUp] = useState(false);
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleAuth = async () => {
        if (isSignUp) {
            if (!firstName.trim() || !lastName.trim() || !email.trim() || !password.trim()) {
                Alert.alert('Required Fields', 'Please fill in all registration fields.');
                return;
            }
            const result = await register(firstName.trim(), lastName.trim(), email.trim(), password.trim());
            if (result.success) {
                if (onLogin) onLogin(result.user);
                if (navigation) navigation.navigate('MainTabs');
            } else {
                Alert.alert('Error', result.error);
            }
        } else {
            if (!email.trim() || !password.trim()) {
                Alert.alert('Required Fields', 'Please enter your email and password.');
                return;
            }
            const result = await login(email.trim(), password);
            if (result.success) {
                if (onLogin) onLogin(result.user);
                if (navigation) navigation.navigate('MainTabs');
            } else {
                Alert.alert('Error', result.error);
            }
        }
    };

    return (
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center', width: '100%', padding: 20 }}>
            <View style={[styles.detailContainer, theme && darkTheme.card, { width: '100%', maxWidth: 400 }]}>
                <Text style={[styles.dateText, { textAlign: 'center', marginBottom: 16, fontSize: 18 }, theme && darkTheme.textPrimary]}>
                    {isSignUp ? 'Create Account' : 'Welcome Back'}
                </Text>

                {isSignUp && (
                    <>
                        <TextInput
                            style={[styles.detailInput, theme && darkTheme.input]}
                            placeholder="First Name"
                            placeholderTextColor={theme ? '#94A3B8' : '#9CA3AF'}
                            value={firstName}
                            onChangeText={setFirstName}
                        />
                        <TextInput
                            style={[styles.detailInput, theme && darkTheme.input]}
                            placeholder="Last Name"
                            placeholderTextColor={theme ? '#94A3B8' : '#9CA3AF'}
                            value={lastName}
                            onChangeText={setLastName}
                        />
                    </>
                )}

                <TextInput
                    style={[styles.detailInput, theme && darkTheme.input]}
                    placeholder="Email address"
                    placeholderTextColor={theme ? '#94A3B8' : '#9CA3AF'}
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                />

                <TextInput
                    style={[styles.detailInput, theme && darkTheme.input]}
                    placeholder="Password"
                    placeholderTextColor={theme ? '#94A3B8' : '#9CA3AF'}
                    value={password}
                    secureTextEntry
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
                    style={{ marginTop: 12, alignItems: 'center' }}
                >
                    <Text style={[styles.detailBackBtnText, { color: theme ? '#94A3B8' : '#6B7280', fontSize: 13 }]}>
                        {isSignUp
                            ? 'Already have an account? Sign In'
                            : "Don't have an account? Sign Up"}
                    </Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}