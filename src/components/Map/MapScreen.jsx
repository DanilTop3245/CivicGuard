import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { darkTheme } from '../../assets/styles';
import { useApp } from '../../context/AppContext';
import { fetchViolationLocationsApi, fetchViolationsByLocationApi } from '../../services/apiService';
import { MapPinIcon } from '../icons/AppIcons';

export default function MapScreen() {
    const { violations, theme } = useApp();
    const [mapItems, setMapItems] = useState(violations);
    const [nearby, setNearby] = useState(null);
    const [nearbyLoading, setNearbyLoading] = useState(false);

    useEffect(() => {
        setMapItems(violations);

        let isMounted = true;
        fetchViolationLocationsApi().then((res) => {
            if (isMounted && res.success && Array.isArray(res.locations)) {
                setMapItems(res.locations);
            }
        });

        return () => {
            isMounted = false;
        };
    }, [violations]);

    const initialRegion = {
        latitude: 49.0275,
        longitude: 31.4827,
        latitudeDelta: 7.0,
        longitudeDelta: 7.0,
    };

    const handleMarkerPress = async (coords, fallbackItem) => {
        setNearbyLoading(true);
        setNearby([fallbackItem]);
        const res = await fetchViolationsByLocationApi(coords.lat, coords.lng);
        if (res.success && Array.isArray(res.violations) && res.violations.length > 0) {
            setNearby(res.violations);
        }
        setNearbyLoading(false);
    };

    const panelColors = theme
        ? { bg: '#1E293B', border: '#334155', text: '#F8FAFC', muted: '#94A3B8', row: '#0F172A' }
        : { bg: '#FFFFFF', border: '#E2E8F0', text: '#0F172A', muted: '#64748B', row: '#F1F5F9' };

    return (
        <View style={[localStyles.container, theme && darkTheme.mainContainer]}>
            <MapView
                style={localStyles.map}
                initialRegion={initialRegion}
                onPress={() => setNearby(null)}
            >
                {mapItems.map((item) => {
                    try {
                        const coords = JSON.parse(item.geolocation);
                        if (!coords || typeof coords.lat !== 'number' || typeof coords.lng !== 'number') {
                            return null;
                        }

                        return (
                            <Marker
                                key={item.id}
                                coordinate={{
                                    latitude: coords.lat,
                                    longitude: coords.lng,
                                }}
                                title={item.description}
                                description={`Date: ${item.date}`}
                                onPress={() => handleMarkerPress(coords, item)}
                            />
                        );
                    } catch (e) {
                        return null;
                    }
                })}
            </MapView>

            {nearby && (
                <View style={[localStyles.panel, { backgroundColor: panelColors.bg, borderColor: panelColors.border }]}>
                    <View style={localStyles.panelHeader}>
                        <View style={localStyles.panelTitleRow}>
                            <MapPinIcon size={18} color="#6366F1" />
                            <Text style={[localStyles.panelTitle, { color: panelColors.text }]}>
                                Violations nearby ({nearby.length})
                            </Text>
                            {nearbyLoading && <ActivityIndicator size="small" color="#6366F1" />}
                        </View>
                        <TouchableOpacity onPress={() => setNearby(null)} activeOpacity={0.7}>
                            <Text style={[localStyles.closeText, { color: panelColors.muted }]}>Close</Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={localStyles.panelList} showsVerticalScrollIndicator={false}>
                        {nearby.map((entry) => (
                            <View key={entry.id} style={[localStyles.panelRow, { backgroundColor: panelColors.row }]}>
                                <Text style={[localStyles.rowTitle, { color: panelColors.text }]} numberOfLines={1}>
                                    {entry.description}
                                </Text>
                                <Text style={[localStyles.rowMeta, { color: panelColors.muted }]}>
                                    {entry.date}{entry.time ? `  ·  ${entry.time}` : ''}
                                </Text>
                            </View>
                        ))}
                    </ScrollView>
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
        alignItems: 'center',
        justifyContent: 'center',
    },
    map: {
        width: '100%',
        height: '100%',
    },
    panel: {
        position: 'absolute',
        left: 12,
        right: 12,
        bottom: 12,
        maxHeight: 240,
        borderRadius: 16,
        borderWidth: 1,
        padding: 14,
    },
    panelHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 10,
    },
    panelTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        flex: 1,
    },
    panelTitle: {
        fontSize: 15,
        fontWeight: '700',
    },
    closeText: {
        fontSize: 13,
        fontWeight: '600',
    },
    panelList: {
        flexGrow: 0,
    },
    panelRow: {
        borderRadius: 10,
        paddingVertical: 10,
        paddingHorizontal: 12,
        marginBottom: 8,
    },
    rowTitle: {
        fontSize: 14,
        fontWeight: '600',
    },
    rowMeta: {
        fontSize: 12,
        marginTop: 2,
    },
});