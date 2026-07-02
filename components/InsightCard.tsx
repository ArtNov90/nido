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
          <Text style={styles.title}>DUO ÉQUILIBRÉ</Text>
          <Text style={styles.sub}>La charge est bien répartie cette semaine. Continuez ainsi !</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.card, styles.cardWarn]}>
      <Text style={styles.emoji}>⚠️</Text>
      <View style={styles.body}>
        <Text style={styles.title}>DÉSÉQUILIBRE DÉTECTÉ</Text>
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
    borderRadius: 0, padding: 14,
    flexDirection: 'row', alignItems: 'center',
    gap: 12, marginBottom: 12,
    borderWidth: 3,
    shadowColor: '#ec13a4',
    shadowOpacity: 1,
    shadowRadius: 0,
    shadowOffset: { width: 3, height: 3 },
    elevation: 4,
  },
  cardGood: {
    backgroundColor: '#F0F7F2',
    borderColor: colors.primary,
  },
  cardWarn: {
    backgroundColor: '#FDF3E8',
    borderColor: colors.orange,
  },
  emoji: { fontSize: 26 },
  body: { flex: 1 },
  title: {
    fontSize: 11, fontWeight: '800',
    color: colors.text, letterSpacing: 1.5,
  },
  sub: {
    fontSize: 12, color: colors.textMuted,
    marginTop: 3, lineHeight: 18,
  },
});
