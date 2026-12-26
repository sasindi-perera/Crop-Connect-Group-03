import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Modal,
  TextInput,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { Colors, Spacing, FontSize, BorderRadius, Shadows } from '../../constants/theme';

export default function AdminProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();

  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [securityPin, setSecurityPin] = useState('');

  const adminName = user?.name || 'Director General (Agri Oversight)';
  const adminEmail = user?.email || 'admin@cropconnect.gov.lk';
  const adminDept = user?.adminDepartment || 'Ministry of Agriculture & Plantation Industries';

  const handleLogout = () => {
    Alert.alert(
      'Admin Sign Out',
      'Are you sure you want to terminate this privileged administrative session?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/welcome' as any);
          },
        },
      ]
    );
  };

  const handleChangePassword = () => {
    if (!oldPassword || !newPassword || !confirmPassword || !securityPin) {
      Alert.alert('Validation Error', 'All credential fields including Security PIN are required.');
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Validation Error', 'New passwords do not match.');
      return;
    }
    if (!/^\d{4}$/.test(securityPin)) {
      Alert.alert('Validation Error', 'Security PIN must be exactly 4 digits.');
      return;
    }

    setPasswordModalVisible(false);
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setSecurityPin('');
    Alert.alert('Security Credentials Updated', 'Your administrative passphrase and security PIN have been updated.');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="light-content" />

      {/* Screen Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Admin account</Text>
        <Text style={styles.headerSubtitle}>
          Platform oversight & settings
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Profile Identity Card */}
        <View style={[styles.heroCard, Shadows.small]}>
          <View style={styles.avatarWrap}>
            <Image
              source={{
                uri:
                  user?.avatarUrl ||
                  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=300&q=80',
              }}
              style={styles.avatar}
            />
            <View style={styles.shieldBadge}>
              <Ionicons name="shield-checkmark" size={14} color="#FFFFFF" />
            </View>
          </View>

          <Text style={styles.adminName}>{adminName}</Text>
          <Text style={styles.adminEmail}>{adminEmail}</Text>
          <Text style={styles.adminDept}>{adminDept}</Text>

          <View style={styles.securityPill}>
            <Ionicons name="lock-closed-outline" size={12} color="#64748B" />
            <Text style={styles.securityPillText}>Administrator access</Text>
          </View>
        </View>

        {/* Administration Hub Shortcuts */}
        <View style={[styles.sectionCard, Shadows.small]}>
          <Text style={styles.sectionTitle}>Admin tools</Text>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push('/admin/verifications' as any)}
            activeOpacity={0.7}
          >
            <Ionicons name="shield-checkmark-outline" size={18} color="#0F172A" style={styles.menuIcon} />
            <Text style={styles.menuLabel}>Buyer verifications</Text>
            <Ionicons name="chevron-forward" size={17} color={Colors.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push('/admin/prices' as any)}
            activeOpacity={0.7}
          >
            <Ionicons name="trending-up-outline" size={18} color="#0F172A" style={styles.menuIcon} />
            <Text style={styles.menuLabel}>Crop price benchmarks</Text>
            <Ionicons name="chevron-forward" size={17} color={Colors.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push('/admin/complaints' as any)}
            activeOpacity={0.7}
          >
            <Ionicons name="chatbubbles-outline" size={18} color="#0F172A" style={styles.menuIcon} />
            <Text style={styles.menuLabel}>Complaints</Text>
            <Ionicons name="chevron-forward" size={17} color={Colors.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push('/admin/announcements' as any)}
            activeOpacity={0.7}
          >
            <Ionicons name="megaphone-outline" size={18} color="#0F172A" style={styles.menuIcon} />
            <Text style={styles.menuLabel}>Announcements</Text>
            <Ionicons name="chevron-forward" size={17} color={Colors.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.menuItem, { borderBottomWidth: 0 }]}
            onPress={() => router.push('/admin/offers' as any)}
            activeOpacity={0.7}
          >
            <Ionicons name="eye-outline" size={18} color="#0F172A" style={styles.menuIcon} />
            <Text style={styles.menuLabel}>Offers audit</Text>
            <Ionicons name="chevron-forward" size={17} color={Colors.textMuted} />
          </TouchableOpacity>
        </View>

        {/* Security Credentials & Password */}
        <View style={[styles.sectionCard, Shadows.small]}>
          <Text style={styles.sectionTitle}>Security</Text>

          <TouchableOpacity
            style={[styles.menuItem, { borderBottomWidth: 0 }]}
            onPress={() => setPasswordModalVisible(true)}
            activeOpacity={0.7}
          >
            <Ionicons name="key-outline" size={18} color="#0F172A" style={styles.menuIcon} />
            <Text style={styles.menuLabel}>Update password & PIN</Text>
            <Ionicons name="chevron-forward" size={17} color={Colors.textMuted} />
          </TouchableOpacity>
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.75}>
          <Ionicons name="log-out-outline" size={18} color={Colors.error} />
          <Text style={styles.logoutText}>Sign out</Text>
        </TouchableOpacity>

        <Text style={styles.versionText}>
          CropConnect · Admin Console
        </Text>
      </ScrollView>

      {/* Change Password Modal */}
      <Modal visible={passwordModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, Shadows.floating]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Update Admin Credentials</Text>
              <TouchableOpacity onPress={() => setPasswordModalVisible(false)}>
                <Ionicons name="close" size={22} color={Colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.modalBody}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Current Passphrase</Text>
                <TextInput
                  style={styles.textInput}
                  secureTextEntry
                  placeholder="Enter current passphrase"
                  value={oldPassword}
                  onChangeText={setOldPassword}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>New Passphrase</Text>
                <TextInput
                  style={styles.textInput}
                  secureTextEntry
                  placeholder="Minimum 8 characters"
                  value={newPassword}
                  onChangeText={setNewPassword}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Confirm New Passphrase</Text>
                <TextInput
                  style={styles.textInput}
                  secureTextEntry
                  placeholder="Re-enter new passphrase"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>4-Digit Authorization Security PIN</Text>
                <TextInput
                  style={styles.textInput}
                  secureTextEntry
                  keyboardType="numeric"
                  maxLength={4}
                  placeholder="e.g. 7492"
                  value={securityPin}
                  onChangeText={setSecurityPin}
                />
              </View>

              <TouchableOpacity style={styles.modalSaveBtn} onPress={handleChangePassword}>
                <Text style={styles.modalSaveBtnText}>Confirm Credential Update</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  header: {
    backgroundColor: '#0F172A',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  headerTitle: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontSize: FontSize.xs,
    color: '#94A3B8',
    marginTop: 2,
  },
  scrollContent: {
    backgroundColor: Colors.background,
    padding: Spacing.lg,
    gap: Spacing.md,
    paddingBottom: Spacing.xxl * 1.5,
  },
  heroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  avatarWrap: {
    position: 'relative',
    marginBottom: Spacing.sm,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: '#D97706',
  },
  shieldBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#D97706',
    width: 26,
    height: 26,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  govAuthorityTag: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    marginBottom: 4,
  },
  govAuthorityText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#D97706',
    letterSpacing: 0.5,
  },
  adminName: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.text,
  },
  adminEmail: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  adminDept: {
    fontSize: 11,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: 2,
  },
  securityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    gap: 5,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  securityPillText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#475569',
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textDark,
    marginBottom: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  menuIcon: {
    marginRight: 12,
  },
  menuLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: Colors.textDark,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: '#F3C7C3',
    borderRadius: 12,
    paddingVertical: 13,
    gap: 8,
    marginTop: 4,
  },
  logoutText: {
    color: Colors.error,
    fontWeight: '600',
    fontSize: 14,
  },
  versionText: {
    textAlign: 'center',
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: Spacing.sm,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  modalCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingBottom: Spacing.sm,
  },
  modalTitle: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.text,
  },
  modalBody: {
    paddingTop: Spacing.md,
    gap: Spacing.sm,
  },
  inputGroup: {
    gap: 4,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.text,
  },
  textInput: {
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    height: 42,
    fontSize: FontSize.sm,
    color: Colors.text,
  },
  modalSaveBtn: {
    backgroundColor: '#0F172A',
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  modalSaveBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: FontSize.sm,
  },
});
