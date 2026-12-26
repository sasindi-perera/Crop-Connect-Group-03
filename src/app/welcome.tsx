import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/theme';
import { Button } from '../components/common/Button';

export default function WelcomeScreen() {
  const router = useRouter();
  const { height } = useWindowDimensions();
  const heroHeight = Math.min(Math.max(Math.round(height * 0.3), 210), 300);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Agricultural Hero Visual */}
        <View style={[styles.heroBanner, { height: heroHeight }]}>
          <Image
            source={require('../../assets/images/hero-agri-network.jpg')}
            style={styles.heroImage}
            resizeMode="cover"
            accessibilityLabel="Sri Lankan farmers harvesting vegetables and paddy with digital support"
          />
          <View style={styles.heroOverlay} />
          <View style={styles.heroBadgeContainer}>
            <View style={styles.badgePill}>
              <Text style={styles.badgePillText}>SRI LANKA AGRI NETWORK</Text>
            </View>
          </View>
        </View>

        {/* Content Section */}
        <View style={styles.contentSection}>
          {/* Tri-lingual Sri Lankan Greeting */}
          <View style={styles.greetingBadge}>
            <Text style={styles.greetingText}>ආයුබෝවන් • வணக்கம் • Welcome</Text>
          </View>

          <Text style={styles.mainTitle}>
            Fair Prices for Farmers, Fresh Harvests for Buyers
          </Text>

          <Text style={styles.subtitle}>
            CROPCONNECT bridges Sri Lankan farmers experiencing surplus harvest with verified
            commercial buyers through fair-pricing algorithms to eradicate crop wastage.
          </Text>

          {/* Key Value Cards */}
          <View style={styles.featuresGrid}>
            <View style={styles.featureCard}>
              <View style={[styles.featureIconBox, { backgroundColor: '#EAF6F0' }]}>
                <Ionicons name="time" size={20} color={Colors.primary} />
              </View>
              <View style={styles.featureTextBox}>
                <Text style={styles.featureTitle}>Crop Rescue Alerts</Text>
                <Text style={styles.featureDesc}>
                  Rapid matching for perishable surpluses before spoil.
                </Text>
              </View>
            </View>

            <View style={styles.featureCard}>
              <View style={[styles.featureIconBox, { backgroundColor: '#FEF4E8' }]}>
                <Ionicons name="pricetag" size={20} color={Colors.orangeDark} />
              </View>
              <View style={styles.featureTextBox}>
                <Text style={styles.featureTitle}>Fair-Price Matcher</Text>
                <Text style={styles.featureDesc}>
                  Real-time market intelligence benchmarked across all 25 districts.
                </Text>
              </View>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.buttonContainer}>
            <Button
              title="Get Started"
              variant="primary"
              size="large"
              iconName="arrow-forward"
              iconPosition="right"
              onPress={() => router.push('/register/role-select')}
            />

            <Button
              title="I Already Have an Account"
              variant="outline"
              size="large"
              style={{ marginTop: 12 }}
              onPress={() => router.push('/login')}
            />
          </View>

          {/* Discreet Admin Portal Entrance */}
          <View style={styles.adminAccessRow}>
            <Ionicons name="shield-outline" size={14} color={Colors.textMuted} />
            <Text style={styles.adminAccessLabel}>Agricultural Authority Staff? </Text>
            <TouchableOpacity
              onPress={() => router.push('/admin/login')}
              activeOpacity={0.7}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Text style={styles.adminAccessLink}>Admin Portal</Text>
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
    flexGrow: 1,
    paddingBottom: 24,
  },
  heroBanner: {
    width: '100%',
    backgroundColor: Colors.primary,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    overflow: 'hidden',
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(15, 38, 28, 0.22)',
  },
  heroBadgeContainer: {
    position: 'absolute',
    top: 16,
    alignSelf: 'center',
  },
  badgePill: {
    backgroundColor: 'rgba(23, 77, 55, 0.78)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  badgePillText: {
    color: Colors.white,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  contentSection: {
    paddingHorizontal: 24,
    paddingTop: 24,
    alignItems: 'center',
  },
  greetingBadge: {
    backgroundColor: '#EAF6F0',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBE7DA',
    marginBottom: 12,
  },
  greetingText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.primary,
  },
  mainTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.textDark,
    textAlign: 'center',
    lineHeight: 32,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 24,
    paddingHorizontal: 8,
  },
  featuresGrid: {
    width: '100%',
    gap: 12,
    marginBottom: 28,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 14,
  },
  featureIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureTextBox: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textDark,
    marginBottom: 2,
  },
  featureDesc: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 16,
  },
  buttonContainer: {
    width: '100%',
    marginBottom: 20,
  },
  adminAccessRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  adminAccessLabel: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  adminAccessLink: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary,
    textDecorationLine: 'underline',
  },
});
