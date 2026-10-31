import React, { useState, useEffect } from 'react';
import {
    Text,
    TouchableOpacity,
    View,
    Alert,
    ScrollView,
    StyleSheet,
    ActivityIndicator,
    useWindowDimensions
} from 'react-native';
import { Image } from 'expo-image';
import { useApp } from '../../context/AppContext';
import { fetchAllViolationsApi } from '../../services/apiService';
import { markViolationAsSynced } from '../../db/database';
import {
    CalendarIcon,
    MapPinIcon,
    CheckCircleIcon,
    ClockIcon,
    ArrowLeftIcon,
    TrashIcon,
    PhotoPlaceholderIcon,
    ListIcon
} from '../icons/AppIcons';

export default function TaskDetailScreen({ violation, task, onClose, onRefresh }) {
    const item = violation || task || {};
    const { theme, removeViolation, currentUser } = useApp();
    const { width: screenWidth } = useWindowDimensions();
    const [imageError, setImageError] = useState(false);
    const [imageLoading, setImageLoading] = useState(true);
    const [serverUrl, setServerUrl] = useState(null);
    const [authorId, setAuthorId] = useState(item?.userId !== undefined && item?.userId !== null ? item.userId : null);

    const contentWidth = Math.min(screenWidth - 24, 480);

    useEffect(() => {
        let isMounted = true;
        if (item?.id) {
            fetchAllViolationsApi().then((res) => {
                if (isMounted && res.success && Array.isArray(res.violations)) {
                    const found = res.violations.find((v) =>
                        v.id === item.id ||
                        (v.description === item.description && v.date === item.date)
                    );
                    if (found) {
                        if (found.url && (!item.url || String(item.url).trim().length === 0)) {
                            setServerUrl(found.url);
                            markViolationAsSynced(item.id, found.url);
                        }
                        if (found.userId !== undefined && found.userId !== null) {
                            setAuthorId(found.userId);
                        }
                    }
                }
            });
        }
        return () => {
            isMounted = false;
        };
    }, [item?.id, item?.url, item?.description, item?.date]);

    const resolveImageUri = () => {
        const rawUrl = serverUrl || item?.url;
        if (rawUrl && typeof rawUrl === 'string' && rawUrl.trim().length > 0) {
            let clean = rawUrl.trim();
            if (clean.startsWith('http://')) {
                clean = clean.replace('http://', 'https://');
            }
            if (clean.includes('cloudinary.com') && clean.includes('/upload/') && !clean.includes('/w_')) {
                clean = clean.replace('/upload/', '/upload/w_800,c_limit,q_auto,f_auto/');
            }
            return clean;
        }

        const localImg = item?.image || item?.photo;
        if (localImg && typeof localImg === 'string' && localImg.trim().length > 0) {
            const trimmed = localImg.trim();
            if (trimmed.startsWith('file:') || trimmed.startsWith('content:') || trimmed.startsWith('http:') || trimmed.startsWith('https:')) {
                return trimmed;
            }
            if (trimmed.startsWith('data:image')) {
                return trimmed;
            }
            if (trimmed.length > 50) {
                return `data:image/jpeg;base64,${trimmed}`;
            }
        }

        return null;
    };

    const imageUri = resolveImageUri();

    let coordsText = 'Not specified';
    try {
        if (item?.geolocation) {
            const parsed = typeof item.geolocation === 'string' ? JSON.parse(item.geolocation) : item.geolocation;
            if (parsed && typeof parsed.lat === 'number' && typeof parsed.lng === 'number') {
                coordsText = `${parsed.lat.toFixed(6)}, ${parsed.lng.toFixed(6)}`;
            }
        }
    } catch (e) { }

    const isSyncedRecord = Boolean(item.isSynced || serverUrl || (item.url && String(item.url).length > 0));

    const effectiveUserId = authorId !== null ? authorId : (item?.userId !== undefined && item?.userId !== null ? item.userId : null);

    const isOwner = Boolean(
        currentUser &&
        currentUser.id !== undefined &&
        currentUser.id !== null &&
        effectiveUserId !== null &&
        effectiveUserId !== undefined &&
        Number(currentUser.id) === Number(effectiveUserId)
    );

    const handleDelete = () => {
        if (!isOwner) {
            Alert.alert('Permission Denied', 'You can only delete violations that you reported.');
            return;
        }

        Alert.alert(
            'Delete Violation',
            'Are you sure you want to permanently delete this violation?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        if (item?.id) {
                            try {
                                await removeViolation(item.id, currentUser?.id);
                                if (onRefresh) await onRefresh();
                                onClose();
                            } catch (error) {
                                Alert.alert('Delete Failed', String(error.message || error));
                            }
                        }
                    }
                }
            ]
        );
    };

    const c = theme ? colors.dark : colors.light;
    const accent = theme ? '#818CF8' : '#6366F1';

    const infoRows = [
        { key: 'date', label: 'Date', value: `${item.date || 'Unknown'}${item.time ? `  ·  ${item.time}` : ''}`, Icon: CalendarIcon },
        { key: 'loc', label: 'Location', value: coordsText, Icon: MapPinIcon },
        {
            key: 'by',
            label: 'Reported by',
            value: effectiveUserId ? `Citizen #${effectiveUserId}${isOwner ? ' (You)' : ''}` : 'Anonymous',
            Icon: ListIcon
        }
    ];

    return (
        <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
        >
            <View style={{ width: contentWidth }}>
                <View style={styles.topBar}>
                    <TouchableOpacity
                        style={[styles.backBtn, { backgroundColor: c.surface, borderColor: c.border }]}
                        onPress={onClose}
                        activeOpacity={0.7}
                    >
                        <ArrowLeftIcon size={16} color={c.text} />
                        <Text style={[styles.backBtnText, { color: c.text }]}>Back</Text>
                    </TouchableOpacity>

                    <Text style={[styles.title, { color: c.text }]} numberOfLines={1}>
                        Violation Details
                    </Text>

                    <View style={[styles.idBadge, { backgroundColor: c.badgeBg }]}>
                        <Text style={[styles.idBadgeText, { color: c.badgeText }]}>#{item.id || 0}</Text>
                    </View>
                </View>

                <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border }]}>
                    {imageUri && !imageError ? (
                        <View style={[styles.imageWrap, { backgroundColor: c.surface }]}>
                            <Image
                                source={{ uri: imageUri }}
                                style={styles.image}
                                contentFit="cover"
                                transition={200}
                                cachePolicy="memory-disk"
                                onLoadStart={() => setImageLoading(true)}
                                onLoad={() => setImageLoading(false)}
                                onError={() => {
                                    setImageLoading(false);
                                    setImageError(true);
                                }}
                            />
                            {imageLoading && (
                                <View style={styles.imageLoader}>
                                    <ActivityIndicator size="large" color="#6366F1" />
                                </View>
                            )}
                        </View>
                    ) : (
                        <View style={[styles.placeholder, { backgroundColor: c.surface, borderColor: c.border }]}>
                            <PhotoPlaceholderIcon size={40} color={c.muted} />
                            <Text style={[styles.placeholderText, { color: c.muted }]}>No photo available</Text>
                        </View>
                    )}

                    <View style={styles.body}>
                        <View
                            style={[
                                styles.statusPill,
                                { backgroundColor: isSyncedRecord ? c.successBg : c.warnBg }
                            ]}
                        >
                            {isSyncedRecord ? (
                                <CheckCircleIcon size={15} color={c.success} />
                            ) : (
                                <ClockIcon size={15} color={c.warn} />
                            )}
                            <Text style={[styles.statusText, { color: isSyncedRecord ? c.success : c.warn }]}>
                                {isSyncedRecord ? 'Synced with cloud' : 'Pending sync'}
                            </Text>
                        </View>

                        <Text style={[styles.sectionLabel, { color: c.muted }]}>DESCRIPTION</Text>
                        <Text style={[styles.description, { color: c.text }]}>
                            {item.description || 'No description provided.'}
                        </Text>

                        <View style={[styles.infoGroup, { backgroundColor: c.surface, borderColor: c.border }]}>
                            {infoRows.map(({ key, label, value, Icon }, index) => (
                                <View
                                    key={key}
                                    style={[
                                        styles.infoRow,
                                        index > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.border }
                                    ]}
                                >
                                    <View style={[styles.infoIcon, { backgroundColor: c.badgeBg }]}>
                                        <Icon size={16} color={accent} />
                                    </View>
                                    <View style={styles.infoText}>
                                        <Text style={[styles.infoLabel, { color: c.muted }]}>{label}</Text>
                                        <Text style={[styles.infoValue, { color: c.text }]} numberOfLines={1}>
                                            {value}
                                        </Text>
                                    </View>
                                </View>
                            ))}
                        </View>

                        {isOwner ? (
                            <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete} activeOpacity={0.85}>
                                <TrashIcon size={18} color="#FFFFFF" />
                                <Text style={styles.deleteBtnText}>Delete Violation</Text>
                            </TouchableOpacity>
                        ) : (
                            <View style={[styles.viewOnlyBtn, { backgroundColor: c.surface, borderColor: c.border }]}>
                                <Text style={[styles.viewOnlyText, { color: c.muted }]}>View Only</Text>
                            </View>
                        )}
                    </View>
                </View>
            </View>
        </ScrollView>
    );
}

const colors = {
    light: {
        card: '#FFFFFF',
        surface: '#F1F5F9',
        border: '#E2E8F0',
        text: '#0F172A',
        muted: '#64748B',
        badgeBg: '#EEF2FF',
        badgeText: '#4F46E5',
        success: '#047857',
        successBg: '#D1FAE5',
        warn: '#B45309',
        warnBg: '#FEF3C7'
    },
    dark: {
        card: '#1E293B',
        surface: '#0F172A',
        border: '#334155',
        text: '#F8FAFC',
        muted: '#94A3B8',
        badgeBg: '#312E81',
        badgeText: '#C7D2FE',
        success: '#34D399',
        successBg: 'rgba(16, 185, 129, 0.16)',
        warn: '#FBBF24',
        warnBg: 'rgba(245, 158, 11, 0.16)'
    }
};

const styles = StyleSheet.create({
    scroll: {
        width: '100%',
        alignSelf: 'stretch'
    },
    scrollContent: {
        alignItems: 'center',
        paddingTop: 12,
        paddingBottom: 110
    },
    topBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 12
    },
    backBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        height: 36,
        paddingHorizontal: 12,
        borderRadius: 10,
        borderWidth: 1
    },
    backBtnText: {
        fontSize: 14,
        fontWeight: '600'
    },
    title: {
        flex: 1,
        textAlign: 'center',
        fontSize: 16,
        fontWeight: '700',
        marginHorizontal: 8
    },
    idBadge: {
        minWidth: 52,
        height: 36,
        paddingHorizontal: 10,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center'
    },
    idBadgeText: {
        fontSize: 13,
        fontWeight: '700'
    },
    card: {
        width: '100%',
        borderRadius: 20,
        borderWidth: 1,
        overflow: 'hidden'
    },
    imageWrap: {
        width: '100%',
        height: 240
    },
    image: {
        width: '100%',
        height: '100%'
    },
    imageLoader: {
        ...StyleSheet.absoluteFillObject,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.25)'
    },
    placeholder: {
        width: '100%',
        height: 170,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        borderBottomWidth: 1
    },
    placeholderText: {
        fontSize: 13,
        fontWeight: '600'
    },
    body: {
        padding: 16
    },
    statusPill: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        gap: 6,
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 999,
        marginBottom: 16
    },
    statusText: {
        fontSize: 12,
        fontWeight: '700'
    },
    sectionLabel: {
        fontSize: 11,
        fontWeight: '700',
        letterSpacing: 0.8,
        marginBottom: 6
    },
    description: {
        fontSize: 17,
        fontWeight: '600',
        lineHeight: 24,
        marginBottom: 18
    },
    infoGroup: {
        borderRadius: 14,
        borderWidth: 1,
        marginBottom: 18
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 12,
        gap: 12
    },
    infoIcon: {
        width: 34,
        height: 34,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center'
    },
    infoText: {
        flex: 1
    },
    infoLabel: {
        fontSize: 11,
        fontWeight: '600',
        marginBottom: 2
    },
    infoValue: {
        fontSize: 14,
        fontWeight: '600'
    },
    deleteBtn: {
        width: '100%',
        height: 48,
        borderRadius: 12,
        backgroundColor: '#DC2626',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8
    },
    deleteBtnText: {
        color: '#FFFFFF',
        fontSize: 15,
        fontWeight: '700'
    },
    viewOnlyBtn: {
        width: '100%',
        height: 48,
        borderRadius: 12,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center'
    },
    viewOnlyText: {
        fontSize: 15,
        fontWeight: '700'
    }
});