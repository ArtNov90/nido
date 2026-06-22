import {
  View, Text, ScrollView, StyleSheet, SafeAreaView,
} from 'react-native';
import Svg, { Circle, Polyline, Line, Text as SvgText } from 'react-native-svg';
import { colors, CATEGORY_EMOJI } from '../../lib/colors';
import { useHousehold } from '../../store/useHousehold';
import { Category } from '../../lib/types';

export default function StatsScreen() {
  const tasks = useHousehold((s) => s.tasks);
  const getWeeklyStats = useHousehold((s) => s.getWeeklyStats);

  const stats = getWeeklyStats();
  const { members, totalTasks, completedTasks, overdueTasks, invisibleTasks, isBalanced } = stats;

  // Comptage par catégorie
  const byCat = tasks.reduce<Record<string, number>>((acc, t) => {
    acc[t.category] = (acc[t.category] ?? 0) + 1;
    return acc;
  }, {});
  const sortedCats = Object.entries(byCat).sort((a, b) => b[1] - a[1]);

  // Couleurs des membres pour le donut
  const memberColors = [colors.red, colors.green, colors.orange, colors.primary];

  // Donut SVG simplifié
  const R = 40;
  const CX = 55;
  const CY = 55;
  const circumference = 2 * Math.PI * R;

  let offset = 0;
  const arcs = members.map((ms, i) => {
    const dash = (ms.loadPercent / 100) * circumference;
    const gap = circumference - dash;
    const strokeDashoffset = circumference * 0.25 - offset; // rotate -90°
    const arc = { dash, gap, strokeDashoffset: -offset, color: memberColors[i % memberColors.length] };
    offset += dash;
    return arc;
  });

  const badgeStyle = (pct: number) => ({
    ...styles.badge,
    backgroundColor: pct > 60 ? '#FFE6ED' : pct > 45 ? '#FFF0E6' : '#E8F8F0',
  });
  const badgeTextStyle = (pct: number) => ({
    ...styles.badgeText,
    color: pct > 60 ? colors.red : pct > 45 ? colors.orange : colors.green,
  });

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>📊 Tableau de bord</Text>
          <Text style={styles.sub}>Analyse de la charge mentale</Text>
        </View>

        {/* Donut */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Charge totale — semaine</Text>
          <View style={styles.donutWrap}>
            <Svg width={110} height={110} viewBox="0 0 110 110">
              {/* Track */}
              <Circle cx={CX} cy={CY} r={R} fill="none" stroke={colors.border} strokeWidth={18} />
              {/* Arcs par membre */}
              {arcs.map((arc, i) => (
                <Circle
                  key={i}
                  cx={CX} cy={CY} r={R}
                  fill="none"
                  stroke={arc.color}
                  strokeWidth={18}
                  strokeDasharray={`${arc.dash} ${arc.gap}`}
                  strokeDashoffset={arc.strokeDashoffset}
                />
              ))}
              {/* Label centre */}
              <SvgText x={CX} y={CY - 6} textAnchor="middle" fontSize={18} fontWeight="800" fill={colors.text}>
                {members[0]?.loadPercent ?? 0}%
              </SvgText>
              <SvgText x={CX} y={CY + 10} textAnchor="middle" fontSize={11} fill={colors.textMuted}>
                {members[0]?.member.name ?? ''}
              </SvgText>
            </Svg>

            <View style={styles.legend}>
              {members.map((ms, i) => (
                <View key={ms.member.id} style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: memberColors[i % memberColors.length] }]} />
                  <Text style={styles.legendName}>{ms.member.name}</Text>
                  <Text style={styles.legendPct}>{ms.loadPercent}%</Text>
                </View>
              ))}
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: colors.orange }]} />
                <Text style={styles.legendName}>🧠 Invisible</Text>
                <Text style={styles.legendPct}>
                  {totalTasks > 0 ? Math.round((invisibleTasks / totalTasks) * 100) : 0}%
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Indicateurs */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Indicateurs clés</Text>

          {[
            {
              label: 'Équilibre global',
              render: () => (
                <View style={badgeStyle(isBalanced ? 0 : 70)}>
                  <Text style={badgeTextStyle(isBalanced ? 0 : 70)}>
                    {isBalanced ? 'Équilibré ✓' : 'Déséquilibré'}
                  </Text>
                </View>
              ),
            },
            ...members.map((ms) => ({
              label: `Charge invisible (${ms.member.name})`,
              render: () => {
                const invisPct = ms.total > 0 ? Math.round((ms.invisible / ms.total) * 100) : 0;
                return (
                  <View style={badgeStyle(invisPct > 35 ? 70 : 0)}>
                    <Text style={badgeTextStyle(invisPct > 35 ? 70 : 0)}>
                      {invisPct}% {invisPct > 35 ? '— Élevée' : '— OK'}
                    </Text>
                  </View>
                );
              },
            })),
            {
              label: 'Tâches complétées',
              render: () => (
                <Text style={styles.statVal}>{completedTasks} / {totalTasks}</Text>
              ),
            },
            {
              label: 'En retard',
              render: () => (
                <View style={badgeStyle(overdueTasks > 0 ? 50 : 0)}>
                  <Text style={badgeTextStyle(overdueTasks > 0 ? 50 : 0)}>
                    {overdueTasks} tâche{overdueTasks !== 1 ? 's' : ''}
                  </Text>
                </View>
              ),
            },
          ].map((row, i) => (
            <View key={i} style={styles.statRow}>
              <Text style={styles.statLabel}>{row.label}</Text>
              {row.render()}
            </View>
          ))}
        </View>

        {/* Par catégorie */}
        {sortedCats.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Par catégorie</Text>
            {sortedCats.map(([cat, count]) => (
              <View key={cat} style={styles.statRow}>
                <Text style={styles.statLabel}>
                  {CATEGORY_EMOJI[cat] ?? '📌'} {cat}
                </Text>
                <Text style={styles.statVal}>{count} tâche{count > 1 ? 's' : ''}</Text>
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
  title: { fontSize: 26, fontWeight: '700', color: colors.text },
  sub: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  card: {
    backgroundColor: colors.card, borderRadius: 16,
    padding: 16, marginHorizontal: 20, marginBottom: 12, marginTop: 8,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  cardTitle: {
    fontSize: 13, fontWeight: '600', color: colors.textMuted,
    textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 12,
  },
  donutWrap: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  legend: { flex: 1 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendName: { flex: 1, fontSize: 13, color: colors.text },
  legendPct: { fontSize: 13, fontWeight: '700', color: colors.text },
  statRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  statLabel: { fontSize: 13, color: colors.textMuted, flex: 1 },
  statVal: { fontSize: 14, fontWeight: '700', color: colors.text },
  badge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 99 },
  badgeText: { fontSize: 11, fontWeight: '600' },
});
