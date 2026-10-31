import React, { useState, useEffect } from 'react';
import { FlatList, Text, TouchableOpacity, View } from 'react-native';
import { Image } from 'expo-image';
import { styles, darkTheme } from '../../assets/styles';
import TaskDetailScreen from './TaskDetailScreen';
import { useApp } from '../../context/AppContext';
import { fetchViolationsByDateApi } from '../../services/apiService';
import { syncServerViolationsToLocal } from '../../db/database';
import { ArrowLeftIcon, CameraIcon } from '../icons/AppIcons';

export default function DayTaskScreen({ date, onBack }) {
    const { violations, refreshViolations, theme } = useApp();
    const [activeViolation, setActiveViolation] = useState(null);

    const dayViolations = violations.filter(v => v.date === date);

    useEffect(() => {
        let isMounted = true;
        fetchViolationsByDateApi(date).then(async (res) => {
            if (isMounted && res.success && Array.isArray(res.violations)) {
                await syncServerViolationsToLocal(res.violations);
                if (isMounted) {
                    await refreshViolations();
                }
            }
        });

        return () => {
            isMounted = false;
        };
    }, [date]);

    if (activeViolation) {
        return (
            <TaskDetailScreen
                violation={activeViolation}
                task={activeViolation}
                onClose={() => setActiveViolation(null)}
                onRefresh={refreshViolations}
            />
        );
    }

    const resolveThumbUri = (item) => {
        if (item.url && typeof item.url === 'string') {
            let u = item.url.trim();
            if (u.includes('cloudinary.com') && u.includes('/upload/') && !u.includes('/w_')) {
                u = u.replace('/upload/', '/upload/w_200,c_limit,q_auto,f_auto/');
            }
            return u;
        }
        if (item.image && typeof item.image === 'string' && (item.image.startsWith('file:') || item.image.startsWith('data:') || item.image.startsWith('content:'))) {
            return item.image;
        }
        return null;
    };

    return (
        <View style={[styles.detailContainer, theme && darkTheme.card, { width: '96%', maxWidth: 500, padding: 20 }]}>
            <View style={styles.detailHeader}>
                <TouchableOpacity
                    style={[styles.detailBackBtn, theme && darkTheme.surfaceSecondary, { flexDirection: 'row', alignItems: 'center', gap: 6 }]}
                    onPress={onBack}
                    activeOpacity={0.7}
                >
                    <ArrowLeftIcon size={16} color={theme ? '#F8FAFC' : '#1E293B'} />
                    <Text style={[styles.detailBackBtnText, theme && darkTheme.textPrimary]}>Back</Text>
                </TouchableOpacity>
                <Text style={[styles.detailDateText, theme && darkTheme.textPrimary]}>{date}</Text>
                <View style={{ width: 60 }} />
            </View>

            {dayViolations.length === 0 ? (
                <Text style={[styles.taskEmptyMessage, theme && darkTheme.textSecondary]}>
                    No recorded violations on this date.
                </Text>
            ) : (
                <FlatList
                    data={dayViolations}
                    keyExtractor={(item) => String(item.id)}
                    renderItem={({ item }) => {
                        const thumbUri = resolveThumbUri(item);

                        return (
                            <TouchableOpacity
                                style={[styles.taskRowItem, theme && darkTheme.taskItem, { flexDirection: 'row', alignItems: 'center', gap: 12 }]}
                                onPress={() => setActiveViolation(item)}
                                activeOpacity={0.7}
                            >
                                {thumbUri ? (
                                    <Image
                                        source={{ uri: thumbUri }}
                                        style={{ width: 44, height: 44, borderRadius: 8, backgroundColor: '#E2E8F0' }}
                                        contentFit="cover"
                                        transition={150}
                                        cachePolicy="memory-disk"
                                    />
                                ) : (
                                    <View style={{ width: 44, height: 44, borderRadius: 8, backgroundColor: theme ? '#1E293B' : '#E2E8F0', alignItems: 'center', justifyContent: 'center' }}>
                                        <CameraIcon size={20} color="#94A3B8" />
                                    </View>
                                )}
                                <View style={{ flex: 1 }}>
                                    <Text
                                        style={[styles.taskRowText, theme && darkTheme.textPrimary, { fontWeight: '600' }]}
                                        numberOfLines={1}
                                        ellipsizeMode="tail"
                                    >
                                        {item.description}
                                    </Text>
                                    <Text style={{ fontSize: 11, color: theme ? '#94A3B8' : '#6B7280', marginTop: 2 }}>
                                        ID #{item.id} • {item.isSynced ? 'Synced' : 'Local'}
                                    </Text>
                                </View>
                            </TouchableOpacity>
                        );
                    }}
                />
            )}
        </View>
    );
}