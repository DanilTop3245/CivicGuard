import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, TextInput, Alert, Image, Dimensions } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';
import { styles, darkTheme } from '../../assets/styles';
import { insertViolation } from '../../db/database';

export default function ReportScreen({ theme, currentUser, onViolationAdded }) {
    const [facing, setFacing] = useState('back');
    const [permission, requestPermission] = useCameraPermissions();
    const [capturedImage, setCapturedImage] = useState(null);
    const [description, setDescription] = useState('');
    const [location, setLocation] = useState(null);
    const cameraRef = useRef(null);

    useEffect(() => {
        (async () => {
            try {
                let { status } = await Location.requestForegroundPermissionsAsync();
                if (status === 'granted') {
                    // Добавим таймаут или проверку, включены ли службы
                    let loc = await Location.getCurrentPositionAsync({
                        accuracy: Location.Accuracy.Balanced,
                    });
                    setLocation(loc.coords);
                } else {
                    console.log('Разрешение на геолокацию отклонено');
                }
            } catch (error) {
                console.warn('Не удалось получить геолокацию. Убедитесь, что службы геолокации включены.', error);
            }
        })();
    }, []);

    if (!permission) {
        return <View style={localStyles.centered} />;
    }

    if (!permission.granted) {
        return (
            <View style={[styles.mainContainer, theme && darkTheme.mainContainer, localStyles.centered, { padding: 20 }]}>
                <Text style={[styles.userNameText, theme && darkTheme.textPrimary, { textAlign: 'center', marginBottom: 15 }]}>
                    Для фиксации правонарушений необходим доступ к камере.
                </Text>
                <TouchableOpacity style={styles.detailSaveBtn} onPress={requestPermission}>
                    <Text style={styles.detailSaveBtnText}>Предоставить доступ</Text>
                </TouchableOpacity>
            </View>
        );
    }

    async function takePicture() {
        if (cameraRef.current) {
            try {
                const photo = await cameraRef.current.takePictureAsync({ base64: true });
                setCapturedImage(photo.uri);
            } catch (error) {
                console.error("Ошибка при съемке фото:", error);
            }
        }
    }

    async function handleSaveViolation() {
        if (!description.trim()) {
            Alert.alert('Ошибка', 'Пожалуйста, введите описание правонарушения');
            return;
        }

        const currentDate = new Date().toISOString().split('T')[0];
        const geoString = location
            ? JSON.stringify({ lat: location.latitude, lng: location.longitude })
            : JSON.stringify({ lat: 0, lng: 0 }); // Заглушка, если геолокация недоступна

        await insertViolation(
            description.trim(),
            capturedImage || '',
            null,
            currentDate,
            currentUser?.id || null,
            geoString,
            0
        );

        Alert.alert('Успех', 'Правонарушение успешно записано!');
        setDescription('');
        setCapturedImage(null);
        if (onViolationAdded) onViolationAdded();
    }

    return (
        <View style={[localStyles.container, theme && darkTheme.mainContainer]}>
            {!currentUser ? (
                <View style={localStyles.centered}>
                    <Text style={[styles.taskEmptyMessage, { color: '#EF4444' }]}>Пожалуйста, войдите в аккаунт!</Text>
                </View>
            ) : capturedImage ? (
                <View style={[localStyles.previewContainer, theme && darkTheme.mainContainer]}>
                    <Image source={{ uri: capturedImage }} style={localStyles.previewImage} />
                    <TextInput
                        style={[styles.detailInput, theme && darkTheme.input, { width: '90%', marginBottom: 15 }]}
                        placeholder="Описание правонарушения..."
                        placeholderTextColor={theme ? "#94A3B8" : "#9CA3AF"}
                        value={description}
                        onChangeText={setDescription}
                    />
                    <TouchableOpacity style={[styles.detailSaveBtn, { width: '90%', marginBottom: 10 }]} onPress={handleSaveViolation}>
                        <Text style={styles.detailSaveBtnText}>Сохранить</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => setCapturedImage(null)}>
                        <Text style={{ color: '#EF4444', fontWeight: 'bold', fontSize: 16 }}>Переснять</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                // Главный контейнер для камеры на весь экран
                <View style={localStyles.cameraContainer}>
                    <CameraView style={localStyles.camera} facing={facing} ref={cameraRef}>
                        {/* Кнопка спуска вынесена наружу через absolute-позиционирование, убирая предупреждение WARN */}
                        <View style={localStyles.buttonOverlay}>
                            <TouchableOpacity
                                style={localStyles.captureButton}
                                onPress={takePicture}
                            />
                        </View>
                    </CameraView>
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
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
    },
    camera: {
        flex: 1,
        width: '100%',
        height: '100%',
    },
    buttonOverlay: {
        flex: 1,
        backgroundColor: 'transparent',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'flex-end',
        marginBottom: 40, // Отступ снизу для кнопки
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
        height: '55%',
        borderRadius: 15,
        marginBottom: 20,
    },
});