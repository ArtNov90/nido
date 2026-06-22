import { View, Text, StyleSheet } from 'react-native';
import { WeeklyStats } from '../lib/types';
import { colors } from '../lib/colors';

interface Props {
  stats: WeeklyStats;
}

export function InsightCard({ stats }: Props) {
  const { isBalanced, members, invisibleTasks, totalTasks } = stats;

  const most = members.length > 0
    ? members.reduce((acc, m) => (m.loadPercent > acc.loadPercent ? m : acc), members[0])
    : null;

  const invisiblePct = totalTasks > 0
    ? Math.round((invisibleTasks / totalTasks) * 100)
    : 0;

  if (isBalanced) {
    return (
      <View style={[styles.card, styles.cardGood]}>
        <Text style={styles.emoji}>⚖️</Text>
        <View style={styles.body}>
          <Text style={styles.title}>Duo équilibré !</Text>
          <Text style={styles.sub}>La charge est bien répartie cette semaine. GG !</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.card, styles.cardWarn]}>
      <Text style={styles.emoji}>⚠️</Text>
      <View style={styles.body}>
        <Text style={styles.title}>Déséquilibre détecté</Text>
        <Text style={styles.sub}>
          {most?.member.emoji} {most?.member.name} porte {most?.loadPercent}% des quêtes.
          {invisiblePct > 30 ? ` Charge invisible : ${invisiblePct}%.` : ''}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16, padding: 14,
    flexDirection: 'row', alignItems: 'center',
    gap: 12, marginBottom: 12,
  },
  cardGood: { backgroundColor: '#E8F8F0' },
  cardWarn: { backgroundColor: '#FFF0E6' },
  emoji: { fontSize: 28 },
  body: { flex: 1 },
  title: { fontSize: 14, fontWeight: '700', color: colors.text },
  sub: { fontSize: 12, color: colors.textMuted, marginTop: 2, lineHeight: 18 },
});
