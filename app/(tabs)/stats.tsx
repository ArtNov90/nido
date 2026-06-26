import { useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, SafeAreaView } from 'react-native';
import { colors, CATEGORY_EMOJI } from '../../lib/colors';
import { useHousehold } from '../../store/useHousehold';
import { getLevel, XP_QUEST, XP_INVISIBLE } from '../../lib/types';

export default function ScoresScreen() {
  const tasks = useHousehold((s) => s.tasks);
  const household = useHousehold((s) => s.household);
  const getWeeklyStats = useHousehold((s) => s.getWeeklyStats);

  const stats = getWeeklyStats();

  const sortedCats = useMemo(() => {
    const byCat = tasks.reduce<Record<string, number>>((acc, t) => {
      acc[t.category] = (acc[t.category] ?? 0) + 1;
      return acc;
    }, {});
    return Object.entries(byCat).sort((a, b) => b[1] - a[1]);
  }, [tasks]);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>🏆 Scores</Text>
          <Text style={styles.sub}>Progression de l'équipe</Text>
        </View>

        {/* Player levels */}
        {household?.members.map((member, i) => {
          const level = getLevel(member.xp ?? 0);
          const memberStat = stats.members.find((ms) => ms.member.id === member.id);
          const xpToNext = level.next ? level.next.min - member.xp : 0;

          return (
            <View key={member.id} style={styles.card}>
              <View style={styles.playerHeader}>
                <Text style={styles.playerEmoji}>{member.emoji}</Text>
                <View style={styles.playerInfo}>
                  <View style={styles.playerNameRow}>
                    <Text style={styles.playerBadge}>P{i + 1}</Text>
                    <Text style={styles.playerName}>{member.name}</Text>
                  </View>
                  <View style={styles.levelRow}>
                    <Text style={styles.levelEmoji}>{level.emoji}</Text>
                    <Text style={styles.levelTitle}>Lv.{level.number} — {level.title}</Text>
                  </View>
                </View>
                <Text style={styles.xpTotal}>{member.xp} XP</Text>
              </View>

              <View style={styles.xpTrack}>
                <View style={[styles.xpFill, { width: `${level.progress}%` }]} />
              </View>
              <Text style={styles.xpSub}>
                {level.next
                  ? `${xpToNext} XP pour atteindre ${level.next.emoji} ${level.next.title}`
                  : '🎉 Niveau maximum atteint !'}
              </Text>

              <View style={styles.statRow}>
                <View style={styles.statItem}>
                  <Text style={styles.statNum}>{memberStat?.total ?? 0}</Text>
                  <Text style={styles.statLabel}>quêtes/semaine</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statNum}>{memberStat?.completed ?? 0}</Text>
                  <Text style={styles.statLabel}>réussies</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statNum}>{memberStat?.invisible ?? 0}</Text>
                  <Text style={styles.statLabel}>🧠 invisibles</Text>
                </View>
              </View>
            </View>
          );
        })}

        {/* Équilibre */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Équilibre de l'équipe</Text>
          {stats.members.map((ms) => (
            <View key={ms.member.id} style={styles.balanceRow}>
              <Text style={styles.balanceName}>{ms.member.emoji} {ms.member.name}</Text>
              <View style={styles.balanceTrack}>
                <View style={[
                  styles.balanceFill,
                  {
                    width: `${ms.loadPercent}%`,
                    backgroundColor: ms.loadPercent > 60 ? colors.red : ms.loadPercent > 45 ? colors.orange : colors.green,
                  },
                ]} />
              </View>
              <Text style={styles.balancePct}>{ms.loadPercent}%</Text>
            </View>
          ))}
          <View style={[styles.badge, stats.isBalanced ? styles.badgeGood : styles.badgeWarn]}>
            <Text style={[styles.badgeText, stats.isBalanced ? styles.badgeTextGood : styles.badgeTextWarn]}>
              {stats.isBalanced ? '⚖️ Équilibré' : '⚠️ Déséquilibré'}
            </Text>
          </View>
        </View>

        {/* XP info */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Système XP</Text>
          <View style={styles.xpInfoRow}>
            <Text style={styles.xpInfoLabel}>⚔️ Quête normale</Text>
            <Text style={styles.xpInfoVal}>+{XP_QUEST} XP</Text>
          </View>
          <View style={styles.xpInfoRow}>
            <Text style={styles.xpInfoLabel}>🧠 Quête invisible</Text>
            <Text style={styles.xpInfoVal}>+{XP_INVISIBLE} XP</Text>
          </View>
        </View>

        {/* Par catégorie */}
        {sortedCats.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Par catégorie</Text>
            {sortedCats.map(([cat, count]) => (
              <View key={cat} style={styles.xpInfoRow}>
                <Text style={styles.xpInfoLabel}>
                  {CATEGORY_EMOJI[cat] ?? '📌'} {cat}
                </Text>
                <Text style={styles.xpInfoVal}>{count} quête{count > 1 ? 's' : ''}</Text>
              </View>
            ))}
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 4 },
  title: { fontSize: 26, fontWeight: '800', color: colors.text },
  sub: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  card: {
    backgroundColor: colors.card, borderRadius: 14,
    padding: 16, marginHorizontal: 16, marginBottom: 12, marginTop: 8,
    borderWidth: 2, borderColor: colors.border,
    shadowColor: colors.text, shadowOpacity: 0.07,
    shadowRadius: 10, shadowOffset: { width: 2, height: 4 }, elevation: 3,
  },
  cardTitle: {
    fontSize: 11, fontWeight: '800', color: colors.textMuted,
    textTransform: 'uppercase', letterSpacing: 2, marginBottom: 12,
  },
  playerHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  playerEmoji: { fontSize: 36 },
  playerInfo: { flex: 1 },
  playerNameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  playerBadge: {
    backgroundColor: colors.secondaryLight,
    color: colors.secondary,
    fontSize: 10, fontWeight: '800',
    paddingHorizontal: 6, paddingVertical: 2,
    borderRadius: 6,
  },
  playerName: { fontSize: 16, fontWeight: '700', color: colors.text },
  levelRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  levelEmoji: { fontSize: 13 },
  levelTitle: { fontSize: 12, fontWeight: '600', color: colors.secondary },
  xpTotal: { fontSize: 20, fontWeight: '800', color: colors.accent },
  xpTrack: {
    height: 8, backgroundColor: colors.border,
    borderRadius: 99, overflow: 'hidden', marginBottom: 4,
  },
  xpFill: { height: '100%', backgroundColor: colors.accent, borderRadius: 99 },
  xpSub: { fontSize: 11, color: colors.textMuted, marginBottom: 12 },
  statRow: { flexDirection: 'row', gap: 8 },
  statItem: {
    flex: 1, backgroundColor: colors.bg,
    borderRadius: 10, padding: 10, alignItems: 'center',
  },
  statNum: { fontSize: 20, fontWeight: '800', color: colors.primary },
  statLabel: { fontSize: 10, color: colors.textMuted, marginTop: 2, textAlign: 'center' },
  balanceRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  balanceName: { fontSize: 13, color: colors.text, width: 80 },
  balanceTrack: {
    flex: 1, height: 8,
    backgroundColor: colors.border, borderRadius: 99, overflow: 'hidden',
  },
  balanceFill: { height: '100%', borderRadius: 99 },
  balancePct: { fontSize: 12, fontWeight: '700', color: colors.text, width: 35, textAlign: 'right' },
  badge: { alignSelf: 'flex-start', borderRadius: 99, paddingHorizontal: 12, paddingVertical: 4, marginTop: 4 },
  badgeGood: { backgroundColor: '#E8F8F0' },
  badgeWarn: { backgroundColor: '#FFF0E6' },
  badgeText: { fontSize: 12, fontWeight: '700' },
  badgeTextGood: { color: colors.green },
  badgeTextWarn: { color: colors.orange },
  xpInfoRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  xpInfoLabel: { fontSize: 13, color: colors.text },
  xpInfoVal: { fontSize: 13, fontWeight: '700', color: colors.accent },
});
