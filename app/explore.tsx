import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface GoalTemplate {
  id: string;
  title: string;
  category: string;
  description: string;
  iconName: keyof typeof Ionicons.glyphMap;
  color: string;
}

const GOAL_TEMPLATES: GoalTemplate[] = [
  {
    id: '1',
    title: 'Morning Routine',
    category: 'Health',
    description: 'Start your day with a healthy routine',
    iconName: 'sunny',
    color: '#FFB74D',
  },
  {
    id: '2',
    title: 'Learn New Skill',
    category: 'Personal Development',
    description: 'Dedicate time to learning something new',
    iconName: 'book',
    color: '#64B5F6',
  },
  {
    id: '3',
    title: 'Team Meeting',
    category: 'Work',
    description: 'Schedule regular team syncs',
    iconName: 'people',
    color: '#81C784',
  },
  {
    id: '4',
    title: 'Code Review',
    category: 'Development',
    description: 'Review team code submissions',
    iconName: 'code-slash',
    color: '#BA68C8',
  },
  {
    id: '5',
    title: 'Exercise',
    category: 'Fitness',
    description: 'Stay active and healthy',
    iconName: 'fitness',
    color: '#FF8A65',
  },
  {
    id: '6',
    title: 'Weekly Planning',
    category: 'Productivity',
    description: 'Plan your week ahead',
    iconName: 'calendar',
    color: '#4FC3F7',
  },
  {
    id: '7',
    title: 'Creative Time',
    category: 'Creativity',
    description: 'Work on creative projects',
    iconName: 'color-palette',
    color: '#F06292',
  },
  {
    id: '8',
    title: 'Meditation',
    category: 'Wellness',
    description: 'Practice mindfulness daily',
    iconName: 'leaf',
    color: '#AED581',
  },
  {
    id: '9',
    title: 'Reading Time',
    category: 'Learning',
    description: 'Read books or articles daily',
    iconName: 'library',
    color: '#FFD54F',
  },
  {
    id: '10',
    title: 'Networking',
    category: 'Career',
    description: 'Connect with professionals',
    iconName: 'chatbubbles',
    color: '#4DB6AC',
  },
];

export default function ExploreScreen() {
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = ['All', ...Array.from(new Set(GOAL_TEMPLATES.map(t => t.category)))];

  const filteredTemplates = GOAL_TEMPLATES.filter(template => {
    const matchesSearch = template.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || template.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleAddGoal = (template: GoalTemplate) => {
    Alert.alert(
      'Add Goal',
      `Would you like to add "${template.title}" to your goals?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Add', 
          onPress: () => {
            Alert.alert('Success', `"${template.title}" added to your goals!`);
          }
        }
      ]
    );
  };

  const renderTemplate = ({ item }: { item: GoalTemplate }) => (
    <TouchableOpacity 
      style={styles.templateCard} 
      activeOpacity={0.7}
      onPress={() => handleAddGoal(item)}
    >
      <View style={[styles.iconContainer, { backgroundColor: `${item.color}20` }]}>
        <Ionicons name={item.iconName} size={28} color={item.color} />
      </View>
      <View style={styles.templateContent}>
        <Text style={styles.templateTitle}>{item.title}</Text>
        <Text style={styles.categoryText}>{item.category}</Text>
        <Text style={styles.description}>{item.description}</Text>
      </View>
      <TouchableOpacity 
        style={styles.addButton}
        onPress={() => handleAddGoal(item)}
      >
        <Ionicons name="add" size={24} color="#FFFFFF" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerTitle}>Explore Goals</Text>
            <Text style={styles.subtitle}>Find inspiration for your next goal</Text>
          </View>
          <View style={styles.templateCount}>
            <Text style={styles.countNumber}>{filteredTemplates.length}</Text>
            <Text style={styles.countLabel}>templates</Text>
          </View>
        </View>
      </View>

      {/* Category Filter */}
      <View style={styles.categoryContainer}>
        <FlatList
          horizontal
          data={categories}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryList}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.categoryChip,
                selectedCategory === item && styles.activeCategoryChip
              ]}
              onPress={() => setSelectedCategory(item)}
            >
              <Text style={[
                styles.categoryChipText,
                selectedCategory === item && styles.activeCategoryChipText
              ]}>
                {item}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* Templates List */}
      {filteredTemplates.length > 0 ? (
        <FlatList
          data={filteredTemplates}
          renderItem={renderTemplate}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Ionicons name="search-outline" size={80} color="#7D7F88" />
          <Text style={styles.emptyTitle}>No templates found</Text>
          <Text style={styles.emptySubtitle}>Try a different category</Text>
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
  subtitle: {
    color: '#7D7F88',
    fontSize: 14,
  },
  templateCount: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 108, 34, 0.1)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  countNumber: {
    color: '#FF6C22',
    fontSize: 20,
    fontWeight: 'bold',
  },
  countLabel: {
    color: '#FF6C22',
    fontSize: 10,
    textTransform: 'uppercase',
  },
  categoryContainer: {
    borderBottomWidth: 1,
    borderBottomColor: '#1F2026',
  },
  categoryList: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    gap: 10,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#1E1F25',
    marginRight: 10,
  },
  activeCategoryChip: {
    backgroundColor: '#FF6C22',
  },
  categoryChipText: {
    color: '#7D7F88',
    fontSize: 13,
    fontWeight: '600',
  },
  activeCategoryChipText: {
    color: '#FFFFFF',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    paddingBottom: 100,
  },
  templateCard: {
    flexDirection: 'row',
    backgroundColor: '#1E1F25',
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
    alignItems: 'center',
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  templateContent: {
    flex: 1,
  },
  templateTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  categoryText: {
    color: '#FF6C22',
    fontSize: 11,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  description: {
    color: '#7D7F88',
    fontSize: 13,
    lineHeight: 18,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FF6C22',
    justifyContent: 'center',
    alignItems: 'center',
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