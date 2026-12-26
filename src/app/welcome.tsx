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
import { SRI_LANKAN_CROP_CATALOG } from '../constants/crops';

const PREVIEW_CROPS = ['Tomato', 'Big Onion', 'Carrot', 'Banana', 'Rice']
  .map(name => SRI_LANKAN_CROP_CATALOG.find(c => c.name === name))
  .filter((c): c is NonNullable<typeof c> => Boolean(c));

export default function WelcomeScreen() {
  const router = useRouter();
  const { height, width } = useWindowDimensions();
  const heroHeight = Math.min(Math.max(Math.round(height * 0.38), 240), 340);
  const contentMaxWidth = Math.min(width, 560);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.pageFrame, { maxWidth: contentMaxWidth }]}>
          {/* Full-bleed photographic hero */}
          <View style={[styles.hero, { height: heroHeight }]}>
            <Image
              source={require('../../assets/images/hero-agri-network.jpg')}
              style={styles.heroImage}
              resizeMode="cover"
              accessibilityLabel="Sri Lankan farmers harvesting vegetables and paddy"
            />
            <View style={styles.heroShadeTop} />
            <View style={styles.heroShadeBottom} />

            <View style={styles.heroTopBar}>
              <Text style={styles.brandMark}>
                Crop<Text style={styles.brandAccent}>Connect</Text>
              </Text>
              <Text style={styles.countryLabel}>Sri Lanka</Text>
            </View>

            <View style={styles.heroBottomCopy}>
              <Text style={styles.heroGreeting}>ආයුබෝවන් · வணக்கம்</Text>
              <Text style={styles.heroHeadline}>
                Direct from farm gate to market buyer.
              </Text>
            </View>
          </View>

          {/* Main editorial body */}
          <View style={styles.body}>
            <Text style={styles.leadText}>
              List your harvest in minutes, check daily wholesale rates across 19 Economic Centres,
              and trade directly with buyers — no middlemen taking your margin.
            </Text>

            {/* Real produce photo strip */}
            <View style={styles.produceStrip}>
              <View style={styles.avatarRow}>
                {PREVIEW_CROPS.map((crop, idx) => (
                  <Image
                    key={crop.name}
                    source={{ uri: crop.imageUrl }}
                    style={[styles.cropAvatar, idx > 0 && styles.cropAvatarOverlap]}
                    accessibilityLabel={crop.name}
                  />
                ))}
              </View>
              <Text style={styles.produceCaption}>
                28+ local vegetables, fruits &amp; grains tracked across all 25 districts
              </Text>
            </View>

            {/* Quiet hairline-separated highlights */}
            <View style={styles.highlights}>
              <View style={styles.highlightRow}>
                <Ionicons name="pricetag-outline" size={19} color={Colors.primary} />
                <View style={styles.highlightCopy}>
                  <Text style={styles.highlightTitle}>Fair-price benchmarks</Text>
                  <Text style={styles.highlightDesc}>
                    Compare offers against Dambulla, Keppetipola &amp; Peliyagoda rates.
                  </Text>
                </View>
              </View>

              <View style={styles.hairline} />

              <View style={styles.highlightRow}>
                <Ionicons name="location-outline" size={19} color={Colors.primary} />
                <View style={styles.highlightCopy}>
                  <Text style={styles.highlightTitle}>19 registered buying centres</Text>
                  <Text style={styles.highlightDesc}>
                    Find nearby Dedicated Economic Centres and verified bulk buyers.
                  </Text>
                </View>
              </View>

              <View style={styles.hairline} />

              <View style={styles.highlightRow}>
                <Ionicons name="time-outline" size={19} color={Colors.primary} />
                <View style={styles.highlightCopy}>
                  <Text style={styles.highlightTitle}>Move surplus before it spoils</Text>
                  <Text style={styles.highlightDesc}>
                    Flag urgent harvests so supermarkets and processors respond faster.
                  </Text>
                </View>
              </View>
            </View>

            {/* Primary Actions */}
            <View style={styles.actions}>
              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={() => router.push('/register/role-select')}
                activeOpacity={0.86}
                accessibilityRole="button"
              >
                <Text style={styles.primaryBtnText}>Create an account</Text>
                <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.secondaryBtn}
                onPress={() => router.push('/login')}
                activeOpacity={0.78}
                accessibilityRole="button"
              >
                <Text style={styles.secondaryBtnText}>Sign in</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.adminRow}
              onPress={() => router.push('/admin/login')}
              activeOpacity={0.7}
              hitSlop={{ top: 10, bottom: 10, left: 12, right: 12 }}
            >
              <Text style={styles.adminMuted}>Ministry or authority staff? </Text>
              <Text style={styles.adminLink}>Admin sign-in</Text>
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
    backgroundColor: '#FAFBF8',
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    paddingBottom: 28,
  },
  pageFrame: {
    width: '100%',
    flex: 1,
  },
  hero: {
    width: '100%',
    position: 'relative',
    backgroundColor: '#174D37',
    overflow: 'hidden',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroShadeTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 76,
    backgroundColor: 'rgba(10, 28, 20, 0.42)',
  },
  heroShadeBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 118,
    backgroundColor: 'rgba(10, 28, 20, 0.62)',
  },
  heroTopBar: {
    position: 'absolute',
    top: 16,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandMark: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.3,
  },
  brandAccent: {
    color: '#F2B866',
  },
  countryLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.92)',
  },
  heroBottomCopy: {
    position: 'absolute',
    bottom: 18,
    left: 20,
    right: 20,
  },
  heroGreeting: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.85)',
    marginBottom: 4,
  },
  heroHeadline: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 30,
    letterSpacing: -0.4,
  },
  body: {
    paddingHorizontal: 20,
    paddingTop: 22,
  },
  leadText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#3F4F46',
    marginBottom: 18,
  },
  produceStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 22,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cropAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: '#FAFBF8',
    backgroundColor: '#E5EAE3',
  },
  cropAvatarOverlap: {
    marginLeft: -10,
  },
  produceCaption: {
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
    color: '#5B6B62',
    fontWeight: '500',
  },
  highlights: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E3E8E1',
    marginBottom: 24,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    paddingVertical: 14,
  },
  highlightCopy: {
    flex: 1,
  },
  highlightTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#13241B',
    marginBottom: 2,
  },
  highlightDesc: {
    fontSize: 13,
    lineHeight: 18,
    color: '#637169',
  },
  hairline: {
    height: 1,
    backgroundColor: '#E9EEE7',
    marginLeft: 33,
  },
  actions: {
    gap: 10,
    marginBottom: 18,
  },
  primaryBtn: {
    height: 52,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  secondaryBtn: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#C8D3C9',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.primary,
  },
  adminRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 4,
  },
  adminMuted: {
    fontSize: 12,
    color: '#738078',
  },
  adminLink: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary,
    textDecorationLine: 'underline',
  },
});
