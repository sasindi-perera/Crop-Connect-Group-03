import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Shadows } from '../../constants/theme';
import { getCropImage } from '../../constants/crops';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { SelectModal } from '../../components/common/SelectModal';
import { SRI_LANKAN_DISTRICTS } from '../../constants/districts';
import { usePrediction } from '../../context/PredictionContext';
import { CropQualityGrade, PredictionResult } from '../../types/prediction';

export default function AIFairPriceScreen() {
  const router = useRouter();
  const {
    supportedCrops,
    activePrediction,
    isPredicting,
    predictFairPrice,
    predictionHistory,
    priceAlerts,
  } = usePrediction();

  // Form State
  const [selectedCrop, setSelectedCrop] = useState<string>('Big Onions');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('Matale');
  const [quantity, setQuantity] = useState<string>('1500');
  const [quality, setQuality] = useState<CropQualityGrade>('Good');
  const [harvestDate, setHarvestDate] = useState<string>('In 3 Days');
  const [result, setResult] = useState<PredictionResult | null>(activePrediction);

  // Crop options for SelectModal
  const cropOptions = supportedCrops.map(c => ({
    label: `${c.name} (${c.sinhalaName})`,
    value: c.name,
    subtitle: `${c.category} • Base LKR ${c.baselinePriceLkr}/kg`,
  }));

  // District options
  const districtOptions = SRI_LANKAN_DISTRICTS.map(d => ({
    label: d.name,
    value: d.name,
    subtitle: `${d.sinhalaName} • ${d.province} Province`,
  }));

  // Run initial prediction if none is loaded
  useEffect(() => {
    if (!result) {
      predictFairPrice({
        cropName: 'Big Onions',
        district: 'Matale',
        quantityKg: 1500,
        quality: 'Good',
        harvestDate: '2026-11-26',
      }).then(res => setResult(res));
    }
  }, []);

  const handleCalculate = async () => {
    const qty = parseInt(quantity, 10);
    if (isNaN(qty) || qty <= 0) {
      Alert.alert('Validation Error', 'Please enter a valid harvest quantity in kg.');
      return;
    }

    try {
      const res = await predictFairPrice({
        cropName: selectedCrop,
        district: selectedDistrict,
        quantityKg: qty,
        quality,
        harvestDate: harvestDate,
      });
      setResult(res);
    } catch {
      Alert.alert('Error', 'Unable to calculate price prediction. Please retry.');
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Prices</Text>

        <View style={styles.headerActionRow}>
          <TouchableOpacity
            style={styles.headerIconBtn}
            onPress={() => router.push('/prices/alerts' as any)}
            activeOpacity={0.7}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          >
            <Ionicons name="notifications-outline" size={19} color={Colors.textDark} />
            {priceAlerts.some(a => a.isTriggered) && <View style={styles.alertDot} />}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.headerIconBtn}
            onPress={() => router.push('/prices/prediction-history' as any)}
            activeOpacity={0.7}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          >
            <Ionicons name="time-outline" size={19} color={Colors.textDark} />
            {predictionHistory.length > 0 && (
              <View style={styles.badgeSmall}>
                <Text style={styles.badgeSmallText}>{predictionHistory.length}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Quick Tools Horizontal Strip */}
      <View style={styles.toolBar}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.toolScroll}
        >
          <TouchableOpacity
            style={styles.toolPill}
            onPress={() => router.push('/prices/district-comparison' as any)}
            activeOpacity={0.7}
          >
            <Ionicons name="git-compare-outline" size={14} color={Colors.primary} />
            <Text style={styles.toolPillText}>Districts</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.toolPill}
            onPress={() => router.push('/prices/offer-comparison' as any)}
            activeOpacity={0.7}
          >
            <Ionicons name="pricetags-outline" size={14} color={Colors.primary} />
            <Text style={styles.toolPillText}>Offers</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.toolPill}
            onPress={() => router.push('/prices/history' as any)}
            activeOpacity={0.7}
          >
            <Ionicons name="trending-up-outline" size={14} color={Colors.primary} />
            <Text style={styles.toolPillText}>Trends</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.toolPill}
            onPress={() => router.push('/prices/alerts' as any)}
            activeOpacity={0.7}
          >
            <Ionicons name="notifications-outline" size={14} color={Colors.primary} />
            <Text style={styles.toolPillText}>
              Alerts{priceAlerts.length > 0 ? ` (${priceAlerts.length})` : ''}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Lead Estimate Snapshot */}
          {result && (
            <View style={[styles.snapshotCard, Shadows.small]}>
              <View style={styles.snapshotTopRow}>
                <Image
                  source={{ uri: getCropImage(result.cropName) }}
                  style={styles.snapshotCropImg}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.snapshotCropName} numberOfLines={1}>
                    {result.cropName}
                  </Text>
                  <Text style={styles.snapshotDate}>
                    {result.district} · {result.quality} grade
                  </Text>
                </View>

                <View
                  style={[
                    styles.trendBadge,
                    {
                      backgroundColor:
                        result.trend === 'increasing'
                          ? '#EAF6F0'
                          : result.trend === 'decreasing'
                          ? '#FEF2F2'
                          : '#FEF3C7',
                    },
                  ]}
                >
                  <Ionicons
                    name={
                      result.trend === 'increasing'
                        ? 'arrow-up'
                        : result.trend === 'decreasing'
                        ? 'arrow-down'
                        : 'remove'
                    }
                    size={12}
                    color={
                      result.trend === 'increasing'
                        ? '#15803D'
                        : result.trend === 'decreasing'
                        ? '#B91C1C'
                        : '#B45309'
                    }
                  />
                  <Text
                    style={[
                      styles.trendText,
                      {
                        color:
                          result.trend === 'increasing'
                            ? '#15803D'
                            : result.trend === 'decreasing'
                            ? '#B91C1C'
                            : '#B45309',
                      },
                    ]}
                  >
                    {result.trendPercentage}%
                  </Text>
                </View>
              </View>

              <View style={styles.snapshotPriceRow}>
                <View>
                  <Text style={styles.snapshotPriceLabel}>Estimated fair rate</Text>
                  <Text style={styles.snapshotPriceVal}>
                    LKR {result.estimatedPricePerKg}
                    <Text style={styles.snapshotPriceUnit}> /kg</Text>
                  </Text>
                </View>

                <View style={styles.snapshotRangeBox}>
                  <Text style={styles.snapshotRangeLabel}>
                    {result.quantityKg.toLocaleString()} kg batch
                  </Text>
                  <Text style={styles.snapshotTotalVal}>
                    LKR {result.estimatedTotalValue.toLocaleString()}
                  </Text>
                </View>
              </View>

              {/* Dynamic Range Bar */}
              <View style={styles.rangeBarContainer}>
                <View style={styles.rangeTrack}>
                  <View
                    style={[
                      styles.rangeThumb,
                      {
                        left: `${Math.min(
                          92,
                          Math.max(
                            8,
                            result.maxExpectedPrice > result.minExpectedPrice
                              ? ((result.estimatedPricePerKg - result.minExpectedPrice) /
                                  (result.maxExpectedPrice - result.minExpectedPrice)) *
                                  100
                              : 50
                          )
                        )}%`,
                      },
                    ]}
                  />
                </View>
                <View style={styles.rangeLabelsRow}>
                  <Text style={styles.rangeLabelText}>Min {result.minExpectedPrice}</Text>
                  <Text style={styles.rangeLabelCenter}>
                    Suggest {result.suggestedSellingPrice}/kg
                  </Text>
                  <Text style={styles.rangeLabelText}>Max {result.maxExpectedPrice}</Text>
                </View>
              </View>

              <Text style={styles.estimateNote}>
                Rule-based estimate from demo & reference wholesale rates — not a guaranteed selling price.
              </Text>
            </View>
          )}

          {/* Calculator Form */}
          <View style={[styles.formCard, Shadows.small]}>
            <Text style={styles.formTitle}>Check another lot</Text>

            <SelectModal
              label="Crop"
              value={selectedCrop}
              options={cropOptions}
              onSelect={setSelectedCrop}
              iconName="leaf-outline"
            />

            <SelectModal
              label="District"
              value={selectedDistrict}
              options={districtOptions}
              onSelect={setSelectedDistrict}
              iconName="location-outline"
            />

            <Input
              label="Quantity (kg)"
              placeholder="e.g. 1500"
              value={quantity}
              onChangeText={setQuantity}
              keyboardType="numeric"
              iconName="cube-outline"
            />

            <View style={styles.chipsRow}>
              {['500', '1000', '2500', '5000'].map(chip => (
                <TouchableOpacity
                  key={chip}
                  style={[styles.chipBtn, quantity === chip && styles.chipBtnActive]}
                  onPress={() => setQuantity(chip)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.chipText, quantity === chip && styles.chipTextActive]}>
                    {parseInt(chip, 10).toLocaleString()} kg
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Clean Segmented Quality Control */}
            <Text style={styles.fieldLabel}>Quality grade</Text>
            <View style={styles.segmentedTrack}>
              {(['Standard', 'Good', 'Premium'] as CropQualityGrade[]).map(q => {
                const isSelected = quality === q;
                const hint = q === 'Premium' ? '+18%' : q === 'Good' ? '+8%' : 'Base';
                return (
                  <TouchableOpacity
                    key={q}
                    style={[styles.segmentBtn, isSelected && styles.segmentBtnActive]}
                    onPress={() => setQuality(q)}
                    activeOpacity={0.75}
                  >
                    <Text style={[styles.segmentText, isSelected && styles.segmentTextActive]}>
                      {q}
                    </Text>
                    <Text style={[styles.segmentHint, isSelected && styles.segmentHintActive]}>
                      {hint}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Harvest Date */}
            <Text style={styles.fieldLabel}>When harvesting</Text>
            <View style={styles.chipsRow}>
              {['Today', 'In 3 Days', 'Next Week', 'In 2 Weeks'].map(d => (
                <TouchableOpacity
                  key={d}
                  style={[styles.chipBtn, harvestDate === d && styles.chipBtnActive]}
                  onPress={() => setHarvestDate(d)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.chipText, harvestDate === d && styles.chipTextActive]}>
                    {d}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Button
              title="Update estimate"
              variant="primary"
              size="large"
              isLoading={isPredicting}
              onPress={handleCalculate}
              style={{ marginTop: 12 }}
            />
          </View>

          {/* Breakdown of Estimate Factors */}
          {result && result.factors.length > 0 && (
            <View style={[styles.breakdownCard, Shadows.small]}>
              <Text style={styles.breakdownTitle}>What shaped this estimate</Text>
              {result.factors.map((factor, idx) => (
                <View
                  key={idx}
                  style={[
                    styles.factorRow,
                    idx === result.factors.length - 1 && { borderBottomWidth: 0, paddingBottom: 0 },
                  ]}
                >
                  <View style={{ flex: 1, paddingRight: 10 }}>
                    <Text style={styles.factorName}>{factor.name}</Text>
                    <Text style={styles.factorDesc}>{factor.description}</Text>
                  </View>
                  <Text
                    style={[
                      styles.factorMultiplier,
                      factor.impact === 'positive' && { color: '#15803D' },
                      factor.impact === 'negative' && { color: '#B42318' },
                    ]}
                  >
                    {factor.multiplierText}
                  </Text>
                </View>
              ))}
              <Text style={styles.sourceText}>
                {result.confidenceIndicator} · {result.sourceBaseline}
              </Text>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 10,
    backgroundColor: Colors.white,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.textDark,
    letterSpacing: -0.3,
  },
  headerActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  alertDot: {
    position: 'absolute',
    top: 7,
    right: 7,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#B42318',
  },
  badgeSmall: {
    position: 'absolute',
    top: 3,
    right: 3,
    backgroundColor: Colors.primary,
    borderRadius: 8,
    minWidth: 15,
    paddingHorizontal: 3,
    paddingVertical: 1,
    alignItems: 'center',
  },
  badgeSmallText: {
    fontSize: 9,
    fontWeight: '700',
    color: Colors.white,
  },
  toolBar: {
    backgroundColor: Colors.white,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.border,
    paddingVertical: 9,
  },
  toolScroll: {
    paddingHorizontal: 18,
    gap: 8,
  },
  toolPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  toolPillText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.textDark,
  },
  scrollContent: {
    padding: 18,
    paddingBottom: 40,
    gap: 14,
  },
  snapshotCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 15,
  },
  snapshotTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  snapshotCropImg: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: '#EEF2EC',
  },
  snapshotCropName: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textDark,
  },
  snapshotDate: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  trendText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  snapshotPriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
    paddingTop: 12,
  },
  snapshotPriceLabel: {
    fontSize: 12,
    color: Colors.textMuted,
    marginBottom: 2,
  },
  snapshotPriceVal: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.primary,
    letterSpacing: -0.4,
  },
  snapshotPriceUnit: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.textSecondary,
  },
  snapshotRangeBox: {
    alignItems: 'flex-end',
  },
  snapshotRangeLabel: {
    fontSize: 11.5,
    color: Colors.textMuted,
    marginBottom: 2,
  },
  snapshotTotalVal: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textDark,
  },
  rangeBarContainer: {
    marginTop: 14,
  },
  rangeTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E5EAE3',
    position: 'relative',
    justifyContent: 'center',
    marginBottom: 6,
  },
  rangeThumb: {
    position: 'absolute',
    marginLeft: -6,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.primary,
    borderWidth: 2,
    borderColor: Colors.white,
  },
  rangeLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  rangeLabelText: {
    fontSize: 11.5,
    color: Colors.textMuted,
  },
  rangeLabelCenter: {
    fontSize: 11.5,
    color: Colors.primary,
    fontWeight: '600',
  },
  estimateNote: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
    fontSize: 11.5,
    color: Colors.textMuted,
    lineHeight: 16,
  },
  formCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 16,
  },
  formTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    color: Colors.textDark,
    marginBottom: 12,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textDark,
    marginTop: 10,
    marginBottom: 7,
  },
  chipsRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
    marginBottom: 6,
  },
  chipBtn: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipBtnActive: {
    backgroundColor: Colors.textDark,
    borderColor: Colors.textDark,
  },
  chipText: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  chipTextActive: {
    color: Colors.white,
    fontWeight: '600',
  },
  segmentedTrack: {
    flexDirection: 'row',
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    padding: 3,
    marginBottom: 6,
  },
  segmentBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 7,
  },
  segmentBtnActive: {
    backgroundColor: Colors.white,
    ...Shadows.small,
  },
  segmentText: {
    fontSize: 12.5,
    fontWeight: '500',
    color: Colors.textSecondary,
  },
  segmentTextActive: {
    fontWeight: '700',
    color: Colors.textDark,
  },
  segmentHint: {
    fontSize: 10.5,
    color: Colors.textMuted,
    marginTop: 1,
  },
  segmentHintActive: {
    color: Colors.primary,
    fontWeight: '600',
  },
  breakdownCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 16,
  },
  breakdownTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textDark,
    marginBottom: 8,
  },
  factorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 9,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  factorName: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textDark,
  },
  factorDesc: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
    lineHeight: 17,
  },
  factorMultiplier: {
    fontSize: 12.5,
    fontWeight: '700',
    color: Colors.textDark,
  },
  sourceText: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
    fontSize: 11.5,
    color: Colors.textMuted,
    lineHeight: 16,
  },
});
