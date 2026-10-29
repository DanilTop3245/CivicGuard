import {Text, TextInput, TouchableOpacity, View} from "react-native";
import { styles, darkTheme } from '../../assets/styles';
import {useState} from "react";
import {updateTask, deleteTask} from "../../db/database";

export default function TaskDetailScreen({task, onClose, onRefresh, theme}) {
    const [title, setTitle] = useState(task.title || '')
    const [description, setDescription] = useState(task.description || '')

    async function handleSave() {
        if (title.trim()) {
            await updateTask(task.id, title.trim(), description.trim())
            await onRefresh()
            onClose()
        }
    }

    async function handleDelete() {
        if (task?.id) {
            await deleteTask(task.id)
            await onRefresh()
            onClose()
        }
    }

    return (
        <View style={[styles.taskScreenContainer, theme && darkTheme.card]}>
            <View style={styles.taskHeaderRow}>
                <TouchableOpacity style={[styles.taskBackBtn, theme && darkTheme.surfaceSecondary]} onPress={onClose}>
                    <Text style={[styles.taskBackBtnText, theme && darkTheme.textPrimary]}>← Back</Text>
                </TouchableOpacity>
                <Text style={[styles.taskHeaderTitle, theme && darkTheme.textPrimary]}>{task.date}</Text>
                <View style={{ width: 50 }} />
            </View>

            <TextInput
                style={[styles.detailInput, theme && darkTheme.input]}
                onChangeText={setTitle}
                placeholder="Title"
                placeholderTextColor={theme ? "#94A3B8" : "#9CA3AF"}
                value={title}
            />

            <TextInput
                style={[styles.detailInput, styles.detailTextArea, theme && darkTheme.input]}
                multiline={true}
                numberOfLines={4}
                onChangeText={setDescription}
                placeholder="Description"
                placeholderTextColor={theme ? "#94A3B8" : "#9CA3AF"}
                value={description}
            />
            <TouchableOpacity style={styles.taskSubmitBtn} onPress={handleSave}>
                <Text style={styles.taskSubmitBtnText}>Save</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.taskSubmitBtn, styles.taskDeleteBtn]} onPress={handleDelete}>
                <Text style={styles.taskSubmitBtnText}>Delete</Text>
            </TouchableOpacity>
        </View>
    );
}