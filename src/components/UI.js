import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';

export function PrimaryButton({ title, onPress, icon, variant = 'filled', disabled }) {
  const { colors } = useTheme();
  const filled = variant === 'filled';
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.btn,
        {
          backgroundColor: filled ? colors.primary : 'transparent',
          borderColor: colors.primary,
          borderWidth: filled ? 0 : 1.5,
          opacity: disabled ? 0.5 : 1,
        },
      ]}
    >
      {icon ? (
        <Ionicons
          name={icon}
          size={18}
          color={filled ? colors.onPrimary : colors.primary}
          style={{ marginRight: 8 }}
        />
      ) : null}
      <Text style={{ color: filled ? colors.onPrimary : colors.primary, fontWeight: '700', fontSize: 15 }}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

export function ScreenHeader({ title, subtitle, right }) {
  const { colors } = useTheme();
  return (
    <View style={styles.header}>
      <View>
        <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
        {subtitle ? <Text style={[styles.subtitle, { color: colors.textMuted }]}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}

export function EmptyState({ icon = 'file-tray-outline', title, message }) {
  const { colors } = useTheme();
  return (
    <View style={styles.empty}>
      <Ionicons name={icon} size={44} color={colors.textMuted} />
      <Text style={[styles.emptyTitle, { color: colors.text }]}>{title}</Text>
      {message ? <Text style={[styles.emptyMsg, { color: colors.textMuted }]}>{message}</Text> : null}
    </View>
  );
}

export function ListItem({ title, subtitle, right, onPress, icon, iconColor }) {
  const { colors } = useTheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.listItem, { borderBottomColor: colors.border }]}
      disabled={!onPress}
    >
      {icon ? (
        <View style={[styles.listIcon, { backgroundColor: (iconColor || colors.primary) + '22' }]}>
          <Ionicons name={icon} size={18} color={iconColor || colors.primary} />
        </View>
      ) : null}
      <View style={{ flex: 1 }}>
        <Text style={[styles.listTitle, { color: colors.text }]}>{title}</Text>
        {subtitle ? <Text style={[styles.listSubtitle, { color: colors.textMuted }]}>{subtitle}</Text> : null}
      </View>
      {right}
    </TouchableOpacity>
  );
}

export function IconButton({ icon, onPress, color, size = 22 }) {
  const { colors } = useTheme();
  return (
    <TouchableOpacity onPress={onPress} style={styles.iconBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
      <Ionicons name={icon} size={size} color={color || colors.text} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 16,
    marginTop: 6,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  title: { fontSize: 26, fontWeight: '800' },
  subtitle: { fontSize: 13, marginTop: 2 },
  empty: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  emptyTitle: { fontSize: 16, fontWeight: '700', marginTop: 12 },
  emptyMsg: { fontSize: 13, marginTop: 4, textAlign: 'center', paddingHorizontal: 30 },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  listIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  listTitle: { fontSize: 15, fontWeight: '600' },
  listSubtitle: { fontSize: 12, marginTop: 2 },
  iconBtn: { padding: 4 },
});
