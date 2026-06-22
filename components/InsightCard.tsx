import { View, Text, StyleSheet } from 'react-native';
import { WeeklyStats } from '../lib/types';

interface Props {
  stats: WeeklyStats;
}

export function InsightCard({ stats }: Props) {
  const { isBalanced, members, invisibleTasks, totalTasks } = stats;

  // Trouver le membre le plus chargé
  const most = members.reduce(
    (acc, m) => (m.loadPercent > acc.loadPercent ? m : acc),
    members[0]
  );

  const invisiblePct = totalTasks > 0
    ? Math.round((invisibleTasks / totalTasks) * 100)
    : 0;

  if (isBalanced) {
    return (
      <View style={[styles.card, { background: undefined }]}>
        <Text style={styles.emoji}>✅</Text>
        <Text style={styles.title}>Charge équilibrée !</Text>
        <Text style={styles.body}>
          La répartition esta équitable cette semaine. Continuez comme ça !
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <Text style={styles.emoji}>⚠️</Text>
      <Text style={styles.title}>Déséquilibre détecté</Text>
      <Text style={styles.body}>
        {most?.member.name} porte {most?.loadPercent}% de la charge cette semaine.
        {invisiblePct > 30
          ? ` La charge invisible représente ${invisiblePct}% du total.`
          : ''}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    backgroundColor: '#6C63FF',
    backgroundImage: undefined,
  },
  emoji: { fontSize: 28, marginBottom: 6 },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: 'white',
    marginBottom: 4,
  },
  body: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.85)',
    lineHeight: 20,
  },
});
