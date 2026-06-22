import { View, Text, StyleSheet } from 'react-native';
import { MemberStats } from '../lib/types';
import { colors } from '../lib/colors';

interface Props {
  stats: MemberStats;
  isCurrentUser?: boolean;
}

export function LoadBar({ stats, isCurrentUser }: Props) {
  const { member, total, invisible, loadPercent } = stats;

  const barColor =
    loadPercent > 60 ? colors.red : loadPercent > 45 ? colors.orange : colors.green;

  return (
    <View style={styles.row}>
      <View style={[styles.avatar, { backgroundColor: colors.primaryLight }]}>
        <Text style={styles.avatarEmoji}>{member.emoji}</Text>
      </View>
      <View style={styles.info}>
        <View style={styles.nameRow}>
          <Text style={styles.name}>
            {member.name}
            {isCurrentUser && (
              <Text style={styles.you}> (vous)</Text>
            )}
          </Text>
          <Text style={[styles.pct, { color: barColor }]}>{loadPercent}%</Text>
        </View>
        <Text style={styles.sub}>
          {total} tâche{total !== 1 ? 's' : ''}
          {invisible > 0 ? ` · dont ${invisible} invisible${invisible > 1 ? 's' : ''}` : ''}
        </Text>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${loadPercent}%`, backgroundColor: barColor }]} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarEmoji: { fontSize: 18 },
  info: { flex: 1 },
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: { fontSize: 14, fontWeight: '600', color: colors.text },
  you: { fontSize: 12, color: colors.textMuted, fontWeight: '400' },
  pct: { fontSize: 14, fontWeight: '700' },
  sub: { fontSize: 12, color: colors.textMuted, marginTop: 1 },
  track: {
    height: 8,
    backgroundColor: colors.border,
    borderRadius: 99,
    marginTop: 5,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: 99 },
});
