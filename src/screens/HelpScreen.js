import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { useLanguage } from '../i18n/LanguageContext';
import { ScreenHeader, IconButton } from '../components/UI';
import Card from '../components/Card';

export default function HelpScreen({ navigation }) {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const sections = t('help.sections');

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <ScreenHeader title={t('help.title')} right={<IconButton icon="close" onPress={() => navigation.goBack()} />} />
        {sections.map((s) => (
          <Card key={s.title}>
            <View style={styles.row}>
              <View style={[styles.iconWrap, { backgroundColor: colors.primary + '22' }]}>
                <Ionicons name={s.icon} size={20} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.title, { color: colors.text }]}>{s.title}</Text>
                <Text style={[styles.text, { color: colors.textMuted }]}>{s.text}</Text>
              </View>
            </View>
          </Card>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { padding: 20, paddingBottom: 40 },
  row: { flexDirection: 'row' },
  iconWrap: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  title: { fontSize: 15, fontWeight: '800', marginBottom: 4 },
  text: { fontSize: 13, lineHeight: 19 },
});
