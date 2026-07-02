import { useState, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Share, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { colors } from '../../lib/colors';
import { useHousehold } from '../../store/useHousehold';
import { supabase } from '../../lib/supabase';
import { TaskItem } from '../../components/TaskItem';
import { PlayerCard } from '../../components/LoadBar';
import { InsightCard } from '../../components/InsightCard';
import { AddTaskModal } from '../../components/AddTaskModal';
import { PlayerProfileModal } from '../../components/PlayerProfileModal';
import { Member } from '../../lib/types';

export default function HomeScreen() {
  const [modalOpen, setModalOpen] = useState(false);
  const [profileMember, setProfileMember] = useState<{ member: Member; index: number } | null>(null);
  const router = useRouter();

  const household = useHousehold((s) => s.household);
  const tasks = useHousehold((s) => s.tasks);
  const getWeeklyStats = useHousehold((s) => s.getWeeklyStats);

  const stats = getWeeklyStats();

  const shareCode = async () => {
    if (!household?.invite_code) return;
    if (Platform.OS === 'web') {
      await navigator.clipboard.writeText(household.invite_code);
      alert(`Code copié : ${household.invite_code}`);
    } else {
      await Share.share({ message: `Rejoins mon équipe Nido avec le code : ${household.invite_code}` });
    }
  };
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const todayTasks = useMemo(
    () => tasks.filter((t) => t.due_date === todayStr && !t.completed_at).slice(0, 4),
    [tasks, todayStr]
  );

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.logo}>🎮</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Nido</Text>
            <Text style={styles.sub}>{household?.name} · cette semaine</Text>
          </View>
          <TouchableOpacity onPress={() => supabase.auth.signOut()} style={styles.logoutBtn}>
            <Text style={styles.logoutText}>⎋</Text>
          </TouchableOpacity>
        </View>

        {/* Player cards */}
        {household && household.members.length > 0 && (
          <View style={styles.playersRow}>
            {household.members.map((member, i) => {
              const memberStat = stats.members.find((ms) => ms.member.id === member.id);
              return (
                <PlayerCard
                  key={member.id}
                  member={member}
                  playerIndex={i}
                  questsThisWeek={memberStat?.total ?? 0}
                  onPress={() => setProfileMember({ member, index: i })}
                />
              );
            })}
          </View>
        )}

        {/* Insight */}
        {stats.totalTasks > 0 && <InsightCard stats={stats} />}

        {/* Résumé semaine */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Cette semaine</Text>
          <View style={styles.summaryGrid}>
            {[
              { num: stats.totalTasks,     label: '⚔️ Quêtes',     filter: 'Toutes' },
              { num: stats.completedTasks, label: '✅ Réussies',    filter: 'Réussies' },
              { num: stats.invisibleTasks, label: '🧠 Invisibles',  filter: 'Invisibles' },
              { num: stats.overdueTasks,   label: '⏰ En retard',   filter: 'En retard' },
            ].map((item) => (
              <TouchableOpacity
                key={item.label}
                style={styles.summaryItem}
                onPress={() => router.push({ pathname: '/tasks', params: { filter: item.filter } })}
              >
                <Text style={styles.summaryNum}>{item.num}</Text>
                <Text style={styles.summaryLabel}>{item.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Code d'invitation */}
        {household?.invite_code && household.members.length < 2 && (
          <TouchableOpacity style={styles.inviteCard} onPress={shareCode}>
            <View style={styles.inviteLeft}>
              <Text style={styles.inviteLabel}>INVITER P2</Text>
              <Text style={styles.inviteCode}>{household.invite_code}</Text>
              <Text style={styles.inviteSub}>Appuie pour copier le code</Text>
            </View>
            <Text style={styles.inviteIcon}>🔗</Text>
          </TouchableOpacity>
        )}

        {/* Quêtes du jour */}
        {todayTasks.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>⚔️ Quêtes du jour</Text>
            {todayTasks.map((t) => (
              <TaskItem key={t.id} task={t} />
            ))}
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      <TouchableOpacity style={styles.fab} onPress={() => setModalOpen(true)}>
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>

      <AddTaskModal visible={modalOpen} onClose={() => setModalOpen(false)} />
      <PlayerProfileModal
        visible={!!profileMember}
        member={profileMember?.member ?? null}
        playerIndex={profileMember?.index ?? 0}
        onClose={() => setProfileMember(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: { flex: 1, paddingHorizontal: 16 },
  header: {
    flexDirection: 'row', alignItems: 'center',
    gap: 10, paddingTop: 16, paddingBottom: 16,
  },
  logo: { fontSize: 32 },
  title: { fontSize: 24, fontWeight: '800', color: colors.text },
  sub: { fontSize: 12, color: colors.textMuted, marginTop: 1 },
  playersRow: {
    flexDirection: 'row', gap: 10, marginBottom: 12,
  },
  card: {
    backgroundColor: colors.card, borderRadius: 0,
    padding: 16, marginBottom: 12,
    borderWidth: 3, borderColor: colors.border,
    shadowColor: '#ec13a4', shadowOpacity: 1,
    shadowRadius: 0, shadowOffset: { width: 3, height: 3 }, elevation: 4,
  },
  cardTitle: {
    fontSize: 11, fontWeight: '800', color: colors.textMuted,
    textTransform: 'uppercase', letterSpacing: 2, marginBottom: 12,
  },
  summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  summaryItem: {
    flex: 1, minWidth: '45%',
    backgroundColor: colors.primaryLight,
    borderRadius: 0, padding: 12, alignItems: 'center',
    borderWidth: 2, borderColor: colors.border,
  },
  summaryNum: { fontSize: 26, fontWeight: '900', color: colors.primary },
  summaryLabel: { fontSize: 10, color: colors.textMuted, marginTop: 2, letterSpacing: 0.5 },
  fab: {
    position: 'absolute', right: 20, bottom: 90,
    width: 52, height: 52, borderRadius: 0,
    backgroundColor: colors.primary,
    borderWidth: 3, borderColor: colors.border,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#ec13a4', shadowOpacity: 1,
    shadowRadius: 0, shadowOffset: { width: 3, height: 3 }, elevation: 4,
  },
  fabText: { fontSize: 28, color: 'white', lineHeight: 34 },
  inviteCard: {
    backgroundColor: colors.accentLight,
    borderRadius: 0, padding: 16, marginBottom: 12,
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 3, borderColor: colors.border,
    shadowColor: '#ec13a4', shadowOpacity: 1,
    shadowRadius: 0, shadowOffset: { width: 3, height: 3 }, elevation: 4,
  },
  inviteLeft: { flex: 1 },
  inviteLabel: {
    fontSize: 10, fontWeight: '800',
    color: colors.textMuted, letterSpacing: 2, marginBottom: 4,
  },
  inviteCode: {
    fontSize: 28, fontWeight: '900',
    color: colors.text, letterSpacing: 6,
  },
  inviteSub: { fontSize: 11, color: colors.textMuted, marginTop: 4 },
  inviteIcon: { fontSize: 32 },
  logoutBtn: {
    width: 36, height: 36, borderRadius: 0,
    backgroundColor: colors.secondaryLight,
    borderWidth: 2, borderColor: colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  logoutText: { fontSize: 18, color: colors.secondary },
});
