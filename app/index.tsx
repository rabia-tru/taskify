import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { Alert, Image, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// Components Imports (Correct Relative Paths)
import { useGoals } from "../context/GoalsContext";
import CalendarStrip from "./components/CalendarStrip";
import Header from "./components/Header";
import TaskList from "./components/TaskList";

export default function Index() {
  const insets = useSafeAreaInsets();
  const { tasks, addTask, toggleTaskComplete, deleteTask } = useGoals();
  
  const handleDeleteTask = (id: string, title: string) => {
    Alert.alert(
      'Delete Task',
      `Are you sure you want to delete "${title}"?`,
      [
        {
          text: 'Cancel',
          style: 'cancel'
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteTask(id)
        }
      ]
    );
  };
  
  const getTodayLocal = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  const [selectedDate, setSelectedDate] = useState(getTodayLocal());
  const [modalVisible, setModalVisible] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCategory, setNewTaskCategory] = useState('');
  const [newTaskTime, setNewTaskTime] = useState('');

  const handleAddTask = () => {
    const trimmedTitle = newTaskTitle.trim();
    if (!trimmedTitle || trimmedTitle.length < 3) {
      Alert.alert('Validation Error', 'Please enter a goal title (at least 3 characters long).');
      return;
    }

    const newTask = {
      id: Date.now().toString(),
      title: trimmedTitle,
      category: newTaskCategory.trim() || 'General',
      date: selectedDate,
      time: newTaskTime.trim() || '12:00 PM',
      completed: false,
    };

    addTask(newTask);
    setNewTaskTitle('');
    setNewTaskCategory('');
    setNewTaskTime('');
    setModalVisible(false);
  };


  const todayTasks = tasks.filter(task => task.date === selectedDate);
  const hasTasks = todayTasks.length > 0; 

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar style="light" backgroundColor="#0D0E12" />

      {/* 1. Top Header */}
      <Header />

      {/* 2. Calendar Slider */}
      <CalendarStrip selectedDate={selectedDate} onDateSelect={setSelectedDate} />

      {/* 3. Main Content (Tasks List or Empty State) */}
      <View style={styles.bodyContainer}>
        {hasTasks ? (
          <TaskList 
            tasks={todayTasks} 
            onToggleComplete={toggleTaskComplete}
            onDeleteTask={handleDeleteTask}
          /> 
        ) : (
          <View style={styles.emptyContainer}>
            <View style={styles.imageWrapper}>
              <Image 
                source={{ uri: 'https://cdn-icons-png.flaticon.com/512/5058/5058416.png' }} 
                style={styles.image} 
              />
            </View>
            <Text style={styles.title}>You have no goals for today</Text>
            <Text style={styles.subtitle}>
              Add a goal by clicking the (+) button below.
            </Text>
          </View>
        )}
      </View>

      {/* 4. Floating Action Button (FAB) */}
      <TouchableOpacity 
        style={[styles.fab, { bottom: 20 }]}
        activeOpacity={0.8}
        onPress={() => setModalVisible(true)} 
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      {/* Add Task Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add New Goal</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <Text style={styles.inputLabel}>Goal Title</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter goal title"
                placeholderTextColor="#7D7F88"
                value={newTaskTitle}
                onChangeText={setNewTaskTitle}
              />

              <Text style={styles.inputLabel}>Category</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., Design, Coding, Management"
                placeholderTextColor="#7D7F88"
                value={newTaskCategory}
                onChangeText={setNewTaskCategory}
              />

              <Text style={styles.inputLabel}>Time</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., 10:00 AM"
                placeholderTextColor="#7D7F88"
                value={newTaskTime}
                onChangeText={setNewTaskTime}
              />

              <TouchableOpacity 
                style={styles.addButton}
                onPress={handleAddTask}
              >
                <Text style={styles.addButtonText}>Add Goal</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0E12',
  },
  bodyContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: -40,
  },
  imageWrapper: {
    marginBottom: 25,
    opacity: 0.8,
  },
  image: {
    width: 120,
    height: 120,
    tintColor: '#FF6C22',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    color: '#7D7F88',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  fab: {
    position: 'absolute',
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FF6C22',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#FF6C22',
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  fabText: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '300',
    lineHeight: 32,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#1E1F25',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 40,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#2A2B30',
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  closeButton: {
    color: '#7D7F88',
    fontSize: 24,
  },
  modalBody: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  inputLabel: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#0D0E12',
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 12,
    color: '#FFFFFF',
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#2A2B30',
  },
  addButton: {
    backgroundColor: '#FF6C22',
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 30,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});