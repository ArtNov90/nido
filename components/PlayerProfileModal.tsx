import { useMemo } from 'react';
import { Modal, View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, CATEGORY_EMOJI } from '../lib/colors';
import { Member, getLevel, LEVELS, Category } from '../lib/types';
import { useHousehold } from '../store/useHousehold';
import { startOfWeek, endOfWeek, isWithinInterval, parseISO } from 'date-fns';

interface Props {
  member: Member | null;
  playerIndex: number;
  visible: boolean;
  onClose: () => void;
}

export function PlayerProfileModal({ member, playerIndex, visible, onClose }: Props) {
  const tasks = useHousehold((s) => s.tasks);

  const stats = useMemo(() => {
    if (!member) return null;

    const now = new Date();
    const weekStart = startOfWeek(now, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(now, { weekStartsOn: 1 });

    const myTasks = tasks.filter((t) => t.assigned_to === member.id);

    const weekTasks = myTasks.filter((t) => {
      if (!t.due_date) return false;
      return isWithinInterval(parseISO(t.due_date), { start: weekStart, end: weekEnd });
    });

    const completed = weekTasks.filter((t) => !!t.completed_at);
    const invisible = weekTasks.filter((t) => t.is_invisible);
    const overdue = weekTasks.filter((t) => {
      if (t.completed_at || !t.due_date) return false;
      return parseISO(t.due_date) < now;
    });

    const byCategory = myTasks.reduce<Record<string, number>>((acc, t) => {
      acc[t.category] = (acc[t.category] ?? 0) + 1;
      return acc;
    }, {});

    const recentDone = [...myTasks]
      .filter((t) => !!t.completed_at)
      .sort((a, b) => (b.completed_at ?? '').localeCompare(a.completed_at ?? ''))
      .slice(0, 5);

    const completionRate = weekTasks.length > 0
      ? Math.round((completed.length / weekTasks.length) * 100)
      : 0;

    return {
      totalAll: myTasks.length,
      weekTotal: weekTasks.length,
      weekCompleted: completed.length,
      weekInvisible: invisible.length,
      weekOverdue: overdue.length,
      completionRate,
      byCategory,
      recentDone,
    };
  }, [member, tasks]);

  if (!member || !stats) return null;

  const level = getLevel(member.xp ?? 0);
  const xpToNext = level.next ? level.next.min - member.xp : 0;

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <TouchableOpacity style={styles.backdrop} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />

          {/* En-tête joueur */}
          <View style={styles.heroRow}>
            <Text style={styles.heroEmoji}>{member.emoji}</Text>
            <View style={{ flex: 1 }}>
              <View style={styles.nameRow}>
                <Text style={styles.heroName}>{member.name}</Text>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>P{playerIndex + 1}</Text>
                </View>
              </View>
              <View style={styles.levelRow}>
                <Text style={styles.levelEmoji}>{level.emoji}</Text>
                <Text style={styles.levelTitle}>{level.title}</Text>
                <Text style={styles.levelNum}> · Niv. {level.number}</Text>
              </View>
            </View>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>

            {/* XP & progression */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Expérience</Text>
              <View style={styles.xpRow}>
                <Text style={styles.xpValue}>{member.xp} XP</Text>
                {level.next && (
                  <Text style={styles.xpSub}>encore {xpToNext} XP pour {level.next.emoji} {level.next.title}</Text>
                )}
              </View>
              <View style={styles.xpTrack}>
                <View style={[styles.xpFill, { width: `${level.progress}%` }]} />
              </View>
              <View style={styles.levelsRow}>
                {LEVELS.map((l, i) => (
                  <View key={i} style={[styles.levelDot, member.xp >= l.min && styles.levelDotOn]}>
                    <Text style={styles.levelDotEmoji}>{l.emoji}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Stats semaine */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Cette semaine</Text>
              <View style={styles.grid}>
                <StatBox value={stats.weekTotal}     label="Quêtes"      accent={colors.primary} />
                <StatBox value={stats.weekCompleted} label="Réussies"     accent={colors.green} />
                <StatBox value={stats.weekInvisible} label="Invisibles"   accent={colors.secondary} />
                <StatBox value={stats.weekOverdue}   label="En retard"    accent={colors.red} />
              </View>

              {stats.weekTotal > 0 && (
                <View style={styles.rateRow}>
                  <Text style={styles.rateLabel}>Taux de complétion</Text>
                  <Text style={[
                    styles.rateValue,
                    { color: stats.completionRate >= 70 ? colors.green : stats.completionRate >= 40 ? colors.secondary : colors.red }
                  ]}>
                    {stats.completionRate}%
                  </Text>
                </View>
              )}
            </View>

            {/* Répartition par catégorie */}
            {Object.keys(stats.byCategory).length > 0 && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Par catégorie (total)</Text>
                {Object.entries(stats.byCategory)
                  .sort(([, a], [, b]) => b - a)
                  .map(([cat, count]) => (
                    <View key={cat} style={styles.catRow}>
                      <Text style={styles.catEmoji}>{CATEGORY_EMOJI[cat]}</Text>
                      <Text style={styles.catName}>{cat}</Text>
                      <View style={styles.catBar}>
                        <View style={[styles.catFill, { width: `${Math.min((count / stats.totalAll) * 100, 100)}%` }]} />
                      </View>
                      <Text style={styles.catCount}>{count}</Text>
                    </View>
                  ))}
              </View>
            )}

            {/* Quêtes récentes */}
            {stats.recentDone.length > 0 && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Dernières quêtes réussies</Text>
                {stats.recentDone.map((t) => (
                  <View key={t.id} style={styles.recentRow}>
                    <Text style={styles.recentEmoji}>{CATEGORY_EMOJI[t.category]}</Text>
                    <Text style={styles.recentTitle} numberOfLines={1}>{t.title}</Text>
                    {t.is_invisible && <Text style={styles.invisTag}>🧠</Text>}
                  </View>
                ))}
              </View>
            )}

            <View style={{ height: 20 }} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function StatBox({ value, label, accent }: { value: number; label: string; accent: string }) {
  return (
    <View style={[styles.statBox, { borderColor: accent + '40' }]}>
      <Text style={[styles.statNum, { color: accent }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: 0, borderTopRightRadius: 0,
    borderTopWidth: 3, borderLeftWidth: 3, borderRightWidth: 3,
    borderColor: colors.border,
    padding: 20, paddingBottom: 40, maxHeight: '92%',
  },
  handle: {
    width: 40, height: 4, borderRadius: 0,
    backgroundColor: colors.border, alignSelf: 'center', marginBottom: 20,
  },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 20 },
  heroEmoji: { fontSize: 52 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  heroName: { fontSize: 22, fontWeight: '900', color: colors.text },
  badge: {
    backgroundColor: colors.secondaryLight, borderRadius: 0,
    paddingHorizontal: 8, paddingVertical: 2,
    borderWidth: 2, borderColor: colors.secondary,
  },
  badgeText: { fontSize: 11, fontWeight: '800', color: colors.secondary },
  levelRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  levelEmoji: { fontSize: 14 },
  levelTitle: { fontSize: 13, fontWeight: '700', color: colors.primary },
  levelNum: { fontSize: 12, color: colors.textMuted },

  card: {
    backgroundColor: colors.card, borderRadius: 0,
    padding: 14, marginBottom: 12,
    borderWidth: 3, borderColor: colors.border,
    shadowColor: '#ec13a4', shadowOpacity: 1, shadowRadius: 0,
    shadowOffset: { width: 3, height: 3 }, elevation: 4,
  },
  cardTitle: {
    fontSize: 10, fontWeight: '800', color: colors.textMuted,
    textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 12,
  },

  xpRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 },
  xpValue: { fontSize: 20, fontWeight: '900', color: colors.accent },
  xpSub: { fontSize: 11, color: colors.textMuted, flexShrink: 1, textAlign: 'right' },
  xpTrack: {
    height: 8, backgroundColor: colors.border,
    borderRadius: 0, overflow: 'hidden', marginBottom: 12,
  },
  xpFill: { height: '100%', backgroundColor: colors.accent, borderRadius: 0 },
  levelsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  levelDot: {
    width: 32, height: 32, borderRadius: 0,
    backgroundColor: colors.border,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: colors.border,
  },
  levelDotOn: { backgroundColor: colors.accentLight },
  levelDotEmoji: { fontSize: 16 },

  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  statBox: {
    flex: 1, minWidth: '45%',
    backgroundColor: colors.bg, borderRadius: 0,
    padding: 12, alignItems: 'center',
    borderWidth: 2,
  },
  statNum: { fontSize: 24, fontWeight: '900' },
  statLabel: { fontSize: 10, color: colors.textMuted, marginTop: 2, letterSpacing: 0.5 },
  rateRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginTop: 12,
    paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.border,
  },
  rateLabel: { fontSize: 13, fontWeight: '600', color: colors.text },
  rateValue: { fontSize: 20, fontWeight: '900' },

  catRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  catEmoji: { fontSize: 16, width: 22 },
  catName: { fontSize: 12, color: colors.text, width: 80 },
  catBar: { flex: 1, height: 6, backgroundColor: colors.border, borderRadius: 0, overflow: 'hidden' },
  catFill: { height: '100%', backgroundColor: colors.primary, borderRadius: 0 },
  catCount: { fontSize: 12, fontWeight: '700', color: colors.textMuted, width: 20, textAlign: 'right' },

  recentRow: {
    flexDirection: 'row', alignItems: 'center',
    gap: 8, paddingVertical: 6,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  recentEmoji: { fontSize: 16 },
  recentTitle: { flex: 1, fontSize: 13, color: colors.text },
  invisTag: { fontSize: 14 },
});
