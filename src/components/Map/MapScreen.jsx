import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { styles, darkTheme } from '../../assets/styles';
import { fetchAllViolations } from '../../db/database';

export default function MapScreen({ theme }) {
    const [violations, setViolations] = useState([]);

    // Download violation from SQLite
    useEffect(() => {
        async function loadViolations() {
            const data = await fetchAllViolations();
            setViolations(data);
        }
        loadViolations();
    }, []);

    // Start geo
    const initialRegion = {
        latitude: 49.0275,
        longitude: 31.4827,
        latitudeDelta: 7.0,
        longitudeDelta: 7.0,
    };

    return (
        <View style={[localStyles.container, theme && darkTheme.mainContainer]}>
            <MapView
                style={localStyles.map}
                initialRegion={initialRegion}
            >
                {violations.map((item) => {
                    try {
                        // Parse geo in JSON format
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
                                description={`Дата: ${item.date}`}
                            />
                        );
                    } catch (e) {
                        return null;
                    }
                })}
            </MapView>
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
});