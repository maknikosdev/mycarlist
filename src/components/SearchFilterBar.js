import React from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { useLanguage } from '../i18n/LanguageContext';
import { ChipSelector } from './FormField';

// Γραμμή αναζήτησης + φίλτρα περιόδου (+ προαιρετικά 2η ομάδα φίλτρων).
// Μην τη βάζεις μέσα στο ListHeaderComponent ενός FlatList: το πληκτρολόγιο
// κλείνει σε κάθε πάτημα πλήκτρου. Τοποθέτησέ τη ΠΑΝΩ από το FlatList.
export default function SearchFilterBar({
  query,
  onChangeQuery,
  placeholder,
  period,
  onChangePeriod,
  extra, // { options: [{key,label}], value, onChange }
}) {
  const { colors } = useTheme();
  const { t } = useLanguage();

  const periodOptions = [
    { key: 'all', label: t('filters.periodAll') },
    { key: 'month', label: t('filters.periodMonth') },
    { key: '3m', label: t('filters.period3m') },
    { key: 'year', label: t('filters.periodYear') },
  ];

  return (
    <View style={{ marginBottom: 4 }}>
      <View
        style={[
          styles.searchBox,
          { backgroundColor: colors.surfaceVariant, borderColor: colors.border },
        ]}
      >
        <Ionicons name="search-outline" size={18} color={colors.textMuted} style={{ marginRight: 8 }} />
        <TextInput
          style={[styles.input, { color: colors.text }]}
          value={query}
          onChangeText={onChangeQuery}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          returnKeyType="search"
          autoCorrect={false}
        />
        {query ? (
          <TouchableOpacity onPress={() => onChangeQuery('')} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        ) : null}
      </View>

      <ChipSelector options={periodOptions} value={period} onChange={onChangePeriod} />
      {extra && extra.options.length > 2 ? (
        <ChipSelector options={extra.options} value={extra.value} onChange={extra.onChange} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 12,
    marginBottom: 10,
  },
  input: { flex: 1, fontSize: 15, paddingVertical: 11 },
});
