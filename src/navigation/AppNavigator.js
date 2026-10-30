import React from 'react';
import { View, Text } from 'react-native';
import { styles, darkTheme } from '../assets/styles';
import Calendar from '../components/Calendar/Calendar';
import DayTaskScreen from '../components/Calendar/DayTaskScreen';
import ReportScreen from "../components/Report/ReportScreen";
import MapScreen from "../components/Map/MapScreen"

// function MapScreen({ theme }) {
//     return (
//         <View style={[styles.mainContainer, theme && darkTheme.mainContainer, { flex: 1 }]}>
//             <Text style={[styles.userNameText, theme && darkTheme.textPrimary]}>Map with violation markers</Text>
//         </View>
//     );
// }

// function ReportScreen({ theme, currentUser }) {
//     return (
//         <View style={[styles.mainContainer, theme && darkTheme.mainContainer, { flex: 1 }]}>
//             {currentUser ? (
//                 <Text style={[styles.userNameText, theme && darkTheme.textPrimary]}>Camera & Report Form</Text>
//             ) : (
//                 <Text style={[styles.taskEmptyMessage, { color: '#EF4444' }]}>Please Sign In to report violations!</Text>
//             )}
//         </View>
//     );
// }

export default function AppNavigator({
                                         activeTab,
                                         theme,
                                         tasks,
                                         selectedDate,
                                         setSelectedDate,
                                         currentUser,
                                         refreshTasks
                                     }) {
    if (activeTab === 'map') {
        return <MapScreen theme={theme} />;
    }

    if (activeTab === 'report') {
        return <ReportScreen theme={theme} currentUser={currentUser} />;
    }

    return (
        <View style={{ flex: 1, width: '100%', alignItems: 'center', justifyContent: 'center' }}>
            {selectedDate ? (
                <DayTaskScreen
                    theme={theme}
                    date={selectedDate}
                    tasks={tasks}
                    userId={currentUser?.id}
                    onBack={() => setSelectedDate(null)}
                    onRefresh={() => refreshTasks()}
                />
            ) : (
                <Calendar
                    theme={theme}
                    onSelectedDay={(date) => setSelectedDate(date)}
                    tasks={tasks}
                />
            )}
        </View>
    );
}