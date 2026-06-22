import { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView,
} from 'react-native';
import { colors } from '../../lib/colors';
import { useHousehold } from '../../store/useHousehold';
import { TaskItem } from '../../components/TaskItem';
import { AddTaskModal } from '../../components/AddTaskModal';
import { Task } from '../../lib/types';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';

type Filter = 'Toutes' | 'Invisibles' | 'En retard' | string; // string = member name

export default function TasksScreen() {
  const [filter, setFilter] = useState<Filter>('Toutes');
  const [modalOpen, setModalOpen] = useState(false);
  const household = useHousehold((s) => s.household);
  const tasks = useHousehold((s) => s.tasks);

  const filters: Filter[] = [
    'Toutes',
    ...(household?.members.map((m) => m.name) ?? []),
    'Invisibles',
    'En retard',
  ];

  const filtered = tasks.filter((t) => {
    if (filter === 'Toutes') return true;
    if (filter === 'Invisibles') return t.is_invisible;
    if (filter === 'En retard') {
      const today = new Date().toISOString().split('T')[0];
      return !t.completed_at && t.due_date && t.due_date < today;
    }
    const member = household?.members.find((m) => m.name === filter);
    return member ? t.assigned_to === member.id : true;
  });

  // Grouper par date
  const grouped = filtered.reduce<Record<string, Task[]>>((acc, task) => {
    const key = task.due_date ?? 'Sans date';
    acc[key] = [...(acc[key] ?? []), task];
    return acc;
  }, {});

  const sortedDates = Object.keys(grouped).sort();

  const formatDate = (dateStr: string) => {
    if (dateStr === 'Sans date') return 'Sans date';
    try {
      return format(parseISO(dateStr), "EEEE d MMMM", { locale: fr });
    } catch {
      return dateStr;
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>📋 Tâches</Text>
        <Text style={styles.sub}>Toutes les tâches du foyer</Text>
      </View>

      {/* Filtres */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filtersRow}
      >
        {filters.map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.chip, filter === f && styles.chipSel]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.chipText, filter === f && styles.chipTextSel]}>{f}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Liste groupée */}
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {sortedDates.map((date) => (
          <View key={date} style={styles.card}>
            <Text style={styles.cardTitle}>{formatDate(date)}</Text>
            {grouped[date].map((t) => (
              <TaskItem key={t.id} task={t} />
            ))}
          </View>
        ))}
        {sortedDates.length === 0 && (
          <Text style={styles.empty}>Aucune tâche pour ce filtre 🎉</Text>
        )}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={() => setModalOpen(true)}>
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>

      <AddTaskModal visible={modalOpen} onClose={() => setModalOpen(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 4 },
  title: { fontSize: 26, fontWeight: '700', color: colors.text },
  sub: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  filtersRow: {
    flexDirection: 'row', gap: 8,
    paddingHorizontal: 20, paddingVertical: 12,
  },
  chip: {
    paddingHorizontal: 14, paddingVertical: 6,
    borderRadius: 99, borderWidth: 1.5, borderColor: colors.border,
    backgroundColor: 'transparent',
  },
  chipSel: { backgroundColor: colors.primaryLight, borderColor: colors.primary },
  chipText: { fontSize: 13, color: colors.text },
  chipTextSel: { color: colors.primary, fontWeight: '600' },
  scroll: { flex: 1, paddingHorizontal: 20 },
  card: {
    backgroundColor: colors.card, borderRadius: 16,
    padding: 16, marginBottom: 12,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  cardTitle: {
    fontSize: 13, fontWeight: '600', color: colors.textMuted,
    textTransform: 'capitalize', marginBottom: 4,
  },
  empty: {
    textAlign: 'center', color: colors.textMuted,
    fontSize: 15, marginTop: 60,
  },
  fab: {
    position: 'absolute', right: 20, bottom: 90,
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: colors.primary, shadowOpacity: 0.4,
    shadowRadius: 12, elevation: 8,
  },
  fabText: { fontSize: 28, color: 'white', lineHeight: 34 },
});
