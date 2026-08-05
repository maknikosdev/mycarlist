import React from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

export function FieldLabel({ children, optional = true }) {
  const { colors } = useTheme();
  return (
    <Text style={[styles.label, { color: colors.textMuted }]}>
      {children}
      {optional ? '' : ' *'}
    </Text>
  );
}

export function TextField({ label, value, onChangeText, placeholder, keyboardType, multiline }) {
  const { colors } = useTheme();
  return (
    <View style={styles.fieldWrap}>
      {label ? <FieldLabel>{label}</FieldLabel> : null}
      <TextInput
        style={[
          styles.input,
          multiline && { height: 90, textAlignVertical: 'top' },
          { backgroundColor: colors.surfaceVariant, color: colors.text, borderColor: colors.border },
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        keyboardType={keyboardType || 'default'}
        multiline={multiline}
      />
    </View>
  );
}

export function ChipSelector({ label, options, value, onChange, getLabel = (o) => o.label, getKey = (o) => o.key }) {
  const { colors } = useTheme();
  return (
    <View style={styles.fieldWrap}>
      {label ? <FieldLabel>{label}</FieldLabel> : null}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {options.map((opt) => {
            const k = getKey(opt);
            const active = value === k;
            return (
              <TouchableOpacity
                key={k}
                onPress={() => onChange(k)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.primary : colors.surfaceVariant,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text style={{ color: active ? colors.onPrimary : colors.text, fontWeight: '600', fontSize: 13 }}>
                  {getLabel(opt)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  fieldWrap: { marginBottom: 14 },
  label: { fontSize: 12, fontWeight: '600', marginBottom: 6, marginLeft: 2, textTransform: 'uppercase', letterSpacing: 0.3 },
  input: {
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    borderWidth: 1,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 100,
    borderWidth: 1,
    marginRight: 8,
  },
});
