import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Task, useGoals } from '../context/GoalsContext';

export default function MyGoalsScreen() {
  const insets = useSafeAreaInsets();
  const { tasks: goals, toggleTaskComplete } = useGoals();
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');

  const filteredGoals = goals.filter(goal => {
    if (filter === 'active') return !goal.completed;
    if (filter === 'completed') return goal.completed;
    return true;
  });

  const renderGoal = ({ item }: { item: Task }) => (
    <TouchableOpacity 
      style={styles.goalCard}
      onPress={() => toggleTaskComplete(item.id)}
      activeOpacity={0.7}
    >
      <View style={[styles.statusDot, item.completed ? styles.completedDot : styles.activeDot]} />
      <View style={styles.goalContent}>
        <Text style={[styles.goalTitle, item.completed && styles.completedTitle]}>
          {item.title}
        </Text>
        <View style={styles.goalMeta}>
          <Text style={styles.categoryBadge}>{item.category}</Text>
          <View style={styles.dateTimeRow}>
            <Ionicons name="calendar-outline" size={12} color="#7D7F88" />
            <Text style={styles.dateText}>
              {' '}{new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </Text>
            <Ionicons name="time-outline" size={12} color="#7D7F88" style={{ marginLeft: 8 }} />
            <Text style={styles.dateText}> {item.time}</Text>
          </View>
        </View>
      </View>
      <View style={[styles.checkbox, item.completed && styles.checkboxCompleted]}>
        {item.completed && <Ionicons name="checkmark" size={16} color="#FFFFFF" />}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerTitle}>My Goals</Text>
            <Text style={styles.goalCount}>
              {filteredGoals.length} {filter === 'all' ? 'total' : filter} goals
            </Text>
          </View>
          <View style={styles.statsContainer}>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{goals.filter(g => g.completed).length}</Text>
              <Text style={styles.statLabel}>Done</Text>
            </View>
            <View style={[styles.statBox, { marginLeft: 15 }]}>
              <Text style={styles.statNumber}>{goals.filter(g => !g.completed).length}</Text>
              <Text style={styles.statLabel}>Active</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'all' && styles.activeFilter]}
          onPress={() => setFilter('all')}
        >
          <Ionicons 
            name="list" 
            size={16} 
            color={filter === 'all' ? '#FFFFFF' : '#7D7F88'} 
          />
          <Text style={[styles.filterText, filter === 'all' && styles.activeFilterText]}>
            {' '}All
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'active' && styles.activeFilter]}
          onPress={() => setFilter('active')}
        >
          <Ionicons 
            name="radio-button-on" 
            size={16} 
            color={filter === 'active' ? '#FFFFFF' : '#7D7F88'} 
          />
          <Text style={[styles.filterText, filter === 'active' && styles.activeFilterText]}>
            {' '}Active
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'completed' && styles.activeFilter]}
          onPress={() => setFilter('completed')}
        >
          <Ionicons 
            name="checkmark-circle" 
            size={16} 
            color={filter === 'completed' ? '#FFFFFF' : '#7D7F88'} 
          />
          <Text style={[styles.filterText, filter === 'completed' && styles.activeFilterText]}>
            {' '}Completed
          </Text>
        </TouchableOpacity>
      </View>

      {/* Goals List */}
      {filteredGoals.length > 0 ? (
        <FlatList
          data={filteredGoals}
          renderItem={renderGoal}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Ionicons name="checkmark-done-circle-outline" size={80} color="#7D7F88" />
          <Text style={styles.emptyTitle}>No {filter} goals</Text>
          <Text style={styles.emptySubtitle}>
            {filter === 'active' ? 'All goals are completed!' : 'Try a different filter'}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#0D0E12',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#1F2026',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  goalCount: {
    color: '#7D7F88',
    fontSize: 14,
  },
  statsContainer: {
    flexDirection: 'row',
  },
  statBox: {
    alignItems: 'center',
  },
  statNumber: {
    color: '#FF6C22',
    fontSize: 24,
    fontWeight: 'bold',
  },
  statLabel: {
    color: '#7D7F88',
    fontSize: 11,
    marginTop: 2,
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 15,
    gap: 10,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#1E1F25',
  },
  activeFilter: {
    backgroundColor: '#FF6C22',
  },
  filterText: {
    color: '#7D7F88',
    fontSize: 14,
    fontWeight: '600',
  },
  activeFilterText: {
    color: '#FFFFFF',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  goalCard: {
    flexDirection: 'row',
    backgroundColor: '#1E1F25',
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 12,
  },
  activeDot: {
    backgroundColor: '#FF6C22',
  },
  completedDot: {
    backgroundColor: '#4CAF50',
  },
  goalContent: {
    flex: 1,
  },
  goalTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 6,
  },
  completedTitle: {
    color: '#7D7F88',
    textDecorationLine: 'line-through',
  },
  goalMeta: {
    gap: 6,
  },
  categoryBadge: {
    color: '#FF6C22',
    fontSize: 11,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  dateTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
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
  },
  checkboxCompleted: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 8,
  },
  emptySubtitle: {
    color: '#7D7F88',
    fontSize: 14,
    textAlign: 'center',
  },
});