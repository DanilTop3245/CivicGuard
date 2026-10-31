import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import Calendar from './Calendar';
import DayTaskScreen from './DayTaskScreen';
import { useApp } from '../../context/AppContext';
import { darkTheme } from '../../assets/styles';
import { fetchViolationDatesApi } from '../../services/apiService';

export default function CalendarScreen() {
    const { violations, selectedDate, setSelectedDate, theme } = useApp();
    const [apiDates, setApiDates] = useState([]);

    useEffect(() => {
        let isMounted = true;
        fetchViolationDatesApi().then((res) => {
            if (isMounted && res.success && Array.isArray(res.dates)) {
                setApiDates(res.dates);
            }
        });
        return () => {
            isMounted = false;
        };
    }, [violations]);

    return (
        <View style={[localStyles.container, theme && darkTheme.mainContainer]}>
            {selectedDate ? (
                <DayTaskScreen
                    date={selectedDate}
                    onBack={() => setSelectedDate(null)}
                />
            ) : (
                <Calendar
                    theme={theme}
                    onSelectedDay={(date) => setSelectedDate(date)}
                    tasks={violations}
                    apiDates={apiDates}
                />
            )}
        </View>
    );
}

const localStyles = StyleSheet.create({
    container: {
        flex: 1,
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
});
