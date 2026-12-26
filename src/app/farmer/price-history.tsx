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
import { Colors, Shadows } from '../../constants/theme';
import { Header } from '../../components/common/Header';
import { SelectModal } from '../../components/common/SelectModal';
import { SRI_LANKAN_DISTRICTS } from '../../constants/districts';
import { SRI_LANKAN_CROP_PRESETS } from '../../constants/crops';
import { usePrediction } from '../../context/PredictionContext';

type Timeframe = 'daily' | 'weekly' | 'monthly';

export default function PriceHistoryScreen() {
  const router = useRouter();
  const { getPriceTrends } = usePrediction();
  const [selectedCrop, setSelectedCrop] = useState('Big Onion (ලොකු ළූණු)');
  const [selectedDistrict, setSelectedDistrict] = useState('Anuradhapura');
  const [timeframe, setTimeframe] = useState<Timeframe>('daily');

  const trendResult = getPriceTrends(selectedCrop, selectedDistrict, timeframe);
  const historyPoints = trendResult.points;
  const minPrice = trendResult.lowestPrice;
  const maxPrice = trendResult.highestPrice;
  const avgPrice = trendResult.avgPrice;

  const cropOptions = SRI_LANKAN_CROP_PRESETS.map(p => ({
    label: p.cropName,
    value: p.cropName,
    subtitle: p.category,
  }));

  const districtOptions = SRI_LANKAN_DISTRICTS.map(d => ({
    label: d.name,
    value: d.name,
    subtitle: `${d.sinhalaName} • ${d.tamilName}`,
    meta: d.province,
  }));

  return (
    <SafeAreaView style={styles.container}>
      <Header
        title="Price trends"
        subtitle="Wholesale rate movements by district"
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Shortcut Banner to Comprehensive Price Audit */}
        <TouchableOpacity
          style={styles.auditBanner}
          onPress={() => router.push('/prices/history' as any)}
          activeOpacity={0.8}
        >
          <Ionicons name="documents-outline" size={18} color={Colors.primary} />
          <View style={{ flex: 1 }}>
            <Text style={styles.auditTitle}>View full price records</Text>
            <Text style={styles.auditSub}>
              Searchable market bulletins and sources
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
        </TouchableOpacity>

        {/* Selectors Card */}
        <View style={styles.filterCard}>
          <SelectModal
            label="Selected Crop"
            value={selectedCrop}
            options={cropOptions}
            onSelect={setSelectedCrop}
            iconName="leaf-outline"
          />

          <SelectModal
            label="Economic Center / District"
            value={selectedDistrict}
            options={districtOptions}
            onSelect={setSelectedDistrict}
            iconName="location-outline"
          />

          {/* Timeframe Filter Tabs */}
          <View style={styles.timeframeTabs}>
            {(['daily', 'weekly', 'monthly'] as const).map(tf => {
              const active = timeframe === tf;
              return (
                <TouchableOpacity
                  key={tf}
                  style={[styles.tfTab, active && styles.tfTabActive]}
                  onPress={() => setTimeframe(tf)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.tfTabText, active && styles.tfTabTextActive]}>
                    {tf === 'daily' ? '7 Days' : tf === 'weekly' ? '4 Weeks' : '6 Months'}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* High, Low, Average Stats Grid */}
        <View style={styles.metricsGrid}>
          <View style={[styles.metricCard, { borderTopColor: Colors.secondary }]}>
            <Text style={styles.metricLabel}>Average Price</Text>
            <Text style={styles.metricPrice}>
              LKR {avgPrice} <Text style={styles.metricUnit}>/kg</Text>
            </Text>
            <Text style={styles.metricSub}>Mean benchmark</Text>
          </View>

          <View style={[styles.metricCard, { borderTopColor: Colors.orangeDark }]}>
            <Text style={styles.metricLabel}>Highest Recorded</Text>
            <Text style={[styles.metricPrice, { color: Colors.orangeDark }]}>
              LKR {maxPrice} <Text style={styles.metricUnit}>/kg</Text>
            </Text>
            <Text style={styles.metricSub}>Peak wholesale rate</Text>
          </View>

          <View style={[styles.metricCard, { borderTopColor: Colors.primary }]}>
            <Text style={styles.metricLabel}>Lowest Floor</Text>
            <Text style={[styles.metricPrice, { color: Colors.primary }]}>
              LKR {minPrice} <Text style={styles.metricUnit}>/kg</Text>
            </Text>
            <Text style={styles.metricSub}>Trough harvest rate</Text>
          </View>
        </View>

        {/* Visual Price Trend Chart */}
        <View style={[styles.chartCard, Shadows.card]}>
          <View style={styles.chartHeader}>
            <View>
              <Text style={styles.chartTitle}>Historical Farmgate Price Curve</Text>
              <Text style={styles.chartSub}>
                {selectedCrop} in {selectedDistrict} ({timeframe} view)
              </Text>
            </View>
            <View style={styles.trendBadge}>
              <Ionicons name="trending-up" size={14} color={Colors.secondary} />
              <Text style={styles.trendBadgeText}>+6.8% Upward</Text>
            </View>
          </View>

          {/* Bar Chart Visualization */}
          <View style={styles.barsContainer}>
            {historyPoints.map((point, index) => {
              // Calculate height percentage relative to max price
              const heightPct = Math.round(((point.price - minPrice * 0.7) / (maxPrice - minPrice * 0.7)) * 100);
              const isLatest = index === historyPoints.length - 1;

              return (
                <View key={index} style={styles.barColumn}>
                  <Text style={styles.barPriceText}>{point.price}</Text>

                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        { height: `${Math.max(heightPct, 15)}%` },
                        isLatest && styles.barFillLatest,
                      ]}
                    />
                  </View>

                  <Text style={[styles.barLabelText, isLatest && styles.barLabelLatest]}>
                    {point.label}
                  </Text>
                </View>
              );
            })}
          </View>

          <View style={styles.chartFooter}>
            <Ionicons name="information-circle-outline" size={14} color={Colors.textMuted} />
            <Text style={styles.chartFooterText}>
              Prices in Sri Lankan Rupees (LKR/kg). Indexed daily from regional wholesale centers.
            </Text>
          </View>
        </View>

        {/* Market Insights Box */}
        <View style={styles.insightsCard}>
          <View style={styles.insightHeader}>
            <Ionicons name="bulb-outline" size={18} color={Colors.orangeDark} />
            <Text style={styles.insightTitle}>Market Intelligence Note</Text>
          </View>
          <Text style={styles.insightBody}>
            {selectedCrop} experienced sustained buying demand across {selectedDistrict}.
            Seasonal arrival peak is projected within 10 days, suggesting optimal farmer selling window
            is during the current pricing plateau.
          </Text>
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
    padding: 18,
    paddingBottom: 36,
    gap: 12,
  },
  filterCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  timeframeTabs: {
    flexDirection: 'row',
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 3,
    borderRadius: 10,
    marginTop: 4,
  },
  tfTab: {
    flex: 1,
    paddingVertical: 7,
    alignItems: 'center',
    borderRadius: 7,
  },
  tfTabActive: {
    backgroundColor: Colors.white,
    ...Shadows.small,
  },
  tfTabText: {
    fontSize: 12.5,
    fontWeight: '500',
    color: Colors.textSecondary,
  },
  tfTabTextActive: {
    color: Colors.textDark,
    fontWeight: '700',
  },
  metricsGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  metricCard: {
    flex: 1,
    backgroundColor: Colors.white,
    padding: 11,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: Colors.textMuted,
    marginBottom: 3,
  },
  metricPrice: {
    fontSize: 14.5,
    fontWeight: '700',
    color: Colors.textDark,
  },
  metricUnit: {
    fontSize: 10,
    fontWeight: '400',
    color: Colors.textSecondary,
  },
  metricSub: {
    fontSize: 10,
    color: Colors.textMuted,
    marginTop: 2,
  },
  chartCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 15,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  chartTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.textDark,
  },
  chartSub: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#EAF6F0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  trendBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.secondary,
  },
  barsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 180,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F4EC',
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
    justifyContent: 'flex-end',
  },
  barPriceText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  barTrack: {
    width: 22,
    height: 130,
    backgroundColor: '#F0F4EC',
    borderRadius: 6,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    backgroundColor: '#93C5AA',
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  barFillLatest: {
    backgroundColor: Colors.secondary,
  },
  barLabelText: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.textMuted,
    marginTop: 6,
  },
  barLabelLatest: {
    color: Colors.primary,
    fontWeight: '800',
  },
  chartFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
  },
  chartFooterText: {
    fontSize: 11,
    color: Colors.textMuted,
    flex: 1,
  },
  insightsCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 5,
  },
  insightTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: Colors.textDark,
  },
  insightBody: {
    fontSize: 12.5,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  auditBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 13,
    gap: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  auditTitle: {
    fontSize: 13.5,
    fontWeight: '600',
    color: Colors.textDark,
  },
  auditSub: {
    fontSize: 11.5,
    color: Colors.textSecondary,
    marginTop: 1,
  },
});
