import { Text, View } from "react-native";
import Header from "./Header";
import Day from "./Day";
import { useState } from "react";
import { styles, darkTheme } from '../../assets/styles';
import { days } from '../../constants/constant';

export default function Calendar({ onSelectedDay, tasks, apiDates = [], theme }) {
    const [currentDate, setCurrentDate] = useState(new Date());
    const realToday = new Date();

    const currentMonthIndex = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();
    const quantityDaysInMonth = new Date(currentYear, currentMonthIndex + 1, 0).getDate();
    const firstDayInCurrentMonth = new Date(currentYear, currentMonthIndex, 1).getDay();
    const prevMonthDays = new Date(currentYear, currentMonthIndex, 0).getDate();
    let calendarDays = [];
    let firstDayIndex;

    if (firstDayInCurrentMonth === 0) {
        firstDayIndex = 6;
    } else {
        firstDayIndex = firstDayInCurrentMonth - 1;
    }

    for (let i = 0; i < firstDayIndex; i++) {
        calendarDays.push({
            dayNumber: (prevMonthDays - firstDayIndex) + i + 1,
            isCurrentMonth: false
        });
    }

    for (let i = 1; i <= quantityDaysInMonth; i++) {
        calendarDays.push({
            dayNumber: i,
            isCurrentMonth: true
        });
    }

    const remainingDays = 42 - calendarDays.length;
    for (let i = 1; i <= remainingDays; i++) {
        calendarDays.push({
            dayNumber: i,
            isCurrentMonth: false
        });
    }

    function handlePrevMonth() {
        setCurrentDate(new Date(currentYear, currentMonthIndex - 1, 1));
    }

    function handleNextMonth() {
        setCurrentDate(new Date(currentYear, currentMonthIndex + 1, 1));
    }

    function handleBackToCurrentMonth() {
        setCurrentDate(new Date());
    }

    function hasTasks(dayItem) {
        const dateString = `${currentYear}-${String(currentMonthIndex + 1).padStart(2, '0')}-${String(dayItem.dayNumber).padStart(2, '0')}`;
        if (dayItem.isCurrentMonth === false) {
            return false;
        } else {
            return tasks?.some(task => task.date === dateString) || apiDates.includes(dateString);
        }
    }

    return (
        <View style={[styles.container, theme && darkTheme.card]}>
            <Header theme={theme} currentDate={currentDate} arrowPrev={handlePrevMonth} arrowNext={handleNextMonth} backCurrentMonth={handleBackToCurrentMonth} />
            <View style={styles.daysContainer}>
                {days.map((dayName, index) => (
                    <Text key={index} style={[styles.dayName, theme && darkTheme.dayName, index === 0 && styles.lableAroundLeft, index === 6 && styles.lableAroundRight]}>{dayName}</Text>
                ))}
                {calendarDays.map((dayItem, index) => (
                    <Day
                        key={index}
                        theme={theme}
                        dayNumber={dayItem.dayNumber}
                        isCurrentMonth={dayItem.isCurrentMonth}
                        currentDate={currentDate}
                        hasTasks={hasTasks(dayItem)}
                        onPress={() => {
                            dayItem.isCurrentMonth && onSelectedDay(`${currentYear}-${String(currentMonthIndex + 1).padStart(2, '0')}-${String(dayItem.dayNumber).padStart(2, '0')}`);
                        }}
                        isToday={
                            realToday.getDate() === dayItem.dayNumber &&
                            realToday.getMonth() === currentMonthIndex &&
                            realToday.getFullYear() === currentYear &&
                            dayItem.isCurrentMonth
                        }
                    />
                ))}
            </View>
        </View>
    );
}