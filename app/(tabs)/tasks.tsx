import { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { colors } from '../../lib/colors';
import { useHousehold } from '../../store/useHousehold';
import { TaskItem } from '../../components/TaskItem';
import { AddTaskModal } from '../../components/AddTaskModal';
import { WeeklyPlanModal } from '../../components/WeeklyPlanModal';
import { Task } from '../../lib/types';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';

type Filter = 'Toutes' | 'Invisibles' | 'En retard' | string;

export default function QuestsScreen() {
  const { filter: paramFilter } = useLocalSearchParams<{ filter?: string }>();
  const [filter, setFilter] = useState<Filter>('Toutes');
  const [modalOpen, setModalOpen] = useState(false);
  const [weeklyPlanOpen, setWeeklyPlanOpen] = useState(false);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (paramFilter) setFilter(paramFilter);
  }, [paramFilter]);

  const household = useHousehold((s) => s.household);
  const tasks = useHousehold((s) => s.tasks);

  const filters: Filter[] = [
    'Toutes',
    ...(household?.members.map((m) => m.name) ?? []),
    'Réussies',
    'Invisibles',
    'En retard',
  ];

  const filtered = tasks.filter((t) => {
    if (filter === 'Toutes') return true;
    if (filter === 'Réussies') return !!t.completed_at;
    if (filter === 'Invisibles') return t.is_invisible;
    if (filter === 'En retard') {
      const today = new Date().toISOString().split('T')[0];
      return !t.completed_at && t.due_date && t.due_date < today;
    }
    const member = household?.members.find((m) => m.name === filter);
    return member ? t.assigned_to === member.id : true;
  });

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

  const fabBottom = insets.bottom + 24;
  const fabPlanBottom = fabBottom + 62;

  return (
    <View style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>⚔️ Quêtes</Text>
        <Text style={styles.sub}>Toutes les quêtes de l'équipe</Text>
      </View>

      <ScrollView
        horizontal showsHorizontalScrollIndicator={false}
        style={styles.filtersScroll}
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
          <Text style={styles.empty}>Aucune quête pour ce filtre 🎉</Text>
        )}
        <View style={{ height: 100 }} />
      </ScrollView>

      <TouchableOpacity style={[styles.fabPlan, { bottom: fabPlanBottom }]} onPress={() => setWeeklyPlanOpen(true)}>
        <Text style={styles.fabText}>📅</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.fab, { bottom: fabBottom }]} onPress={() => setModalOpen(true)}>
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>

      <AddTaskModal visible={modalOpen} onClose={() => setModalOpen(false)} />
      <WeeklyPlanModal visible={weeklyPlanOpen} onClose={() => setWeeklyPlanOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 4 },
  title: { fontSize: 26, fontWeight: '800', color: colors.text },
  sub: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  filtersScroll: { flexGrow: 0, flexShrink: 0 },
  filtersRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20, paddingVertical: 8 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 6,
    borderRadius: 0, borderWidth: 2, borderColor: colors.border,
  },
  chipSel: { backgroundColor: colors.primaryLight, borderColor: colors.primary },
  chipText: { fontSize: 13, color: colors.text },
  chipTextSel: { color: colors.primary, fontWeight: '700' },
  scroll: { flex: 1, paddingHorizontal: 20 },
  card: {
    backgroundColor: colors.card, borderRadius: 0,
    padding: 16, marginBottom: 12,
    borderWidth: 3, borderColor: colors.border,
    shadowColor: '#ec13a4', shadowOpacity: 1,
    shadowRadius: 0, shadowOffset: { width: 3, height: 3 }, elevation: 4,
  },
  cardTitle: {
    fontSize: 11, fontWeight: '800', color: colors.textMuted,
    textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 8,
  },
  empty: { textAlign: 'center', color: colors.textMuted, fontSize: 15, marginTop: 60 },
  fab: {
    position: 'absolute', right: 20,
    width: 52, height: 52, borderRadius: 0,
    backgroundColor: colors.primary,
    borderWidth: 3, borderColor: colors.border,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#ec13a4', shadowOpacity: 1,
    shadowRadius: 0, shadowOffset: { width: 3, height: 3 }, elevation: 4,
  },
  fabPlan: {
    position: 'absolute', right: 20,
    width: 46, height: 46, borderRadius: 0,
    backgroundColor: colors.card,
    borderWidth: 3, borderColor: colors.border,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#ec13a4', shadowOpacity: 1,
    shadowRadius: 0, shadowOffset: { width: 3, height: 3 }, elevation: 4,
  },
  fabText: { fontSize: 22, lineHeight: 28 },
});
