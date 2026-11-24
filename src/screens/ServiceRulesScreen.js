import React, { useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { useLanguage } from '../i18n/LanguageContext';
import { useVehicles } from '../context/VehicleContext';
import { kmRuleStatus } from '../utils/calculations';
import { ScreenHeader, EmptyState, IconButton } from '../components/UI';
import Card from '../components/Card';
import VehicleSwitcher from '../components/VehicleSwitcher';

export default function ServiceRulesScreen({ navigation }) {
  const { colors } = useTheme();
  const { t, language } = useLanguage();
  const dateLocale = language === 'en' ? 'en-GB' : 'el-GR';
  const { activeVehicle, serviceRules, mileageOf, completeServiceRule } = useVehicles();

  const current = activeVehicle ? mileageOf(activeVehicle) : null;

  const rules = useMemo(() => {
    if (!activeVehicle) return [];
    const order = { overdue: 0, soon: 1, ok: 2, unknown: 3 };
    return serviceRules
      .filter((r) => r.vehicleId === activeVehicle.id)
      .map((r) => ({ rule: r, info: kmRuleStatus(r, current) }))
      .sort((a, b) => {
        if (order[a.info.status] !== order[b.info.status]) return order[a.info.status] - order[b.info.status];
        return (a.info.remainingKm ?? Infinity) - (b.info.remainingKm ?? Infinity);
      });
  }, [serviceRules, activeVehicle, current]);

  const fmt = (n) => Number(n).toLocaleString(dateLocale);

  const markDone = (rule) => {
    if (current === null) {
      Alert.alert(t('serviceRules.title'), t('serviceRules.noMileage'));
      return;
    }
    Alert.alert(
      t('serviceRules.doneTitle'),
      t('serviceRules.doneMessage', { name: rule.name, km: fmt(current) }),
      [
        { text: t('common.cancel'), style: 'cancel' },
        { text: t('serviceRules.done'), onPress: () => completeServiceRule(rule.id) },
      ]
    );
  };

  if (!activeVehicle) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <View style={styles.container}>
          <EmptyState icon="speedometer-outline" title={t('common.addFirstVehicle')} />
        </View>
      </SafeAreaView>
    );
  }

  const statusColor = (s) =>
    s === 'overdue' ? colors.danger : s === 'soon' ? colors.warning : s === 'ok' ? colors.success : colors.textMuted;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <ScreenHeader
          title={t('serviceRules.title')}
          subtitle={t('serviceRules.subtitle')}
          right={
            <View style={{ flexDirection: 'row', gap: 14 }}>
              <IconButton icon="close" onPress={() => navigation.goBack()} />
              <IconButton icon="add-circle" size={30} onPress={() => navigation.navigate('ServiceRuleForm')} />
            </View>
          }
        />
        <VehicleSwitcher onAddPress={() => navigation.navigate('VehicleForm')} />

        <Text style={{ color: colors.textMuted, fontSize: 13, marginBottom: 12 }}>
          {current !== null
            ? t('serviceRules.currentMileage', { km: fmt(current) })
            : t('serviceRules.noMileage')}
        </Text>

        {rules.length === 0 ? (
          <EmptyState
            icon="speedometer-outline"
            title={t('serviceRules.emptyTitle')}
            message={t('serviceRules.emptyMessage')}
          />
        ) : (
          rules.map(({ rule, info }) => {
            const color = statusColor(info.status);
            const remainingText =
              info.status === 'unknown'
                ? t('serviceRules.unknown')
                : info.status === 'overdue'
                ? t('serviceRules.overdueBy', { km: fmt(Math.abs(Math.round(info.remainingKm))) })
                : t('serviceRules.remaining', { km: fmt(Math.round(info.remainingKm)) });
            return (
              <Card key={rule.id}>
                <TouchableOpacity
                  onPress={() => navigation.navigate('ServiceRuleForm', { ruleId: rule.id })}
                  style={styles.row}
                >
                  <View style={[styles.icon, { backgroundColor: color + '22' }]}>
                    <Ionicons name="repeat-outline" size={20} color={color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: colors.text, fontWeight: '800', fontSize: 15 }}>{rule.name}</Text>
                    <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 2 }}>
                      {t('serviceRules.every', { km: fmt(rule.intervalKm) })}
                      {info.dueKm !== null ? ` • ${t('serviceRules.dueAt', { km: fmt(info.dueKm) })}` : ''}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                </TouchableOpacity>

                <View style={[styles.barBg, { backgroundColor: colors.surfaceVariant }]}>
                  <View style={[styles.barFill, { backgroundColor: color, width: `${Math.round(info.progress * 100)}%` }]} />
                </View>

                <View style={styles.footer}>
                  <Text style={{ color, fontWeight: '700', fontSize: 13, flex: 1 }}>{remainingText}</Text>
                  <TouchableOpacity
                    onPress={() => markDone(rule)}
                    style={[styles.doneBtn, { backgroundColor: colors.primary + '22' }]}
                  >
                    <Ionicons name="checkmark" size={14} color={colors.primary} style={{ marginRight: 4 }} />
                    <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 12 }}>{t('serviceRules.done')}</Text>
                  </TouchableOpacity>
                </View>
              </Card>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { padding: 20, paddingBottom: 40 },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  icon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  barBg: { height: 8, borderRadius: 4, overflow: 'hidden' },
  barFill: { height: 8, borderRadius: 4 },
  footer: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  doneBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
});
