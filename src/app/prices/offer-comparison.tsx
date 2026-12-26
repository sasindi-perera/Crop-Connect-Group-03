import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Alert,
  Modal,
  FlatList,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Shadows } from '../../constants/theme';
import { getCropImage } from '../../constants/crops';
import { Header } from '../../components/common/Header';
import { usePrediction } from '../../context/PredictionContext';
import { BuyerOfferEvaluation } from '../../types/prediction';

type FilterMode = 'all' | 'above_market' | 'within_range' | 'below_market';

export default function OfferComparisonScreen() {
  const router = useRouter();
  const { supportedCrops, evaluateBuyerOffers } = usePrediction();
  const [selectedCrop, setSelectedCrop] = useState<string>('Big Onions');
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerQuery, setPickerQuery] = useState('');
  const [evalData, setEvalData] = useState<{
    fairPricePerKg: number;
    highestOffer: number;
    lowestOffer: number;
    averageOffer: number;
    evaluations: BuyerOfferEvaluation[];
  } | null>(null);

  const selectedCropInfo = supportedCrops.find(c => c.name === selectedCrop);

  useEffect(() => {
    let active = true;
    evaluateBuyerOffers(selectedCrop)
      .then(data => {
        if (active) setEvalData(data);
      })
      .catch(() => {
        if (active) Alert.alert('Error', 'Unable to load buyer offers right now.');
      });
    return () => {
      active = false;
    };
  }, [selectedCrop, evaluateBuyerOffers]);

  const filteredOffers = useMemo(() => {
    if (!evalData) return [];
    if (filterMode === 'all') return evalData.evaluations;
    return evalData.evaluations.filter(o => o.evaluation === filterMode);
  }, [evalData, filterMode]);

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

  const countBy = (mode: FilterMode) => {
    if (!evalData) return 0;
    if (mode === 'all') return evalData.evaluations.length;
    return evalData.evaluations.filter(o => o.evaluation === mode).length;
  };

  const getStatusMeta = (evaluation: BuyerOfferEvaluation['evaluation']) => {
    if (evaluation === 'above_market') {
      return { color: '#15803D', label: 'Above estimate' };
    }
    if (evaluation === 'below_market') {
      return { color: '#B42318', label: 'Below estimate' };
    }
    return { color: '#B45309', label: 'In range' };
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header
        title="Compare offers"
        subtitle="See how buyer bids stack up"
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Clean Light Crop Selector Strip */}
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

        {evalData && (
          <>
            {/* Unified Hairline Summary Band */}
            <View style={styles.summaryBand}>
              <View style={styles.summaryPrimaryRow}>
                <View style={styles.summaryMainCell}>
                  <Text style={styles.summaryLabel}>Estimated rate</Text>
                  <Text style={styles.summaryHeroVal}>
                    LKR {evalData.fairPricePerKg}
                    <Text style={styles.summaryHeroUnit}> /kg</Text>
                  </Text>
                </View>

                <View style={styles.summaryDividerV} />

                <View style={styles.summaryMainCell}>
                  <Text style={styles.summaryLabel}>Highest bid</Text>
                  <Text style={[styles.summaryHeroVal, { color: '#15803D' }]}>
                    LKR {evalData.highestOffer}
                    <Text style={styles.summaryHeroUnit}> /kg</Text>
                  </Text>
                </View>
              </View>

              <View style={styles.summarySubRow}>
                <View style={styles.summarySubCell}>
                  <Text style={styles.subMetricLabel}>Average bid</Text>
                  <Text style={styles.subMetricVal}>LKR {evalData.averageOffer}/kg</Text>
                </View>
                <View style={styles.summaryDividerV} />
                <View style={styles.summarySubCell}>
                  <Text style={styles.subMetricLabel}>Lowest bid</Text>
                  <Text style={[styles.subMetricVal, { color: '#B42318' }]}>
                    LKR {evalData.lowestOffer}/kg
                  </Text>
                </View>
              </View>
            </View>

            {/* Underline Filter Tabs */}
            <View style={styles.tabBar}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.tabScroll}
              >
                {([
                  { key: 'all', label: 'All' },
                  { key: 'above_market', label: 'Above' },
                  { key: 'within_range', label: 'In range' },
                  { key: 'below_market', label: 'Below' },
                ] as { key: FilterMode; label: string }[]).map(tab => {
                  const active = filterMode === tab.key;
                  const count = countBy(tab.key);
                  return (
                    <TouchableOpacity
                      key={tab.key}
                      style={[styles.tabItem, active && styles.tabItemActive]}
                      onPress={() => setFilterMode(tab.key)}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
                        {tab.label}
                      </Text>
                      <Text style={[styles.tabCount, active && styles.tabCountActive]}>
                        {count}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>

            {/* Flat Edge-to-Edge Offer Rows */}
            {filteredOffers.length > 0 ? (
              <View style={styles.flatList}>
                {filteredOffers.map((offer, idx) => {
                  const meta = getStatusMeta(offer.evaluation);
                  const isLast = idx === filteredOffers.length - 1;
                  const isPos = offer.differenceLkr >= 0;

                  return (
                    <View
                      key={offer.offerId}
                      style={[styles.offerRow, !isLast && styles.offerRowBorder]}
                    >
                      {/* Header line */}
                      <View style={styles.offerTop}>
                        <View style={{ flex: 1, paddingRight: 10 }}>
                          <Text style={styles.buyerName} numberOfLines={1}>
                            {offer.buyerName}
                          </Text>
                          <Text style={styles.buyerMeta} numberOfLines={1}>
                            {offer.buyerLocation} · {offer.requestedQuantityKg.toLocaleString()} kg
                          </Text>
                        </View>

                        <View style={styles.offerPriceCol}>
                          <Text style={styles.offerPrice}>LKR {offer.offeredPricePerKg}</Text>
                          <Text
                            style={[
                              styles.offerDiff,
                              { color: isPos ? '#15803D' : '#B42318' },
                            ]}
                          >
                            {isPos ? '+' : ''}{offer.differenceLkr}/kg ({isPos ? '+' : ''}{offer.differencePercent}%)
                          </Text>
                        </View>
                      </View>

                      {/* Status dot + note */}
                      <View style={styles.statusLine}>
                        <View style={[styles.statusDot, { backgroundColor: meta.color }]} />
                        <Text style={[styles.statusText, { color: meta.color }]}>
                          {meta.label}
                        </Text>
                        {offer.notes ? (
                          <Text style={styles.noteInline} numberOfLines={1}>
                            · {offer.notes}
                          </Text>
                        ) : null}
                      </View>

                      {/* Actions */}
                      <View style={styles.actionRow}>
                        <TouchableOpacity
                          style={styles.secondaryBtn}
                          onPress={() => router.push('/(farmer)/offers' as any)}
                          activeOpacity={0.7}
                        >
                          <Text style={styles.secondaryBtnText}>Open inbox</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.primaryBtn}
                          onPress={() => {
                            Alert.alert(
                              'Call buyer',
                              `Call ${offer.buyerName} about their LKR ${offer.offeredPricePerKg}/kg offer?`,
                              [
                                { text: 'Cancel', style: 'cancel' },
                                {
                                  text: 'Call',
                                  onPress: () => Linking.openURL('tel:+94771234567'),
                                },
                              ]
                            );
                          }}
                          activeOpacity={0.75}
                        >
                          <Ionicons name="call-outline" size={14} color={Colors.white} />
                          <Text style={styles.primaryBtnText}>Call</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })}
              </View>
            ) : (
              <View style={styles.emptyBox}>
                <Ionicons name="pricetags-outline" size={28} color={Colors.textMuted} />
                <Text style={styles.emptyTitle}>No offers in this view</Text>
                <Text style={styles.emptySub}>
                  Switch tabs above or choose another crop.
                </Text>
              </View>
            )}

            <Text style={styles.footnote}>
              CropConnect never accepts or rejects offers automatically. Labels compare each bid against the demo reference estimate for {selectedCrop}.
            </Text>
          </>
        )}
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
                    setFilterMode('all');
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
  summaryBand: {
    backgroundColor: Colors.white,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.border,
    marginBottom: 14,
  },
  summaryPrimaryRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    paddingVertical: 15,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  summaryMainCell: {
    flex: 1,
    paddingHorizontal: 18,
  },
  summaryDividerV: {
    width: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
  },
  summaryLabel: {
    fontSize: 12,
    color: Colors.textMuted,
    fontWeight: '500',
    marginBottom: 3,
  },
  summaryHeroVal: {
    fontSize: 21,
    fontWeight: '700',
    color: Colors.primary,
    fontVariant: ['tabular-nums'],
  },
  summaryHeroUnit: {
    fontSize: 12.5,
    fontWeight: '500',
    color: Colors.textSecondary,
  },
  summarySubRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    paddingVertical: 11,
    backgroundColor: '#FCFDFB',
  },
  summarySubCell: {
    flex: 1,
    paddingHorizontal: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  subMetricLabel: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  subMetricVal: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textDark,
    fontVariant: ['tabular-nums'],
  },
  tabBar: {
    backgroundColor: Colors.white,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.border,
  },
  tabScroll: {
    paddingHorizontal: 18,
    gap: 22,
  },
  tabItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 11,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabItemActive: {
    borderBottomColor: Colors.primary,
  },
  tabLabel: {
    fontSize: 13.5,
    fontWeight: '500',
    color: Colors.textSecondary,
  },
  tabLabelActive: {
    fontWeight: '700',
    color: Colors.textDark,
  },
  tabCount: {
    fontSize: 11.5,
    fontWeight: '500',
    color: Colors.textMuted,
  },
  tabCountActive: {
    color: Colors.primary,
    fontWeight: '600',
  },
  flatList: {
    backgroundColor: Colors.white,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  offerRow: {
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  offerRowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  offerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  buyerName: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textDark,
  },
  buyerMeta: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  offerPriceCol: {
    alignItems: 'flex-end',
  },
  offerPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textDark,
    fontVariant: ['tabular-nums'],
  },
  offerDiff: {
    fontSize: 11.5,
    fontWeight: '600',
    marginTop: 1,
    fontVariant: ['tabular-nums'],
  },
  statusLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 8,
    marginBottom: 11,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  noteInline: {
    flex: 1,
    fontSize: 12,
    color: Colors.textMuted,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  secondaryBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#D5DDD3',
    backgroundColor: Colors.white,
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.textDark,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: Colors.primary,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 18,
  },
  primaryBtnText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.white,
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 44,
    paddingHorizontal: 20,
    gap: 5,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textDark,
    marginTop: 4,
  },
  emptySub: {
    fontSize: 12.5,
    color: Colors.textMuted,
    textAlign: 'center',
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
