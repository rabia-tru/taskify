import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface Task {
  id: string;
  title: string;
  category: string;
  date: string;
  time: string;
  completed: boolean;
}

interface TaskListProps {
  tasks: Task[];
  onToggleComplete: (id: string) => void;
  onDeleteTask: (id: string, title: string) => void;
}

export default function TaskList({ tasks, onToggleComplete, onDeleteTask }: TaskListProps) {
  const renderItem = ({ item }: { item: Task }) => (
    <View style={styles.taskCard}>
      <View style={styles.leftBorder} />
      <View style={styles.taskContent}>
        <Text style={styles.categoryText}>{item.category.toUpperCase()}</Text>
        <Text style={[styles.taskTitle, item.completed && styles.completedText]}>
          {item.title}
        </Text>
        <View style={styles.timeRow}>
          <Ionicons name="time-outline" size={14} color="#7D7F88" />
          <Text style={styles.timeText}> {item.time}</Text>
        </View>
      </View>
      <TouchableOpacity 
        style={[styles.checkbox, item.completed && styles.checkboxCompleted]}
        onPress={() => onToggleComplete(item.id)}
      >
        {item.completed && <Ionicons name="checkmark" size={16} color="#FFFFFF" />}
      </TouchableOpacity>
      <TouchableOpacity 
        style={styles.deleteButton}
        onPress={() => onDeleteTask(item.id, item.title)}
      >
        <Ionicons name="close" size={20} color="#FF6C22" />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Today's Goals ({tasks.length})</Text>
      <FlatList
        data={tasks}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: 20,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  listContainer: {
    paddingBottom: 100, 
  },
  taskCard: {
    flexDirection: 'row',
    backgroundColor: '#1E1F25',
    borderRadius: 12,
    marginBottom: 12,
    alignItems: 'center',
    overflow: 'hidden',
    paddingRight: 15,
  },
  leftBorder: {
    width: 4,
    height: '100%',
    backgroundColor: '#FF6C22', 
  },
  taskContent: {
    flex: 1,
    paddingVertical: 15,
    paddingHorizontal: 15,
  },
  categoryText: {
    color: '#FF6C22',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 4,
  },
  taskTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: '#7D7F88',
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeText: {
    color: '#7D7F88',
    fontSize: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#7D7F88',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  checkboxCompleted: {
    backgroundColor: '#FF6C22',
    borderColor: '#FF6C22',
  },
  deleteButton: {
    padding: 5,
  },
});