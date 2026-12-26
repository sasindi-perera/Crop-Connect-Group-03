import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Modal,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Shadows } from '../../constants/theme';
import { getCropImage } from '../../constants/crops';
import { Header } from '../../components/common/Header';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { SelectModal } from '../../components/common/SelectModal';
import { SRI_LANKAN_DISTRICTS } from '../../constants/districts';
import { usePrediction } from '../../context/PredictionContext';
import { PriceAlert } from '../../types/prediction';

export default function PriceAlertsScreen() {
  const { supportedCrops, priceAlerts, createPriceAlert, togglePriceAlert, deletePriceAlert } =
    usePrediction();

  // Create Modal State
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedCrop, setSelectedCrop] = useState<string>('Big Onions');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('Matale');
  const [targetPrice, setTargetPrice] = useState<string>('280');
  const [condition, setCondition] = useState<'above' | 'below'>('above');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const cropOptions = supportedCrops.map(c => ({
    label: `${c.name} (${c.sinhalaName})`,
    value: c.name,
    subtitle: `${c.category} • Base LKR ${c.baselinePriceLkr}/kg`,
  }));

  const districtOptions = SRI_LANKAN_DISTRICTS.map(d => ({
    label: d.name,
    value: d.name,
    subtitle: `${d.sinhalaName} • ${d.province} Province`,
  }));

  const handleCreateAlert = async () => {
    const priceNum = parseInt(targetPrice, 10);
    if (isNaN(priceNum) || priceNum <= 0) {
      Alert.alert('Validation Error', 'Please enter a valid target price in LKR.');
      return;
    }

    setIsSubmitting(true);
    try {
      await createPriceAlert({
        cropName: selectedCrop,
        district: selectedDistrict,
        targetPricePerKg: priceNum,
        condition,
        isEnabled: true,
      });
      setModalVisible(false);
      setTargetPrice('280');
      Alert.alert('Price Alert Active', `You will receive in-app alerts when ${selectedCrop} prices go ${condition} LKR ${priceNum}/kg.`);
    } catch {
      Alert.alert('Error', 'Failed to create price alert.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = (alert: PriceAlert) => {
    Alert.alert(
      'Delete Price Alert',
      `Are you sure you want to delete the price alert for ${alert.cropName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deletePriceAlert(alert.id),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header
        title="Price alerts"
        subtitle="In-app target monitoring"
        rightElement={
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => setModalVisible(true)}
            activeOpacity={0.8}
          >
            <Ionicons name="add" size={20} color={Colors.white} />
          </TouchableOpacity>
        }
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Simulation Notice Banner */}
        <View style={styles.demoBanner}>
          <Ionicons name="information-circle-outline" size={17} color={Colors.textSecondary} style={{ marginTop: 1 }} />
          <Text style={styles.demoText}>
            Demo alert check: targets are compared inside the app against current reference rates (background push is not active).
          </Text>
        </View>

        {/* Alerts List */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Your alerts ({priceAlerts.length})</Text>
        </View>

        {priceAlerts.length === 0 ? (
          <View style={[styles.emptyCard, Shadows.small]}>
            <Ionicons name="notifications-off-outline" size={32} color={Colors.textMuted} />
            <Text style={styles.emptyTitle}>No price alerts yet</Text>
            <Text style={styles.emptyDesc}>
              Tap + above to track when a crop moves above or below your target price.
            </Text>
            <Button
              title="Add price alert"
              variant="primary"
              size="medium"
              onPress={() => setModalVisible(true)}
              style={{ marginTop: 14 }}
            />
          </View>
        ) : (
          priceAlerts.map(alert => {
            const statusColor = !alert.isEnabled
              ? '#64748B'
              : alert.isTriggered
              ? '#15803D'
              : Colors.textSecondary;
            const statusLabel = !alert.isEnabled
              ? 'Paused'
              : alert.isTriggered
              ? `Triggered · ${alert.currentEstimatedPrice} ${alert.condition === 'above' ? '≥' : '≤'} ${alert.targetPricePerKg}`
              : 'Monitoring';

            return (
              <View key={alert.id} style={[styles.alertCard, Shadows.small]}>
                <View style={styles.alertTopRow}>
                  <Image
                    source={{ uri: getCropImage(alert.cropName) }}
                    style={styles.cropThumb}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cropTitle} numberOfLines={1}>
                      {alert.cropName}
                    </Text>
                    <Text style={styles.createdDate}>
                      {alert.district} · Set {alert.createdAt}
                    </Text>
                  </View>

                  <Switch
                    value={alert.isEnabled}
                    onValueChange={() => {
                      togglePriceAlert(alert.id);
                    }}
                    trackColor={{ false: '#D5DDD3', true: '#7EC4A0' }}
                    thumbColor={alert.isEnabled ? Colors.primary : '#FFFFFF'}
                  />
                </View>

                <View style={styles.alertMidRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.conditionLabel}>Target</Text>
                    <View style={styles.conditionValueRow}>
                      <Ionicons
                        name={alert.condition === 'above' ? 'arrow-up' : 'arrow-down'}
                        size={13}
                        color={alert.condition === 'above' ? '#15803D' : '#B42318'}
                      />
                      <Text style={styles.conditionValueText}>
                        {alert.condition === 'above' ? 'Above' : 'Below'} LKR {alert.targetPricePerKg}/kg
                      </Text>
                    </View>
                  </View>

                  <View style={styles.currentBox}>
                    <Text style={styles.conditionLabel}>Current est.</Text>
                    <Text style={styles.currentPriceText}>
                      LKR {alert.currentEstimatedPrice}/kg
                    </Text>
                  </View>
                </View>

                <View style={styles.alertBottomRow}>
                  <View style={styles.statusInline}>
                    <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
                    <Text style={[styles.triggerText, { color: statusColor }]} numberOfLines={1}>
                      {statusLabel}
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={styles.deleteBtn}
                    onPress={() => handleDelete(alert)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="trash-outline" size={16} color={Colors.error} />
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Create Alert Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create Price Alert</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={22} color={Colors.textDark} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <SelectModal
                label="Selected Crop"
                value={selectedCrop}
                options={cropOptions}
                onSelect={setSelectedCrop}
                iconName="leaf-outline"
              />

              <SelectModal
                label="District / Economic Center"
                value={selectedDistrict}
                options={districtOptions}
                onSelect={setSelectedDistrict}
                iconName="location-outline"
              />

              <Input
                label="Target Price (LKR per kg)"
                placeholder="e.g. 280"
                value={targetPrice}
                onChangeText={setTargetPrice}
                keyboardType="numeric"
                iconName="pricetag-outline"
                helperText="Enter the price threshold you want to monitor."
              />

              {/* Condition Toggle: Above or Below */}
              <Text style={styles.fieldLabel}>Alert Condition</Text>
              <View style={styles.conditionRow}>
                <TouchableOpacity
                  style={[
                    styles.conditionBtn,
                    condition === 'above' && styles.conditionBtnActive,
                  ]}
                  onPress={() => setCondition('above')}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name="trending-up"
                    size={16}
                    color={condition === 'above' ? Colors.white : Colors.textDark}
                  />
                  <Text
                    style={[
                      styles.conditionBtnText,
                      condition === 'above' && styles.conditionBtnTextActive,
                    ]}
                  >
                    Price Goes Above Target
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.conditionBtn,
                    condition === 'below' && styles.conditionBtnActive,
                  ]}
                  onPress={() => setCondition('below')}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name="trending-down"
                    size={16}
                    color={condition === 'below' ? Colors.white : Colors.textDark}
                  />
                  <Text
                    style={[
                      styles.conditionBtnText,
                      condition === 'below' && styles.conditionBtnTextActive,
                    ]}
                  >
                    Price Drops Below Target
                  </Text>
                </TouchableOpacity>
              </View>

              <Button
                title="Save Price Alert"
                variant="primary"
                size="large"
                isLoading={isSubmitting}
                iconName="notifications"
                iconPosition="left"
                onPress={handleCreateAlert}
                style={{ marginTop: 20 }}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  addBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    padding: 18,
    paddingBottom: 40,
  },
  demoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.white,
    borderRadius: 10,
    padding: 11,
    gap: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  demoText: {
    flex: 1,
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 17,
  },
  sectionHeader: {
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: Colors.textDark,
  },
  emptyCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    color: Colors.textDark,
    marginTop: 10,
  },
  emptyDesc: {
    fontSize: 12.5,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 4,
    maxWidth: 260,
    lineHeight: 18,
  },
  alertCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 14,
    marginBottom: 10,
  },
  alertTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  cropThumb: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#EEF2EC',
  },
  cropTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textDark,
  },
  createdDate: {
    fontSize: 11.5,
    color: Colors.textMuted,
    marginTop: 1,
  },
  alertMidRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.border,
    paddingVertical: 10,
    marginBottom: 10,
  },
  conditionLabel: {
    fontSize: 11,
    color: Colors.textMuted,
    marginBottom: 3,
  },
  conditionValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  conditionValueText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textDark,
  },
  currentBox: {
    alignItems: 'flex-end',
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderLeftColor: Colors.border,
    paddingLeft: 14,
  },
  currentPriceText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: Colors.primary,
  },
  alertBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
    marginRight: 10,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  triggerText: {
    fontSize: 12,
    fontWeight: '600',
  },
  deleteBtn: {
    padding: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: Colors.textDark,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textDark,
    marginTop: 10,
    marginBottom: 8,
  },
  conditionRow: {
    gap: 8,
    marginBottom: 10,
  },
  conditionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  conditionBtnActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  conditionBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textDark,
  },
  conditionBtnTextActive: {
    color: Colors.white,
    fontWeight: '700',
  },
});
