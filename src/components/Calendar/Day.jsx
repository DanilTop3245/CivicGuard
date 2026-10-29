import {Text, TouchableOpacity, View} from "react-native";
import { styles, darkTheme } from '../../assets/styles';

export default function Day({dayNumber, isCurrentMonth, isToday, hasTasks, onPress, theme}) {
    return (
        <TouchableOpacity onPress={onPress} style={isToday ? [ styles.dayCell, theme && darkTheme.dayCell, styles.currentDay, {

        } ] : [styles.dayCell, theme && darkTheme.dayCell]}>
            <Text style={[
                isCurrentMonth ? [styles.curNumber, theme && darkTheme.textPrimary] : [styles.notCurNumbers, theme && darkTheme.textMuted],
                { fontFamily: "monospace", fontWeight: "900" },
                isToday && { color: 'white' }
            ]}>
                {dayNumber}
            </Text>
            {hasTasks && <View style={[styles.dot, theme && darkTheme.dot]} />}
        </TouchableOpacity>
    )
}