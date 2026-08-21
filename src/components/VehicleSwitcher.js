import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { useLanguage } from '../i18n/LanguageContext';
import { useVehicles } from '../context/VehicleContext';

export default function VehicleSwitcher({ onAddPress }) {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const { vehicles, activeVehicleId, setActiveVehicleId, maxVehicles } = useVehicles();

  return (
    <View style={styles.wrap}>
      {vehicles.map((v) => {
        const active = v.id === activeVehicleId;
        return (
          <TouchableOpacity
            key={v.id}
            onPress={() => setActiveVehicleId(v.id)}
            style={[
              styles.pill,
              {
                backgroundColor: active ? colors.primary : colors.surfaceVariant,
                borderColor: active ? colors.primary : colors.border,
              },
            ]}
          >
            <Ionicons
              name={v.type === 'moto' ? 'bicycle' : 'car-sport'}
              size={16}
              color={active ? colors.onPrimary : colors.text}
              style={{ marginRight: 6 }}
            />
            <Text
              style={{ color: active ? colors.onPrimary : colors.text, fontWeight: '700', fontSize: 13 }}
              numberOfLines={1}
            >
              {v.brand || (v.type === 'moto' ? t('vehicleTypes.moto') : t('vehicleTypes.car'))} {v.model || ''}
            </Text>
          </TouchableOpacity>
        );
      })}
      {vehicles.length < maxVehicles ? (
        <TouchableOpacity
          onPress={onAddPress}
          style={[styles.addPill, { borderColor: colors.primary }]}
        >
          <Ionicons name="add" size={18} color={colors.primary} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 8 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 100,
    borderWidth: 1,
    maxWidth: 180,
  },
  addPill: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
