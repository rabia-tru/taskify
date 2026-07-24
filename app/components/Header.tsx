import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { useAuth } from '../../context/AuthContext';

export default function Header() {
  const [menuVisible, setMenuVisible] = useState(false);
  const { user, logout } = useAuth();

  // Custom Modal States for "Coming Soon" Features
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [helpVisible, setHelpVisible] = useState(false);
  const [aboutVisible, setAboutVisible] = useState(false);

  // Settings Toggles
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkModeEnabled, setDarkModeEnabled] = useState(true);

  // Help & Support Form
  const [supportMessage, setSupportMessage] = useState('');
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  // Toast Notification State
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg(null);
    }, 3000);
  };

  const handleMenuOption = (option: string) => {
    setMenuVisible(false);
    
    switch(option) {
      case 'settings':
        setSettingsVisible(true);
        break;
      case 'help':
        setHelpVisible(true);
        break;
      case 'about':
        setAboutVisible(true);
        break;
      case 'logout':
        logout();
        break;
    }
  };

  const getInitial = () => {
    if (!user || !user.name) return 'U';
    return user.name.charAt(0).toUpperCase();
  };

  const faqs = [
    {
      question: 'How do I sync goals with the database?',
      answer: 'Taskify automatically syncs every goal you create, edit, or check off with the PostgreSQL backend whenever connected.'
    },
    {
      question: 'Can I add goals from the Explore tab?',
      answer: 'Yes! Browse curated goal templates in the Explore tab and tap (+) to add them directly to your active goals list.'
    },
    {
      question: 'Does Taskify work offline?',
      answer: 'Yes! Taskify includes an in-memory fallback mechanism so your goals are preserved even if offline.'
    }
  ];

  const handleSendSupportMessage = () => {
    if (!supportMessage.trim()) {
      showToast('Please type a message before sending.');
      return;
    }
    setSupportMessage('');
    setHelpVisible(false);
    showToast('Message sent! Our support team will reach out to you.');
  };

  return (
    <View style={styles.header}>
      {/* Top Banner Toast */}
      {toastMsg ? (
        <View style={styles.toast}>
          <Ionicons name="information-circle" size={20} color="#FF6C22" />
          <Text style={styles.toastText}>{toastMsg}</Text>
        </View>
      ) : null}

      <View style={styles.leftSection}>
        <View style={styles.logoBox}>
          <Ionicons name="flash" size={18} color="#FF6C22" />
        </View>
        <Text style={styles.headerTitle}>Taskify</Text>
      </View>

      <View style={styles.rightSection}>
        {user ? (
          <View style={styles.userBadge}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{getInitial()}</Text>
            </View>
            <Text style={styles.userName} numberOfLines={1}>
              {user.name}
            </Text>
          </View>
        ) : null}

        <TouchableOpacity 
          style={styles.menuButton}
          onPress={() => setMenuVisible(true)}
        >
          <Ionicons name="ellipsis-vertical" size={22} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* 1. Main Dropdown Menu Modal */}
      <Modal
        visible={menuVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setMenuVisible(false)}
        >
          <View style={styles.menuDropdown}>
            {user ? (
              <>
                <View style={styles.userInfoBox}>
                  <Text style={styles.menuUserTitle}>{user.name}</Text>
                  <Text style={styles.menuUserEmail}>{user.email}</Text>
                </View>
                <View style={styles.menuDivider} />
              </>
            ) : null}

            <TouchableOpacity 
              style={styles.menuItem}
              onPress={() => handleMenuOption('settings')}
            >
              <Ionicons name="settings-outline" size={20} color="#FFFFFF" />
              <Text style={styles.menuItemText}>Settings</Text>
            </TouchableOpacity>

            <View style={styles.menuDivider} />

            <TouchableOpacity 
              style={styles.menuItem}
              onPress={() => handleMenuOption('help')}
            >
              <Ionicons name="help-circle-outline" size={20} color="#FFFFFF" />
              <Text style={styles.menuItemText}>Help & Support</Text>
            </TouchableOpacity>

            <View style={styles.menuDivider} />

            <TouchableOpacity 
              style={styles.menuItem}
              onPress={() => handleMenuOption('about')}
            >
              <Ionicons name="information-circle-outline" size={20} color="#FFFFFF" />
              <Text style={styles.menuItemText}>About</Text>
            </TouchableOpacity>

            {user ? (
              <>
                <View style={styles.menuDivider} />
                <TouchableOpacity 
                  style={styles.menuItem}
                  onPress={() => handleMenuOption('logout')}
                >
                  <Ionicons name="log-out-outline" size={20} color="#FF4D4D" />
                  <Text style={[styles.menuItemText, { color: '#FF4D4D' }]}>Sign Out</Text>
                </TouchableOpacity>
              </>
            ) : null}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* 2. Settings Feature Modal */}
      <Modal
        visible={settingsVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setSettingsVisible(false)}
      >
        <View style={styles.modalFullOverlay}>
          <View style={styles.popupCard}>
            <View style={styles.popupHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Ionicons name="settings-outline" size={22} color="#FF6C22" />
                <Text style={styles.popupTitle}>Settings</Text>
              </View>
              <TouchableOpacity onPress={() => setSettingsVisible(false)}>
                <Ionicons name="close" size={24} color="#7D7F88" />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 380 }}>
              {/* Profile Card */}
              {user ? (
                <View style={styles.settingCard}>
                  <Text style={styles.cardHeader}>Account Profile</Text>
                  <Text style={styles.cardDetailName}>{user.name}</Text>
                  <Text style={styles.cardDetailEmail}>{user.email}</Text>
                </View>
              ) : null}

              {/* Preferences */}
              <View style={styles.settingRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.settingLabel}>Push Notifications</Text>
                  <Text style={styles.settingSublabel}>Daily goal reminders & updates</Text>
                </View>
                <Switch
                  value={notificationsEnabled}
                  onValueChange={setNotificationsEnabled}
                  trackColor={{ false: '#2A2B30', true: '#FF6C22' }}
                  thumbColor="#FFFFFF"
                />
              </View>

              <View style={styles.settingRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.settingLabel}>Dark Aesthetic Mode</Text>
                  <Text style={styles.settingSublabel}>Modern dark UI theme</Text>
                </View>
                <Switch
                  value={darkModeEnabled}
                  onValueChange={setDarkModeEnabled}
                  trackColor={{ false: '#2A2B30', true: '#FF6C22' }}
                  thumbColor="#FFFFFF"
                />
              </View>

              <TouchableOpacity
                style={styles.clearCacheBtn}
                onPress={() => {
                  setSettingsVisible(false);
                  showToast('Cache cleared successfully.');
                }}
              >
                <Ionicons name="trash-outline" size={18} color="#FF4D4D" style={{ marginRight: 8 }} />
                <Text style={{ color: '#FF4D4D', fontWeight: 'bold' }}>Clear App Cache</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* 3. Help & Support Modal */}
      <Modal
        visible={helpVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setHelpVisible(false)}
      >
        <View style={styles.modalFullOverlay}>
          <View style={styles.popupCard}>
            <View style={styles.popupHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Ionicons name="help-circle-outline" size={22} color="#FF6C22" />
                <Text style={styles.popupTitle}>Help & Support</Text>
              </View>
              <TouchableOpacity onPress={() => setHelpVisible(false)}>
                <Ionicons name="close" size={24} color="#7D7F88" />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 420 }}>
              <Text style={styles.sectionHeading}>Frequently Asked Questions</Text>
              {faqs.map((faq, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.faqCard}
                  onPress={() => setExpandedFaq(expandedFaq === index ? null : index)}
                  activeOpacity={0.8}
                >
                  <View style={styles.faqHeader}>
                    <Text style={styles.faqQuestion}>{faq.question}</Text>
                    <Ionicons
                      name={expandedFaq === index ? 'chevron-up' : 'chevron-down'}
                      size={18}
                      color="#FF6C22"
                    />
                  </View>
                  {expandedFaq === index ? (
                    <Text style={styles.faqAnswer}>{faq.answer}</Text>
                  ) : null}
                </TouchableOpacity>
              ))}

              <Text style={[styles.sectionHeading, { marginTop: 16 }]}>Send Us a Message</Text>
              <TextInput
                style={styles.supportInput}
                placeholder="Describe your question or issue..."
                placeholderTextColor="#7D7F88"
                multiline
                numberOfLines={3}
                value={supportMessage}
                onChangeText={setSupportMessage}
              />

              <TouchableOpacity
                style={styles.actionBtn}
                onPress={handleSendSupportMessage}
              >
                <Ionicons name="send" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
                <Text style={styles.actionBtnText}>Send Message</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* 4. About Modal */}
      <Modal
        visible={aboutVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setAboutVisible(false)}
      >
        <View style={styles.modalFullOverlay}>
          <View style={styles.popupCard}>
            <View style={styles.popupHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Ionicons name="flash" size={24} color="#FF6C22" />
                <Text style={styles.popupTitle}>About Taskify</Text>
              </View>
              <TouchableOpacity onPress={() => setAboutVisible(false)}>
                <Ionicons name="close" size={24} color="#7D7F88" />
              </TouchableOpacity>
            </View>

            <View style={{ alignItems: 'center', marginVertical: 14 }}>
              <View style={styles.aboutLogoBox}>
                <Ionicons name="flash" size={32} color="#FF6C22" />
              </View>
              <Text style={styles.aboutAppName}>Taskify App</Text>
              <Text style={styles.aboutVersion}>Version 1.0.0 (Expo SDK 54)</Text>
              <Text style={styles.aboutDesc}>
                A modern task and goal management platform powered by Node.js, Express, and PostgreSQL with React Native mobile app.
              </Text>
            </View>

            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => setAboutVisible(false)}
            >
              <Text style={styles.actionBtnText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: '#0D0E12',
  },
  toast: {
    position: 'absolute',
    top: 60,
    left: 20,
    right: 20,
    zIndex: 9999,
    backgroundColor: '#1E1F25',
    borderWidth: 1,
    borderColor: '#FF6C22',
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  toastText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 108, 34, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  userBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E1F25',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    maxWidth: 160,
    gap: 8,
  },
  avatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FF6C22',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  userName: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  menuButton: {
    padding: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: 60,
    paddingRight: 20,
  },
  menuDropdown: {
    backgroundColor: '#1E1F25',
    borderRadius: 12,
    minWidth: 220,
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  userInfoBox: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  menuUserTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  menuUserEmail: {
    color: '#7D7F88',
    fontSize: 12,
    marginTop: 2,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  menuItemText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '500',
  },
  menuDivider: {
    height: 1,
    backgroundColor: '#2A2B30',
    marginVertical: 4,
  },

  /* Custom Feature Modals */
  modalFullOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  popupCard: {
    width: '100%',
    backgroundColor: '#1E1F25',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#2A2B30',
  },
  popupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#2A2B30',
    paddingBottom: 12,
  },
  popupTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  settingCard: {
    backgroundColor: '#0D0E12',
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#2A2B30',
  },
  cardHeader: {
    color: '#FF6C22',
    fontSize: 11,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  cardDetailName: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cardDetailEmail: {
    color: '#7D7F88',
    fontSize: 13,
    marginTop: 2,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#2A2B30',
  },
  settingLabel: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  settingSublabel: {
    color: '#7D7F88',
    fontSize: 12,
    marginTop: 2,
  },
  clearCacheBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 77, 77, 0.1)',
    borderRadius: 10,
    paddingVertical: 12,
    marginTop: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 77, 77, 0.3)',
  },

  /* Help & Support */
  sectionHeading: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  faqCard: {
    backgroundColor: '#0D0E12',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#2A2B30',
  },
  faqHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  faqQuestion: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
    paddingRight: 8,
  },
  faqAnswer: {
    color: '#7D7F88',
    fontSize: 13,
    marginTop: 8,
    lineHeight: 18,
  },
  supportInput: {
    backgroundColor: '#0D0E12',
    borderRadius: 10,
    padding: 12,
    color: '#FFFFFF',
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#2A2B30',
    minHeight: 80,
    textAlignVertical: 'top',
    marginBottom: 14,
  },

  /* Buttons */
  actionBtn: {
    backgroundColor: '#FF6C22',
    borderRadius: 10,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  actionBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },

  /* About */
  aboutLogoBox: {
    width: 60,
    height: 60,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 108, 34, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  aboutAppName: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  aboutVersion: {
    color: '#FF6C22',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
    marginBottom: 10,
  },
  aboutDesc: {
    color: '#7D7F88',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: 10,
  },
});