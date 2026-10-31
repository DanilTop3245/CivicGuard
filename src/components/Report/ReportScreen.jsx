import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, TextInput, Alert, Image, ActivityIndicator } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';
import { File, Paths } from 'expo-file-system';
import { styles, darkTheme } from '../../assets/styles';
import { insertViolation } from '../../db/database';
import { syncOfflineViolations } from '../../utils/syncService';
import { useApp } from '../../context/AppContext';

export default function ReportScreen({ navigation }) {
    const { currentUser, theme, refreshViolations } = useApp();
    const [facing, setFacing] = useState('back');
    const [permission, requestPermission] = useCameraPermissions();
    const [capturedImage, setCapturedImage] = useState(null);
    const [description, setDescription] = useState('');
    const [location, setLocation] = useState(null);
    const [isSaving, setIsSaving] = useState(false);
    const cameraRef = useRef(null);

    useEffect(() => {
        if (!currentUser) return;
        (async () => {
            try {
                const { status } = await Location.requestForegroundPermissionsAsync();
                if (status === 'granted') {
                    const loc = await Location.getCurrentPositionAsync({
                        accuracy: Location.Accuracy.Balanced,
                    });
                    setLocation(loc.coords);
                }
            } catch (error) {
                console.warn('Geolocation error:', error);
            }
        })();
    }, [currentUser]);

    if (!currentUser) {
        return (
            <View style={[localStyles.container, theme && darkTheme.mainContainer]}>
                <View style={localStyles.centered}>
                    <Text style={[styles.taskEmptyMessage, { color: '#EF4444', marginBottom: 16 }]}>
                        Please sign in to report violations!
                    </Text>
                    {navigation && (
                        <TouchableOpacity
                            style={[styles.detailSaveBtn, { width: 160 }]}
                            onPress={() => navigation.navigate('SignIn')}
                        >
                            <Text style={styles.detailSaveBtnText}>Sign In</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </View>
        );
    }

    if (!permission) {
        return <View style={localStyles.centered} />;
    }

    if (!permission.granted) {
        return (
            <View style={[styles.mainContainer, theme && darkTheme.mainContainer, localStyles.centered, { padding: 20 }]}>
                <Text style={[styles.userNameText, theme && darkTheme.textPrimary, { textAlign: 'center', marginBottom: 15 }]}>
                    Camera access is required to report violations.
                </Text>
                <TouchableOpacity style={styles.detailSaveBtn} onPress={requestPermission}>
                    <Text style={styles.detailSaveBtnText}>Grant Permission</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const takePicture = async () => {
        if (cameraRef.current) {
            try {
                const photo = await cameraRef.current.takePictureAsync({
                    quality: 0.4,
                });
                setCapturedImage(photo.uri);
            } catch (error) {
                console.error('Picture taking error:', error);
            }
        }
    };

    const handleSaveViolation = async () => {
        if (!currentUser) {
            Alert.alert('Sign In Required', 'Only registered users can report violations.');
            return;
        }

        if (!description || !description.trim()) {
            Alert.alert('Required Field', 'Please enter a violation description.');
            return;
        }

        try {
            setIsSaving(true);
            const now = new Date();
            const pad = (value) => String(value).padStart(2, '0');
            const currentDate = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
            const currentTime = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
            const geoString = location
                ? JSON.stringify({ lat: location.latitude, lng: location.longitude })
                : JSON.stringify({ lat: 0, lng: 0 });

            let permanentUri = capturedImage;
            if (capturedImage) {
                try {
                    const destination = new File(Paths.document, `violation_${Date.now()}.jpg`);
                    await new File(capturedImage).copy(destination);
                    permanentUri = destination.uri;
                } catch (e) {
                    permanentUri = capturedImage;
                }
            }

            await insertViolation(
                description.trim(),
                permanentUri || '',
                null,
                currentDate,
                currentUser?.id || null,
                geoString,
                0,
                currentTime
            );

            await refreshViolations();

            setDescription('');
            setCapturedImage(null);
            setIsSaving(false);

            Alert.alert('Success', 'Violation reported and saved locally!');

            syncOfflineViolations().then(() => {
                refreshViolations();
            }).catch(() => {});

        } catch (error) {
            setIsSaving(false);
            Alert.alert('Save Error', String(error.message || error));
        }
    };

    return (
        <View style={[localStyles.container, theme && darkTheme.mainContainer]}>
            {!currentUser ? (
                <View style={localStyles.centered}>
                    <Text style={[styles.taskEmptyMessage, { color: '#EF4444', marginBottom: 16 }]}>
                        Please sign in to report violations!
                    </Text>
                    {navigation && (
                        <TouchableOpacity
                            style={[styles.detailSaveBtn, { width: 160 }]}
                            onPress={() => navigation.navigate('SignIn')}
                        >
                            <Text style={styles.detailSaveBtnText}>Sign In</Text>
                        </TouchableOpacity>
                    )}
                </View>
            ) : capturedImage ? (
                <View style={[localStyles.previewContainer, theme && darkTheme.mainContainer]}>
                    <Image source={{ uri: capturedImage }} style={localStyles.previewImage} />
                    <TextInput
                        style={[styles.detailInput, theme && darkTheme.input, { width: '90%', marginBottom: 15 }]}
                        placeholder="Violation description..."
                        placeholderTextColor={theme ? '#94A3B8' : '#9CA3AF'}
                        value={description}
                        onChangeText={setDescription}
                    />
                    <TouchableOpacity
                        style={[styles.detailSaveBtn, { width: '90%', marginBottom: 10 }]}
                        onPress={handleSaveViolation}
                        disabled={isSaving}
                    >
                        {isSaving ? (
                            <ActivityIndicator color="#FFFFFF" />
                        ) : (
                            <Text style={styles.detailSaveBtnText}>Save Violation</Text>
                        )}
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => {
                            setCapturedImage(null);
                            setImageBase64(null);
                        }}
                        disabled={isSaving}
                    >
                        <Text style={{ color: '#EF4444', fontWeight: 'bold', fontSize: 16 }}>Retake Photo</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <View style={localStyles.cameraContainer}>
                    <CameraView style={localStyles.camera} facing={facing} ref={cameraRef} />
                    <View style={localStyles.buttonOverlay}>
                        <TouchableOpacity
                            style={localStyles.captureButton}
                            onPress={takePicture}
                        />
                    </View>
                </View>
            )}
        </View>
    );
}

const localStyles = StyleSheet.create({
    container: {
        flex: 1,
        width: '100%',
        height: '100%',
    },
    cameraContainer: {
        flex: 1,
        width: '100%',
        height: '100%',
    },
    camera: {
        flex: 1,
        width: '100%',
        height: '100%',
    },
    buttonOverlay: {
        position: 'absolute',
        bottom: 60,
        left: 0,
        right: 0,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    captureButton: {
        width: 75,
        height: 75,
        borderRadius: 37.5,
        backgroundColor: 'white',
        borderWidth: 4,
        borderColor: '#A390F1',
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    previewContainer: {
        flex: 1,
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
    },
    previewImage: {
        width: '100%',
        height: '50%',
        borderRadius: 15,
        marginBottom: 20,
    },
});