import { FlatList, Text, TextInput, TouchableOpacity, View } from "react-native"
import { styles, darkTheme } from '../../assets/styles'
import { useState } from "react"
import { insertTask } from "../../db/database"
import TaskDetailScreen from "./TaskDetailScreen"

export default function DayTaskScreen({ date, onBack, tasks, onRefresh, userId, theme }) {
    const [activeTask, setActiveTask] = useState(null)
    const [newTitle, setNewTitle] = useState('')

    const currentDayTasks = tasks.filter(t => t.date === date)

    async function addTask() {
        if (newTitle.trim()) {
            await insertTask(newTitle.trim(), '', date, userId || null)
            setNewTitle('')
            await onRefresh(userId)
        }
    }

    if (activeTask) {
        return (
            <TaskDetailScreen
                theme={theme}
                task={activeTask}
                onClose={() => setActiveTask(null)}
                onRefresh={onRefresh}
            />
        )
    }

    return (
        <View style={[styles.detailContainer, theme && darkTheme.card]}>
            <View style={styles.detailHeader}>
                <TouchableOpacity style={[styles.detailBackBtn, theme && darkTheme.surfaceSecondary]} onPress={onBack}>
                    <Text style={[styles.detailBackBtnText, theme && darkTheme.textPrimary]}>← Back</Text>
                </TouchableOpacity>
                <Text style={[styles.detailDateText, theme && darkTheme.textPrimary]}>{date}</Text>
                <View style={{ width: 60 }} />
            </View>

            <View style={styles.taskInputRow}>
                <TextInput
                    style={[styles.taskInputField, theme && darkTheme.input]}
                    placeholder="New task..."
                    placeholderTextColor={theme ? "#94A3B8" : "#9CA3AF"}
                    value={newTitle}
                    onChangeText={setNewTitle}
                />
                <TouchableOpacity style={styles.taskSubmitBtn} onPress={addTask}>
                    <Text style={styles.taskSubmitBtnText}>Add</Text>
                </TouchableOpacity>
            </View>

            {currentDayTasks.length === 0 ? (
                <Text style={[styles.taskEmptyMessage, theme && darkTheme.textSecondary]}>No tasks on this day</Text>
            ) : (
                <FlatList
                    data={currentDayTasks}
                    keyExtractor={(item) => String(item.id)}
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            style={[styles.taskRowItem, theme && darkTheme.taskItem]}
                            onPress={() => setActiveTask(item)}
                        >
                            <Text
                                style={[styles.taskRowText, theme && darkTheme.textPrimary]}
                                numberOfLines={1}
                                ellipsizeMode="tail"
                            >
                                {item.title}
                            </Text>
                        </TouchableOpacity>
                    )}
                />
            )}
        </View>
    )
}