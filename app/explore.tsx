import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { FlatList, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGoals } from '../context/GoalsContext';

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
    description: 'Start your day with a healthy 30-min routine',
    iconName: 'sunny',
    color: '#FFB74D',
  },
  {
    id: '2',
    title: 'Learn New Skill',
    category: 'Personal Development',
    description: 'Dedicate time to learning something new daily',
    iconName: 'book',
    color: '#64B5F6',
  },
  {
    id: '3',
    title: 'Team Sync Meeting',
    category: 'Work',
    description: 'Schedule regular team syncs and status updates',
    iconName: 'people',
    color: '#81C784',
  },
  {
    id: '4',
    title: 'Code Review',
    category: 'Development',
    description: 'Review team code submissions and pull requests',
    iconName: 'code-slash',
    color: '#BA68C8',
  },
  {
    id: '5',
    title: 'Daily Exercise',
    category: 'Fitness',
    description: 'Stay active with 45 minutes of workout',
    iconName: 'fitness',
    color: '#FF8A65',
  },
  {
    id: '6',
    title: 'Weekly Planning',
    category: 'Productivity',
    description: 'Plan your week ahead every Sunday evening',
    iconName: 'calendar',
    color: '#4FC3F7',
  },
  {
    id: '7',
    title: 'Creative Project',
    category: 'Creativity',
    description: 'Work on personal side projects or design ideas',
    iconName: 'color-palette',
    color: '#F06292',
  },
  {
    id: '8',
    title: 'Meditation & Mindfulness',
    category: 'Wellness',
    description: 'Practice 15 minutes of mindfulness daily',
    iconName: 'leaf',
    color: '#AED581',
  },
  {
    id: '9',
    title: 'Reading 30 Pages',
    category: 'Learning',
    description: 'Read non-fiction books or technical articles',
    iconName: 'library',
    color: '#FFD54F',
  },
  {
    id: '10',
    title: 'Professional Networking',
    category: 'Career',
    description: 'Connect with 2 professionals in your field',
    iconName: 'chatbubbles',
    color: '#4DB6AC',
  },
];

export default function ExploreScreen() {
  const insets = useSafeAreaInsets();
  const { addTask } = useGoals();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  
  // Custom Modal & Toast State
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<GoalTemplate | null>(null);
  const [customTime, setCustomTime] = useState('09:00 AM');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const categories = ['All', ...Array.from(new Set(GOAL_TEMPLATES.map(t => t.category)))];

  const filteredTemplates = GOAL_TEMPLATES.filter(template => {
    const matchesSearch = template.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || template.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const promptAddGoal = (template: GoalTemplate) => {
    setSelectedTemplate(template);
    setCustomTime('09:00 AM');
    setConfirmModalVisible(true);
  };

  const handleConfirmAddGoal = () => {
    if (!selectedTemplate) return;

    const todayStr = new Date().toISOString().split('T')[0];
    const newGoal = {
      id: Date.now().toString(),
      title: selectedTemplate.title,
      category: selectedTemplate.category,
      date: todayStr,
      time: customTime || '09:00 AM',
      completed: false,
    };

    addTask(newGoal);
    setConfirmModalVisible(false);
    showToast(`"${selectedTemplate.title}" added to My Goals!`);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const renderTemplate = ({ item }: { item: GoalTemplate }) => (
    <TouchableOpacity 
      style={styles.templateCard} 
      activeOpacity={0.7}
      onPress={() => promptAddGoal(item)}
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
        onPress={() => promptAddGoal(item)}
      >
        <Ionicons name="add" size={24} color="#FFFFFF" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Toast Notification */}
      {toastMessage ? (
        <View style={[styles.toastContainer, { top: insets.top + 10 }]}>
          <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
          <Text style={styles.toastText}>{toastMessage}</Text>
        </View>
      ) : null}

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerTitle}>Explore Goals</Text>
            <Text style={styles.subtitle}>Discover templates and add to your goals</Text>
          </View>
          <View style={styles.templateCount}>
            <Text style={styles.countNumber}>{filteredTemplates.length}</Text>
            <Text style={styles.countLabel}>templates</Text>
          </View>
        </View>

        {/* Search Bar */}
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={18} color="#7D7F88" style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search goals..."
            placeholderTextColor="#7D7F88"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color="#7D7F88" />
            </TouchableOpacity>
          ) : null}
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
          <Text style={styles.emptySubtitle}>Try searching for something else</Text>
        </View>
      )}

      {/* Custom Add Goal Modal */}
      <Modal
        visible={confirmModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setConfirmModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            {selectedTemplate ? (
              <>
                <View style={styles.modalHeader}>
                  <View style={[styles.modalIconBox, { backgroundColor: `${selectedTemplate.color}20` }]}>
                    <Ionicons name={selectedTemplate.iconName} size={28} color={selectedTemplate.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.modalTitle}>{selectedTemplate.title}</Text>
                    <Text style={styles.modalCategory}>{selectedTemplate.category}</Text>
                  </View>
                  <TouchableOpacity onPress={() => setConfirmModalVisible(false)}>
                    <Ionicons name="close" size={24} color="#7D7F88" />
                  </TouchableOpacity>
                </View>

                <Text style={styles.modalDescription}>{selectedTemplate.description}</Text>

                <Text style={styles.inputLabel}>Set Preferred Time</Text>
                <TextInput
                  style={styles.timeInput}
                  value={customTime}
                  onChangeText={setCustomTime}
                  placeholder="e.g. 09:00 AM"
                  placeholderTextColor="#7D7F88"
                />

                <View style={styles.modalActions}>
                  <TouchableOpacity 
                    style={styles.cancelBtn} 
                    onPress={() => setConfirmModalVisible(false)}
                  >
                    <Text style={styles.cancelBtnText}>Cancel</Text>
                  </TouchableOpacity>

                  <TouchableOpacity 
                    style={styles.confirmBtn}
                    onPress={handleConfirmAddGoal}
                  >
                    <Ionicons name="add-circle-outline" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
                    <Text style={styles.confirmBtnText}>Add to My Goals</Text>
                  </TouchableOpacity>
                </View>
              </>
            ) : null}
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
  toastContainer: {
    position: 'absolute',
    left: 20,
    right: 20,
    zIndex: 999,
    backgroundColor: '#1E1F25',
    borderWidth: 1,
    borderColor: '#4CAF50',
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  toastText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1F2026',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    color: '#7D7F88',
    fontSize: 13,
  },
  templateCount: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 108, 34, 0.1)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 12,
  },
  countNumber: {
    color: '#FF6C22',
    fontSize: 18,
    fontWeight: 'bold',
  },
  countLabel: {
    color: '#FF6C22',
    fontSize: 9,
    textTransform: 'uppercase',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E1F25',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
    borderWidth: 1,
    borderColor: '#2A2B30',
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 14,
  },
  categoryContainer: {
    borderBottomWidth: 1,
    borderBottomColor: '#1F2026',
  },
  categoryList: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#1E1F25',
    marginRight: 8,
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
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  templateContent: {
    flex: 1,
  },
  templateTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 3,
  },
  categoryText: {
    color: '#FF6C22',
    fontSize: 11,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    marginBottom: 3,
  },
  description: {
    color: '#7D7F88',
    fontSize: 12,
    lineHeight: 16,
  },
  addButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modalCard: {
    width: '100%',
    backgroundColor: '#1E1F25',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#2A2B30',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  modalIconBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },
  modalCategory: {
    color: '#FF6C22',
    fontSize: 11,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    marginTop: 2,
  },
  modalDescription: {
    color: '#7D7F88',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  inputLabel: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },
  timeInput: {
    backgroundColor: '#0D0E12',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: '#FFFFFF',
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#2A2B30',
    marginBottom: 20,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#2A2B30',
    alignItems: 'center',
  },
  cancelBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  confirmBtn: {
    flex: 2,
    flexDirection: 'row',
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#FF6C22',
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
});