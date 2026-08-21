import React, { useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { useLanguage } from '../i18n/LanguageContext';
import { useVehicles } from '../context/VehicleContext';
import { ScreenHeader, IconButton, EmptyState } from '../components/UI';

export default function PartsScreen({ navigation }) {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const { activeVehicle, getParts, addPart, updatePart, removePart } = useVehicles();
  const parts = getParts(activeVehicle?.id);
  const [newPart, setNewPart] = useState('');
  const [editingName, setEditingName] = useState(null);
  const [editingValue, setEditingValue] = useState('');

  const addNew = () => {
    const trimmed = newPart.trim();
    if (!trimmed) return;
    if (parts.includes(trimmed)) {
      Alert.alert(t('parts.alreadyExistsTitle'), t('parts.alreadyExistsMessage'));
      return;
    }
    addPart(activeVehicle.id, trimmed);
    setNewPart('');
  };

  const startEdit = (name) => {
    setEditingName(name);
    setEditingValue(name);
  };

  const commitEdit = () => {
    const trimmed = editingValue.trim();
    if (trimmed && trimmed !== editingName) {
      updatePart(activeVehicle.id, editingName, trimmed);
    }
    setEditingName(null);
    setEditingValue('');
  };

  const confirmRemove = (name) => {
    Alert.alert(t('parts.deleteTitle'), t('parts.deleteMessage', { name }), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.delete'), style: 'destructive', onPress: () => removePart(activeVehicle.id, name) },
    ]);
  };

  if (!activeVehicle) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <View style={styles.container}>
          <EmptyState icon="construct-outline" title={t('common.addFirstVehicle')} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.container}>
        <ScreenHeader
          title={t('parts.title')}
          subtitle={activeVehicle.type === 'moto' ? t('parts.subtitleMoto') : t('parts.subtitleCar')}
          right={<IconButton icon="close" onPress={() => navigation.goBack()} />}
        />

        <View style={[styles.addRow, { backgroundColor: colors.surfaceVariant, borderColor: colors.border }]}>
          <TextInput
            style={[styles.addInput, { color: colors.text }]}
            placeholder={t('parts.newPartPh')}
            placeholderTextColor={colors.textMuted}
            value={newPart}
            onChangeText={setNewPart}
            onSubmitEditing={addNew}
            returnKeyType="done"
          />
          <TouchableOpacity onPress={addNew} style={[styles.addBtn, { backgroundColor: colors.primary }]}>
            <Ionicons name="add" size={20} color={colors.onPrimary} />
          </TouchableOpacity>
        </View>

        <FlatList
          data={parts}
          keyExtractor={(item) => item}
          contentContainerStyle={{ paddingBottom: 30 }}
          ListEmptyComponent={<EmptyState icon="construct-outline" title={t('parts.emptyTitle')} />}
          renderItem={({ item }) => (
            <View style={[styles.partRow, { borderBottomColor: colors.border }]}>
              {editingName === item ? (
                <TextInput
                  style={[styles.editInput, { color: colors.text, borderColor: colors.primary }]}
                  value={editingValue}
                  onChangeText={setEditingValue}
                  onSubmitEditing={commitEdit}
                  onBlur={commitEdit}
                  autoFocus
                />
              ) : (
                <Text style={[styles.partText, { color: colors.text }]}>{item}</Text>
              )}
              <View style={{ flexDirection: 'row', gap: 16 }}>
                <TouchableOpacity onPress={() => startEdit(item)}>
                  <Ionicons name="pencil-outline" size={18} color={colors.textMuted} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => confirmRemove(item)}>
                  <Ionicons name="trash-outline" size={18} color={colors.danger} />
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1, padding: 20 },
  addRow: { flexDirection: 'row', alignItems: 'center', borderRadius: 14, borderWidth: 1, paddingLeft: 14, marginBottom: 16 },
  addInput: { flex: 1, paddingVertical: 12, fontSize: 15 },
  addBtn: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', margin: 4 },
  partRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 13, borderBottomWidth: StyleSheet.hairlineWidth },
  partText: { fontSize: 15, fontWeight: '500', flex: 1 },
  editInput: { flex: 1, fontSize: 15, borderBottomWidth: 1.5, paddingVertical: 4, marginRight: 10 },
});
