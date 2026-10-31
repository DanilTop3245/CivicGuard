import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ScrollView, StyleSheet } from 'react-native';
import { useApp } from '../context/AppContext';
import { styles, darkTheme } from '../assets/styles';

export default function SignInScreen({ navigation }) {
    const { login, theme } = useApp();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const onSubmit = async () => {
        if (!email.trim() || !password.trim()) {
            Alert.alert('Required Fields', 'Please enter your email and password.');
            return;
        }

        const result = await login(email.trim(), password);
        if (result.success) {
            Alert.alert('Success', `Welcome back, ${result.user.firstName}!`);
            setEmail('');
            setPassword('');
            navigation.navigate('MainTabs');
        } else {
            Alert.alert('Sign In Failed', result.error);
        }
    };

    return (
        <ScrollView
            contentContainerStyle={[
                localStyles.container,
                theme && { backgroundColor: darkTheme.mainContainer.backgroundColor }
            ]}
        >
            <View style={[styles.detailContainer, theme && darkTheme.card, localStyles.card]}>
                <Text style={[styles.dateText, theme && darkTheme.textPrimary, localStyles.title]}>
                    Sign In
                </Text>
                <Text style={[localStyles.subtitle, theme && darkTheme.textSecondary]}>
                    Access your account to report and track violations
                </Text>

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

                <TouchableOpacity style={styles.detailSaveBtn} onPress={onSubmit} activeOpacity={0.8}>
                    <Text style={styles.detailSaveBtnText}>Sign In</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={localStyles.switchBtn}
                    onPress={() => navigation.navigate('SignUp')}
                    activeOpacity={0.7}
                >
                    <Text style={[localStyles.switchText, theme && darkTheme.textSecondary]}>
                        Don't have an account? <Text style={localStyles.highlightText}>Sign Up</Text>
                    </Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const localStyles = StyleSheet.create({
    container: {
        flexGrow: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
        backgroundColor: '#d4cbff',
    },
    card: {
        width: '100%',
        maxWidth: 400,
    },
    title: {
        textAlign: 'center',
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 6,
    },
    subtitle: {
        textAlign: 'center',
        fontSize: 13,
        color: '#6B7280',
        marginBottom: 20,
    },
    switchBtn: {
        marginTop: 16,
        alignItems: 'center',
    },
    switchText: {
        fontSize: 13,
        color: '#4B5563',
    },
    highlightText: {
        color: '#6366F1',
        fontWeight: 'bold',
    },
});
