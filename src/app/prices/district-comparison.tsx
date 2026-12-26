import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  FlatList,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Shadows } from '../../constants/theme';
import { getCropImage } from '../../constants/crops';
import { Header } from '../../components/common/Header';
import { usePrediction } from '../../context/PredictionContext';

type SortMode = 'highest' | 'lowest' | 'name';

export default function DistrictComparisonScreen() {
  const { supportedCrops, getDistrictComparisons } = usePrediction();
  const [selectedCrop, setSelectedCrop] = useState<string>('Big Onions');
  const [sortMode, setSortMode] = useState<SortMode>('highest');
  const [batchKg, setBatchKg] = useState<number>(500);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerQuery, setPickerQuery] = useState('');

  const selectedCropInfo = supportedCrops.find(c => c.name === selectedCrop);
  const rawRecords = useMemo(
    () => getDistrictComparisons(selectedCrop),
    [selectedCrop, getDistrictComparisons]
  );

  const highest = rawRecords.find(r => r.isHighestPrice) || rawRecords[0];
  const lowest =
    rawRecords.find(r => r.isLowestPrice) || rawRecords[rawRecords.length - 1];

  const sortedRecords = useMemo(() => {
    const copy = [...rawRecords];
    if (sortMode === 'lowest') {
      return copy.sort((a, b) => a.avgPricePerKg - b.avgPricePerKg);
    }
    if (sortMode === 'name') {
      return copy.sort((a, b) => a.district.localeCompare(b.district));
    }
    return copy.sort((a, b) => b.avgPricePerKg - a.avgPricePerKg);
  }, [rawRecords, sortMode]);

  const topSix = useMemo(() => {
    const byHigh = [...rawRecords].sort((a, b) => b.avgPricePerKg - a.avgPricePerKg);
    return byHigh.slice(0, 6);
  }, [rawRecords]);

  const priceSpread = highest && lowest ? highest.avgPricePerKg - lowest.avgPricePerKg : 0;
  const freightPerKg = 15;
  const netGainPerKg = Math.max(0, priceSpread - freightPerKg);
  const netBatchGain = netGainPerKg * batchKg;

  const filteredCrops = useMemo(() => {
    const q = pickerQuery.trim().toLowerCase();
    if (!q) return supportedCrops;
    return supportedCrops.filter(
      c =>
        c.name.toLowerCase().includes(q) ||
        c.sinhalaName.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
    );
  }, [supportedCrops, pickerQuery]);

  const chartMax = topSix[0]?.avgPricePerKg || 300;
  const chartMin = (lowest?.avgPricePerKg || 150) * 0.78;
  const chartRange = Math.max(1, chartMax - chartMin);

  const formatShortDistrict = (name: string) =>
    name.length > 7 ? `${name.slice(0, 6)}.` : name;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header
        title="District prices"
        subtitle="Where to get the best wholesale rate"
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Selected Crop Strip — clean light layout */}
        <TouchableOpacity
          style={[styles.cropSelectorCard, Shadows.small]}
          onPress={() => setPickerOpen(true)}
          activeOpacity={0.75}
        >
          <Image
            source={{ uri: getCropImage(selectedCrop) }}
            style={styles.selectedCropImg}
          />
          <View style={styles.selectedCropBody}>
            <Text style={styles.selectedCropName} numberOfLines={1}>
              {selectedCrop}
            </Text>
            <Text style={styles.selectedCropMeta} numberOfLines={1}>
              {selectedCropInfo?.sinhalaName ? `${selectedCropInfo.sinhalaName} · ` : ''}
              {selectedCropInfo?.category || 'Produce'}
            </Text>
          </View>
          <View style={styles.changeBtn}>
            <Text style={styles.changeBtnText}>Change</Text>
            <Ionicons name="chevron-down" size={14} color={Colors.primary} />
          </View>
        </TouchableOpacity>

        {/* Top 6 Column Chart */}
        <View style={styles.chartSection}>
          <View style={styles.chartHeader}>
            <View>
              <Text style={styles.sectionTitle}>Top 6 markets</Text>
              <Text style={styles.sectionSub}>Average LKR per kg (demo data)</Text>
            </View>
            <Text style={styles.gapTag}>Gap: LKR {priceSpread}</Text>
          </View>

          <View style={styles.chartArea}>
            {topSix.map((item, idx) => {
              const barPct = Math.min(
                100,
                Math.max(24, Math.round(((item.avgPricePerKg - chartMin) / chartRange) * 100))
              );
              const isTop = idx === 0;
              return (
                <View key={item.district} style={styles.barCol}>
                  <Text style={[styles.barValue, isTop && styles.barValueTop]}>
                    {item.avgPricePerKg}
                  </Text>
                  <View style={styles.barSlot}>
                    <View
                      style={[
                        styles.barPillar,
                        { height: `${barPct}%` },
                        isTop ? styles.barPillarTop : styles.barPillarNorm,
                      ]}
                    />
                  </View>
                  <Text
                    style={[styles.barLabel, isTop && styles.barLabelTop]}
                    numberOfLines={1}
                  >
                    {formatShortDistrict(item.district)}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Practical Net-After-Transport Calculator */}
        <View style={styles.calcStrip}>
          <View style={styles.calcTop}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={styles.calcTitle}>
                {lowest?.district} → {highest?.district}
              </Text>
              <Text style={styles.calcSub}>
                Est. extra after ~LKR {freightPerKg}/kg transport
              </Text>
            </View>
            <Text style={styles.calcGain}>
              +LKR {netBatchGain.toLocaleString()}
            </Text>
          </View>

          <View style={styles.batchRow}>
            {[100, 500, 1000, 2000].map(kg => {
              const active = batchKg === kg;
              return (
                <TouchableOpacity
                  key={kg}
                  style={[styles.batchPill, active && styles.batchPillActive]}
                  onPress={() => setBatchKg(kg)}
                  activeOpacity={0.75}
                >
                  <Text style={[styles.batchPillText, active && styles.batchPillTextActive]}>
                    {kg >= 1000 ? `${kg / 1000} t` : `${kg} kg`}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Sort Control Row */}
        <View style={styles.listHeaderRow}>
          <Text style={styles.listHeading}>
            All {sortedRecords.length} districts
          </Text>
          <View style={styles.sortSegment}>
            {([
              { key: 'highest', label: 'High' },
              { key: 'lowest', label: 'Low' },
              { key: 'name', label: 'A–Z' },
            ] as { key: SortMode; label: string }[]).map(opt => {
              const active = sortMode === opt.key;
              return (
                <TouchableOpacity
                  key={opt.key}
                  style={[styles.sortTab, active && styles.sortTabActive]}
                  onPress={() => setSortMode(opt.key)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.sortTabText, active && styles.sortTabTextActive]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Edge-to-Edge Flat Comparison Table */}
        <View style={styles.flatTable}>
          {sortedRecords.map((item, idx) => {
            const diffFromLowest = lowest ? item.avgPricePerKg - lowest.avgPricePerKg : 0;
            const isLast = idx === sortedRecords.length - 1;
            const isHigh = item.isHighestPrice;
            const isLow = item.isLowestPrice;

            return (
              <View
                key={item.district}
                style={[styles.tableRow, !isLast && styles.tableRowBorder]}
              >
                <View style={styles.rowLeft}>
                  <Text style={styles.districtText} numberOfLines={1}>
                    {item.district}
                    {isHigh ? '  ★' : ''}
                  </Text>
                  <Text style={styles.marketText} numberOfLines={1}>
                    {item.marketCentre}
                  </Text>
                </View>

                <View style={styles.rowMiddle}>
                  <Text style={styles.rangeLabel}>
                    {item.minPricePerKg}–{item.maxPricePerKg}
                  </Text>
                </View>

                <View style={styles.rowRight}>
                  <Text style={[styles.priceText, isHigh && styles.priceTextHigh]}>
                    LKR {item.avgPricePerKg}
                  </Text>
                  <Text
                    style={[
                      styles.diffText,
                      isLow && styles.diffTextLow,
                      isHigh && styles.diffTextHigh,
                    ]}
                  >
                    {isLow ? 'Lowest' : `+${diffFromLowest}/kg`}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        <Text style={styles.footnote}>
          Prices are demonstration reference averages in LKR per kg, not live official market rates.
        </Text>
      </ScrollView>

      {/* Crop Picker Modal with Real Photos */}
      <Modal
        visible={pickerOpen}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setPickerOpen(false)}
      >
        <SafeAreaView style={styles.modalSafe}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Choose crop</Text>
            <TouchableOpacity
              onPress={() => {
                setPickerOpen(false);
                setPickerQuery('');
              }}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="close" size={24} color={Colors.textDark} />
            </TouchableOpacity>
          </View>

          <View style={styles.modalSearchWrap}>
            <View style={styles.modalSearchBox}>
              <Ionicons name="search-outline" size={16} color={Colors.textMuted} />
              <TextInput
                style={styles.modalSearchInput}
                placeholder="Search crop name or category"
                placeholderTextColor={Colors.textMuted}
                value={pickerQuery}
                onChangeText={setPickerQuery}
                autoCorrect={false}
              />
              {pickerQuery ? (
                <TouchableOpacity onPress={() => setPickerQuery('')}>
                  <Ionicons name="close-circle" size={16} color={Colors.textMuted} />
                </TouchableOpacity>
              ) : null}
            </View>
          </View>

          <FlatList
            data={filteredCrops}
            keyExtractor={item => item.name}
            contentContainerStyle={styles.modalList}
            renderItem={({ item }) => {
              const active = item.name === selectedCrop;
              return (
                <TouchableOpacity
                  style={[styles.modalRow, active && styles.modalRowActive]}
                  onPress={() => {
                    setSelectedCrop(item.name);
                    setPickerOpen(false);
                    setPickerQuery('');
                  }}
                  activeOpacity={0.75}
                >
                  <Image
                    source={{ uri: getCropImage(item.name) }}
                    style={styles.modalCropImg}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.modalCropName}>{item.name}</Text>
                    <Text style={styles.modalCropMeta}>
                      {item.sinhalaName} · {item.category}
                    </Text>
                  </View>
                  <Text style={styles.modalCropBase}>LKR {item.baselinePriceLkr}</Text>
                  {active && (
                    <Ionicons
                      name="checkmark-circle"
                      size={18}
                      color={Colors.primary}
                      style={{ marginLeft: 8 }}
                    />
                  )}
                </TouchableOpacity>
              );
            }}
          />
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingTop: 14,
    paddingBottom: 40,
  },
  cropSelectorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    marginHorizontal: 18,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 10,
    gap: 12,
    marginBottom: 14,
  },
  selectedCropImg: {
    width: 54,
    height: 54,
    borderRadius: 10,
    backgroundColor: '#EEF2EC',
  },
  selectedCropBody: {
    flex: 1,
  },
  selectedCropName: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.textDark,
  },
  selectedCropMeta: {
    fontSize: 12.5,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  changeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  changeBtnText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.primary,
  },
  chartSection: {
    backgroundColor: Colors.white,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.border,
    paddingHorizontal: 18,
    paddingVertical: 16,
    marginBottom: 12,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    color: Colors.textDark,
  },
  sectionSub: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
  gapTag: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primary,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  chartArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 152,
    gap: 8,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
    justifyContent: 'flex-end',
  },
  barValue: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: 5,
    fontVariant: ['tabular-nums'],
  },
  barValueTop: {
    color: Colors.primary,
    fontWeight: '700',
  },
  barSlot: {
    width: '72%',
    height: 102,
    backgroundColor: '#F1F4F0',
    borderRadius: 6,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barPillar: {
    width: '100%',
    borderRadius: 6,
  },
  barPillarTop: {
    backgroundColor: Colors.primary,
  },
  barPillarNorm: {
    backgroundColor: '#8FB09C',
  },
  barLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 6,
    fontWeight: '500',
  },
  barLabelTop: {
    color: Colors.textDark,
    fontWeight: '700',
  },
  calcStrip: {
    backgroundColor: Colors.white,
    marginHorizontal: 18,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 14,
    marginBottom: 18,
  },
  calcTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  calcTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textDark,
  },
  calcSub: {
    fontSize: 11.5,
    color: Colors.textMuted,
    marginTop: 1,
  },
  calcGain: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.primary,
    fontVariant: ['tabular-nums'],
  },
  batchRow: {
    flexDirection: 'row',
    gap: 8,
  },
  batchPill: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
    alignItems: 'center',
  },
  batchPillActive: {
    backgroundColor: Colors.textDark,
    borderColor: Colors.textDark,
  },
  batchPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  batchPillTextActive: {
    color: Colors.white,
  },
  listHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    marginBottom: 10,
  },
  listHeading: {
    fontSize: 15.5,
    fontWeight: '700',
    color: Colors.textDark,
  },
  sortSegment: {
    flexDirection: 'row',
    backgroundColor: '#ECEFE9',
    borderRadius: 8,
    padding: 2,
  },
  sortTab: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 6,
  },
  sortTabActive: {
    backgroundColor: Colors.white,
    ...Shadows.small,
  },
  sortTabText: {
    fontSize: 12,
    fontWeight: '500',
    color: Colors.textSecondary,
  },
  sortTabTextActive: {
    color: Colors.textDark,
    fontWeight: '700',
  },
  flatTable: {
    backgroundColor: Colors.white,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.border,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  tableRowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  rowLeft: {
    flex: 1.4,
    paddingRight: 8,
  },
  districtText: {
    fontSize: 14.5,
    fontWeight: '600',
    color: Colors.textDark,
  },
  marketText: {
    fontSize: 11.5,
    color: Colors.textMuted,
    marginTop: 1,
  },
  rowMiddle: {
    width: 72,
    alignItems: 'flex-end',
    paddingRight: 8,
  },
  rangeLabel: {
    fontSize: 11.5,
    color: Colors.textMuted,
    fontVariant: ['tabular-nums'],
  },
  rowRight: {
    width: 76,
    alignItems: 'flex-end',
  },
  priceText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: Colors.textDark,
    fontVariant: ['tabular-nums'],
  },
  priceTextHigh: {
    color: Colors.primary,
  },
  diffText: {
    fontSize: 11,
    fontWeight: '500',
    color: Colors.textSecondary,
    marginTop: 1,
    fontVariant: ['tabular-nums'],
  },
  diffTextHigh: {
    color: '#15803D',
    fontWeight: '600',
  },
  diffTextLow: {
    color: '#B45309',
    fontWeight: '600',
  },
  footnote: {
    fontSize: 11.5,
    color: Colors.textMuted,
    lineHeight: 16,
    paddingHorizontal: 18,
    marginTop: 12,
  },
  // Modal styles
  modalSafe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 14,
    backgroundColor: Colors.white,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textDark,
  },
  modalSearchWrap: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    backgroundColor: Colors.white,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  modalSearchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 40,
  },
  modalSearchInput: {
    flex: 1,
    fontSize: 14,
    color: Colors.textDark,
  },
  modalList: {
    paddingBottom: 32,
  },
  modalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 11,
    backgroundColor: Colors.white,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
    gap: 12,
  },
  modalRowActive: {
    backgroundColor: '#F3F7F4',
  },
  modalCropImg: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: '#EEF2EC',
  },
  modalCropName: {
    fontSize: 14.5,
    fontWeight: '600',
    color: Colors.textDark,
  },
  modalCropMeta: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 1,
  },
  modalCropBase: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.primary,
    fontVariant: ['tabular-nums'],
  },
});
