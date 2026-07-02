import { useState } from 'react';
import {
  Modal, View, Text, TextInput, TouchableOpacity,
  ScrollView, Switch, StyleSheet, KeyboardAvoidingView, Platform,
} from 'react-native';
import { colors, CATEGORY_EMOJI } from '../lib/colors';
import { Category } from '../lib/types';
import { useHousehold } from '../store/useHousehold';

const CATEGORIES: Category[] = [
  'Maison', 'Admin', 'Nourriture', 'Santé', 'Animaux', 'Enfants', 'Finance', 'Autre',
];

interface Props {
  visible: boolean;
  onClose: () => void;
}

export function TemplateManagerModal({ visible, onClose }: Props) {
  const templates = useHousehold((s) => s.templates);
  const addTemplate = useHousehold((s) => s.addTemplate);
  const deleteTemplate = useHousehold((s) => s.deleteTemplate);
  const household = useHousehold((s) => s.household);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Category>('Maison');
  const [isInvisible, setIsInvisible] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleAdd = async () => {
    if (!title.trim() || !household) return;
    setLoading(true);
    await addTemplate({
      household_id: household.id,
      title: title.trim(),
      category,
      is_invisible: isInvisible,
    });
    setLoading(false);
    setTitle('');
    setCategory('Maison');
    setIsInvisible(false);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <TouchableOpacity style={styles.backdrop} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>📋 Mes templates</Text>

          <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
            {templates.length === 0 && (
              <Text style={styles.empty}>Aucun template — crée-en un ci-dessous</Text>
            )}
            {templates.map((t) => (
              <View key={t.id} style={styles.row}>
                <Text style={styles.rowEmoji}>{CATEGORY_EMOJI[t.category]}</Text>
                <View style={styles.rowInfo}>
                  <Text style={styles.rowTitle}>{t.title}</Text>
                  <Text style={styles.rowMeta}>
                    {t.category}{t.is_invisible ? ' · 🧠 invisible' : ''}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => deleteTemplate(t.id)} style={styles.deleteBtn}>
                  <Text style={styles.deleteTxt}>✕</Text>
                </TouchableOpacity>
              </View>
            ))}
            <View style={{ height: 16 }} />
          </ScrollView>

          <View style={styles.divider} />
          <Text style={styles.sectionLabel}>Nouveau template</Text>

          <TextInput
            style={styles.input}
            placeholder="Ex : Passer l'aspirateur…"
            placeholderTextColor={colors.textMuted}
            value={title}
            onChangeText={setTitle}
          />

          <Text style={styles.label}>Catégorie</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.chips}>
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[styles.chip, category === cat && styles.chipSel]}
                  onPress={() => setCategory(cat)}
                >
                  <Text style={[styles.chipText, category === cat && styles.chipTextSel]}>
                    {CATEGORY_EMOJI[cat]} {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>🧠 Charge invisible</Text>
            <Switch
              value={isInvisible}
              onValueChange={setIsInvisible}
              trackColor={{ true: colors.primary, false: colors.border }}
              thumbColor="white"
            />
          </View>

          <TouchableOpacity
            style={[styles.btn, !title.trim() && styles.btnDisabled]}
            onPress={handleAdd}
            disabled={!title.trim() || loading}
          >
            <Text style={styles.btnText}>{loading ? 'Sauvegarde…' : 'Sauvegarder le template'}</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 0, borderTopRightRadius: 0,
    borderTopWidth: 3, borderLeftWidth: 3, borderRightWidth: 3,
    borderColor: colors.border,
    padding: 20, paddingBottom: 40, maxHeight: '90%',
  },
  handle: {
    width: 40, height: 4, borderRadius: 0,
    backgroundColor: colors.border, alignSelf: 'center', marginBottom: 16,
  },
  title: { fontSize: 18, fontWeight: '800', color: colors.text, marginBottom: 16 },
  list: { maxHeight: 200 },
  empty: { color: colors.textMuted, fontSize: 13, textAlign: 'center', paddingVertical: 12 },
  row: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  rowEmoji: { fontSize: 20, marginRight: 10 },
  rowInfo: { flex: 1 },
  rowTitle: { fontSize: 14, fontWeight: '600', color: colors.text },
  rowMeta: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
  deleteBtn: { padding: 6 },
  deleteTxt: { fontSize: 14, color: colors.red, fontWeight: '700' },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 16 },
  sectionLabel: {
    fontSize: 11, fontWeight: '700', color: colors.textMuted,
    textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10,
  },
  input: {
    backgroundColor: colors.bg, borderWidth: 2,
    borderColor: colors.border, borderRadius: 0,
    padding: 12, fontSize: 14, color: colors.text, marginBottom: 4,
  },
  label: {
    fontSize: 11, fontWeight: '700', color: colors.textMuted,
    textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8, marginTop: 12,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 12, paddingVertical: 5,
    borderRadius: 0, borderWidth: 2, borderColor: colors.border,
  },
  chipSel: { backgroundColor: colors.primaryLight, borderColor: colors.primary },
  chipText: { fontSize: 12, color: colors.text },
  chipTextSel: { color: colors.primary, fontWeight: '700' },
  switchRow: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginTop: 14,
  },
  switchLabel: { fontSize: 14, color: colors.text, fontWeight: '600' },
  btn: {
    backgroundColor: colors.primary, borderRadius: 0,
    borderWidth: 3, borderColor: colors.border,
    shadowColor: '#ec13a4', shadowOpacity: 1, shadowRadius: 0,
    shadowOffset: { width: 3, height: 3 }, elevation: 4,
    padding: 14, alignItems: 'center', marginTop: 16,
  },
  btnDisabled: { opacity: 0.4 },
  btnText: { color: 'white', fontSize: 15, fontWeight: '700' },
});
