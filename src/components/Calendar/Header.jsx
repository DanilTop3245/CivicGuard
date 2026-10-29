import { Text, TouchableOpacity, View } from "react-native";
import { styles, darkTheme } from "../../assets/styles";
import Arrow from "../Arrow/arrow";
import {months} from '../../constants/constant'

export default function Header({ currentDate, arrowPrev, arrowNext, backCurrentMonth, theme }) {


    return (
        <View>
            <View style={styles.headerCont}>
                <TouchableOpacity onPress={arrowPrev} style={[styles.arrow, theme && darkTheme.surfaceSecondary]}>
                    <Arrow direction="left" color={theme ? "#F8FAFC" : "black"} />
                </TouchableOpacity>

                <Text style={[styles.dateText, theme && darkTheme.textPrimary]}>
                    {months[currentDate.getMonth()]} - {currentDate.getFullYear()}
                </Text>

                <TouchableOpacity onPress={arrowNext} style={[styles.arrow, theme && darkTheme.surfaceSecondary]}>
                    <Arrow direction="right" color={theme ? "#F8FAFC" : "black"} />
                </TouchableOpacity>
            </View>

            <TouchableOpacity onPress={backCurrentMonth} style={styles.todayButton}>
                <Text style={styles.todayButtonText}>Today</Text>
            </TouchableOpacity>
        </View>
    );
}