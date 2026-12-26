import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/theme';
import { Header } from '../../components/common/Header';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';

type SelectedRole = 'farmer' | 'buyer' | null;

export default function RoleSelectionScreen() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<SelectedRole>('farmer');

  const handleContinue = () => {
    if (selectedRole === 'farmer') {
      router.push('/register/farmer');
    } else if (selectedRole === 'buyer') {
      router.push('/register/buyer');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header
        title="Create account"
        subtitle="Choose how you will use CropConnect"
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.cardsContainer}>
          {/* Farmer Role Card */}
          <Card
            onPress={() => setSelectedRole('farmer')}
            selected={selectedRole === 'farmer'}
            selectedBorderColor={Colors.primary}
            style={styles.roleCard}
          >
            <View style={styles.cardHeader}>
              <View style={styles.titleBlock}>
                <Ionicons name="leaf-outline" size={20} color={Colors.primary} />
                <Text style={styles.roleTitle}>Farmer or grower</Text>
              </View>
              <View
                style={[
                  styles.radioOuter,
                  selectedRole === 'farmer' && { borderColor: Colors.primary },
                ]}
              >
                {selectedRole === 'farmer' && <View style={styles.radioInner} />}
              </View>
            </View>

            <Text style={styles.roleDescription}>
              List upcoming or surplus harvests, compare reference market rates, and connect directly with buyers.
            </Text>

            <View style={styles.featureList}>
              <Text style={styles.featureItemText}>• Surplus crop rescue alerts</Text>
              <Text style={styles.featureItemText}>• District market price estimates</Text>
              <Text style={styles.featureItemText}>• Direct buyer offers & calls</Text>
            </View>
          </Card>

          {/* Buyer Role Card */}
          <Card
            onPress={() => setSelectedRole('buyer')}
            selected={selectedRole === 'buyer'}
            selectedBorderColor={Colors.primary}
            style={styles.roleCard}
          >
            <View style={styles.cardHeader}>
              <View style={styles.titleBlock}>
                <Ionicons name="storefront-outline" size={20} color={Colors.primary} />
                <Text style={styles.roleTitle}>Wholesale buyer</Text>
              </View>
              <View
                style={[
                  styles.radioOuter,
                  selectedRole === 'buyer' && { borderColor: Colors.primary },
                ]}
              >
                {selectedRole === 'buyer' && <View style={styles.radioInner} />}
              </View>
            </View>

            <Text style={styles.roleDescription}>
              For supermarkets, exporters, hotels, processors, and merchants sourcing fresh produce from farms.
            </Text>

            <View style={styles.featureList}>
              <Text style={styles.featureItemText}>• Direct farm-gate sourcing</Text>
              <Text style={styles.featureItemText}>• Post buying requirements</Text>
              <Text style={styles.featureItemText}>• Verified farmer & centre map</Text>
            </View>
          </Card>

          {/* Notice on Administrator Restriction */}
          <View style={styles.adminNoticeBox}>
            <Ionicons name="information-circle-outline" size={16} color={Colors.textMuted} />
            <Text style={styles.adminNoticeText}>
              Administrator accounts are provisioned internally and are not open for public signup.
            </Text>
          </View>
        </View>

        {/* Action Button */}
        <View style={styles.footerContainer}>
          <Button
            title={selectedRole === 'farmer' ? 'Continue as farmer' : 'Continue as buyer'}
            variant="primary"
            size="large"
            iconName="arrow-forward"
            iconPosition="right"
            onPress={handleContinue}
          />

          <View style={styles.loginRow}>
            <Text style={styles.loginText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => router.push('/login')} activeOpacity={0.7}>
              <Text style={styles.loginLink}>Sign in</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 28,
  },
  cardsContainer: {
    gap: 12,
  },
  roleCard: {
    padding: 16,
    borderRadius: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  titleBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  roleTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textDark,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#C8D3C9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.primary,
  },
  roleDescription: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 19,
  },
  featureList: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
    gap: 4,
  },
  featureItemText: {
    fontSize: 12.5,
    color: Colors.textDark,
    fontWeight: '500',
  },
  adminNoticeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 4,
    gap: 8,
    marginTop: 2,
  },
  adminNoticeText: {
    fontSize: 12,
    color: Colors.textMuted,
    flex: 1,
    lineHeight: 17,
  },
  footerContainer: {
    marginTop: 20,
    gap: 14,
  },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginText: {
    fontSize: 13.5,
    color: Colors.textSecondary,
  },
  loginLink: {
    fontSize: 13.5,
    fontWeight: '600',
    color: Colors.primary,
  },
});
