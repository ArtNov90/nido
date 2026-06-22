import { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView,
} from 'react-native';
import { colors } from '../../lib/colors';
import { useHousehold } from '../../store/useHousehold';
import { TaskItem } from '../../components/TaskItem';
import { LoadBar } from '../../components/LoadBar';
import { InsightCard } from '../../components/InsightCard';
import { AddTaskModal } from '../../components/AddTaskModal';

export default function HomeScreen() {
  const [modalOpen, setModalOpen] = useState(false);
  const household = useHousehold((s) => s.household);
  const tasks = useHousehold((s) => s.tasks);
  const getWeeklyStats = useHousehold((s) => s.getWeeklyStats);

  const stats = getWeeklyStats();
  const todayStr = new Date().toISOString().split('T')[0];
  const todayTasks = tasks
    .filter((t) => t.due_date === todayStr && !t.completed_at)
    .slice(0, 4);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.greeting}>👋 Bonjour, {household?.members[0]?.name ?? 'vous'}</Text>
          <Text style={styles.sub}>{household?.name} · cette semaine</Text>
        </View>

        {/* Insight */}
        {stats.totalTasks > 0 && <InsightCard stats={stats} />}

        {/* Résumé */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Cette semaine</Text>
          <View style={styles.summaryGrid}>
            {[
              { num: stats.totalTasks, label: 'Tâches' },
              { num: stats.completedTasks, label: 'Faites ✓' },
              { num: stats.invisibleTasks, label: '🧠 Invisibles' },
              { num: stats.overdueTasks, label: 'En retard' },
            ].map((item) => (
              <View key={item.label} style={styles.summaryItem}>
                <Text style={styles.summaryNum}>{item.num}</Text>
                <Text style={styles.summaryLabel}>{item.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Charge par personne */}
        {stats.members.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Répartition de la charge</Text>
            {stats.members.map((ms, i) => (
              <LoadBar key={ms.member.id} stats={ms} isCurrentUser={i === 0} />
            ))}
          </View>
        )}

        {/* Tâches du jour */}
        {todayTasks.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>À faire aujourd'hui</Text>
            {todayTasks.map((t) => (
              <TaskItem key={t.id} task={t} />
            ))}
          </View>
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
  scroll: { flex: 1, paddingHorizontal: 20 },
  header: { paddingTop: 16, paddingBottom: 12 },
  greeting: { fontSize: 26, fontWeight: '700', color: colors.text },
  sub: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  card: {
    backgroundColor: colors.card, borderRadius: 16,
    padding: 16, marginBottom: 12,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 13, fontWeight: '600', color: colors.textMuted,
    textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 12,
  },
  summaryGrid: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 10,
  },
  summaryItem: {
    flex: 1, minWidth: '45%',
    backgroundColor: colors.primaryLight,
    borderRadius: 12, padding: 14, alignItems: 'center',
  },
  summaryNum: { fontSize: 28, fontWeight: '800', color: colors.primary },
  summaryLabel: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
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
