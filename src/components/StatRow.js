import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';

export default function StatRow({ icon, iconColor, label, value, sub, status, onPress }) {
  const { colors } = useTheme();
  const statusColor =
    status === 'urgent' || status === 'expired'
      ? colors.danger
      : status === 'soon'
      ? colors.warning
      : status === 'ok'
      ? colors.success
      : colors.text;

  const Wrapper = onPress ? TouchableOpacity : View;

  return (
    <Wrapper style={styles.row} onPress={onPress}>
      <View style={[styles.iconWrap, { backgroundColor: (iconColor || colors.primary) + '22' }]}>
        <Ionicons name={icon} size={20} color={iconColor || colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.label, { color: colors.textMuted }]}>{label}</Text>
        <Text style={[styles.value, { color: status ? statusColor : colors.text }]} numberOfLines={1}>
          {value ?? '—'}
        </Text>
        {sub ? <Text style={[styles.sub, { color: colors.textMuted }]}>{sub}</Text> : null}
      </View>
    </Wrapper>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  label: { fontSize: 12, fontWeight: '500' },
  value: { fontSize: 16, fontWeight: '700', marginTop: 2 },
  sub: { fontSize: 12, marginTop: 1 },
});
