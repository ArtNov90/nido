import { useState, useEffect } from 'react';
import {
  Modal, View, Text, TextInput, TouchableOpacity,
  ScrollView, Switch, StyleSheet, KeyboardAvoidingView, Platform,
} from 'react-native';
import { colors, CATEGORY_EMOJI } from '../lib/colors';
import { Category, XP_QUEST, XP_INVISIBLE } from '../lib/types';
import { useHousehold } from '../store/useHousehold';

const CATEGORIES: Category[] = [
  'Maison', 'Admin', 'Nourriture', 'Santé', 'Animaux', 'Finance', 'Autre',
];

interface Props {
  visible: boolean;
  onClose: () => void;
}

export function AddTaskModal({ visible, onClose }: Props) {
  const household = useHousehold((s) => s.household);
  const addTask = useHousehold((s) => s.addTask);

  const [title, setTitle] = useState('');
  const [assignedTo, setAssignedTo] = useState('');

  useEffect(() => {
    if (!assignedTo && household?.members[0]) {
      setAssignedTo(household.members[0].id);
    }
  }, [household?.members.length]);
  const [category, setCategory] = useState<Category>('Maison');
  const [isInvisible, setIsInvisible] = useState(false);
  const [dueDate, setDueDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);

  const handleAdd = async () => {
    if (!title.trim() || !household) return;
    setLoading(true);
    await addTask({
      household_id: household.id,
      assigned_to: assignedTo,
      title: title.trim(),
      category,
      is_invisible: isInvisible,
      due_date: dueDate,
    });
    setLoading(false);
    setTitle('');
    setIsInvisible(false);
    onClose();
  };

  const xp = isInvisible ? XP_INVISIBLE : XP_QUEST;

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <TouchableOpacity style={styles.backdrop} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />

          <View style={styles.titleRow}>
            <Text style={styles.title}>⚔️ Nouvelle quête</Text>
            <View style={styles.xpPreview}>
              <Text style={styles.xpPreviewText}>+{xp} XP</Text>
            </View>
          </View>

          <TextInput
            style={styles.input}
            placeholder="Ex : Appeler le plombier…"
            placeholderTextColor={colors.textMuted}
            value={title}
            onChangeText={setTitle}
            autoFocus
          />

          <Text style={styles.label}>Assignée à</Text>
          <View style={styles.chips}>
            {household?.members.map((m, i) => (
              <TouchableOpacity
                key={m.id}
                style={[styles.chip, assignedTo === m.id && styles.chipSel]}
                onPress={() => setAssignedTo(m.id)}
              >
                <Text style={[styles.chipText, assignedTo === m.id && styles.chipTextSel]}>
                  {m.emoji} {m.name}
                  <Text style={styles.playerNum}> P{i + 1}</Text>
                </Text>
              </TouchableOpacity>
            ))}
          </View>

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

          <Text style={styles.label}>Date</Text>
          <TextInput
            style={styles.input}
            value={dueDate}
            onChangeText={setDueDate}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={colors.textMuted}
          />

          <View style={styles.switchRow}>
            <View>
              <Text style={styles.switchLabel}>🧠 Charge invisible</Text>
              <Text style={styles.switchSub}>+{XP_INVISIBLE} XP au lieu de {XP_QUEST}</Text>
            </View>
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
            <Text style={styles.btnText}>
              {loading ? 'Ajout…' : `Lancer la quête · +${xp} XP`}
            </Text>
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
    padding: 20, paddingBottom: 40,
  },
  handle: {
    width: 40, height: 4, borderRadius: 0,
    backgroundColor: colors.border,
    alignSelf: 'center', marginBottom: 16,
  },
  titleRow: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: 16,
  },
  title: { fontSize: 18, fontWeight: '800', color: colors.text },
  xpPreview: {
    backgroundColor: colors.accentLight,
    borderRadius: 0,
    borderWidth: 2, borderColor: colors.border,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  xpPreviewText: { fontSize: 13, fontWeight: '800', color: colors.accent },
  label: {
    fontSize: 11, fontWeight: '700', color: colors.textMuted,
    textTransform: 'uppercase', letterSpacing: 0.5,
    marginBottom: 8, marginTop: 14,
  },
  input: {
    backgroundColor: colors.bg, borderWidth: 2,
    borderColor: colors.border, borderRadius: 0,
    padding: 12, fontSize: 14, color: colors.text,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 6,
    borderRadius: 0, borderWidth: 2, borderColor: colors.border,
  },
  chipSel: { backgroundColor: colors.primaryLight, borderColor: colors.primary },
  chipText: { fontSize: 13, color: colors.text },
  chipTextSel: { color: colors.primary, fontWeight: '700' },
  playerNum: { fontSize: 10, color: colors.textMuted },
  switchRow: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginTop: 16,
  },
  switchLabel: { fontSize: 14, color: colors.text, fontWeight: '600' },
  switchSub: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
  btn: {
    backgroundColor: colors.primary, borderRadius: 0,
    borderWidth: 3, borderColor: colors.border,
    shadowColor: '#ec13a4', shadowOpacity: 1, shadowRadius: 0,
    shadowOffset: { width: 3, height: 3 }, elevation: 4,
    padding: 14, alignItems: 'center', marginTop: 20,
  },
  btnDisabled: { opacity: 0.4 },
  btnText: { color: 'white', fontSize: 15, fontWeight: '700' },
});
