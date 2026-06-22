import { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Switch,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { colors, CATEGORY_EMOJI } from '../lib/colors';
import { Category } from '../lib/types';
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
  const [assignedTo, setAssignedTo] = useState(household?.members[0]?.id ?? '');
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

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <TouchableOpacity style={styles.backdrop} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>Nouvelle tâche</Text>

          {/* Titre */}
          <TextInput
            style={styles.input}
            placeholder="Ex : Appeler le plombier…"
            placeholderTextColor={colors.textMuted}
            value={title}
            onChangeText={setTitle}
            autoFocus
          />

          {/* Assignée à */}
          <Text style={styles.label}>Assignée à</Text>
          <View style={styles.chips}>
            {household?.members.map((m) => (
              <TouchableOpacity
                key={m.id}
                style={[styles.chip, assignedTo === m.id && styles.chipSel]}
                onPress={() => setAssignedTo(m.id)}
              >
                <Text style={[styles.chipText, assignedTo === m.id && styles.chipTextSel]}>
                  {m.emoji} {m.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Catégorie */}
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

          {/* Date */}
          <Text style={styles.label}>Date</Text>
          <TextInput
            style={styles.input}
            value={dueDate}
            onChangeText={setDueDate}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={colors.textMuted}
          />

          {/* Charge invisible */}
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>🧠 Charge invisible</Text>
            <Switch
              value={isInvisible}
              onValueChange={setIsInvisible}
              trackColor={{ true: colors.primary, false: colors.border }}
              thumbColor="white"
            />
          </View>

          {/* Bouton */}
          <TouchableOpacity
            style={[styles.btn, !title.trim() && styles.btnDisabled]}
            onPress={handleAdd}
            disabled={!title.trim() || loading}
          >
            <Text style={styles.btnText}>
              {loading ? 'Ajout…' : 'Ajouter la tâche'}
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
    borderRadius: 24,
    padding: 20,
    paddingBottom: 40,
  },
  handle: {
    width: 40, height: 4, borderRadius: 2,
    backgroundColor: colors.border,
    alignSelf: 'center',
    marginBottom: 16,
  },
  title: { fontSize: 18, fontWeight: '700', color: colors.text, marginBottom: 16 },
  label: {
    fontSize: 12, fontWeight: '600', color: colors.textMuted,
    textTransform: 'uppercase', letterSpacing: 0.5,
    marginBottom: 8, marginTop: 12,
  },
  input: {
    backgroundColor: colors.bg,
    borderWidth: 1.5, borderColor: colors.border,
    borderRadius: 12, padding: 12,
    fontSize: 14, color: colors.text,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 6,
    borderRadius: 99, borderWidth: 1.5, borderColor: colors.border,
  },
  chipSel: { backgroundColor: colors.primaryLight, borderColor: colors.primary },
  chipText: { fontSize: 13, color: colors.text },
  chipTextSel: { color: colors.primary, fontWeight: '600' },
  switchRow: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginTop: 16,
  },
  switchLabel: { fontSize: 14, color: colors.text },
  btn: {
    backgroundColor: colors.primary, borderRadius: 14,
    padding: 14, alignItems: 'center', marginTop: 20,
  },
  btnDisabled: { opacity: 0.4 },
  btnText: { color: 'white', fontSize: 15, fontWeight: '700' },
});
