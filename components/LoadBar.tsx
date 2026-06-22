import { View, Text, StyleSheet } from 'react-native';
import { Member, getLevel } from '../lib/types';
import { colors } from '../lib/colors';

interface Props {
  member: Member;
  playerIndex: number;
  questsThisWeek: number;
}

export function PlayerCard({ member, playerIndex, questsThisWeek }: Props) {
  const level = getLevel(member.xp ?? 0);
  const xpDisplay = level.next
    ? `${member.xp} / ${level.next.min} XP`
    : `${member.xp} XP`;

  return (
    <View style={styles.card}>
      <View style={styles.playerBadge}>
        <Text style={styles.playerBadgeText}>P{playerIndex + 1}</Text>
      </View>

      <Text style={styles.emoji}>{member.emoji}</Text>
      <Text style={styles.name}>{member.name}</Text>

      <View style={styles.levelRow}>
        <Text style={styles.levelEmoji}>{level.emoji}</Text>
        <Text style={styles.levelText}>Lv.{level.number} {level.title}</Text>
      </View>

      <View style={styles.xpTrack}>
        <View style={[styles.xpFill, { width: `${level.progress}%` }]} />
      </View>
      <Text style={styles.xpLabel}>{xpDisplay}</Text>

      <Text style={styles.quests}>
        {questsThisWeek} quête{questsThisWeek !== 1 ? 's' : ''} cette semaine
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 14,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  playerBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: colors.secondaryLight,
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  playerBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.secondary,
  },
  emoji: { fontSize: 32, marginBottom: 4 },
  name: { fontSize: 14, fontWeight: '700', color: colors.text, marginBottom: 6 },
  levelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 8,
  },
  levelEmoji: { fontSize: 12 },
  levelText: { fontSize: 11, fontWeight: '600', color: colors.secondary },
  xpTrack: {
    width: '100%',
    height: 6,
    backgroundColor: colors.border,
    borderRadius: 99,
    overflow: 'hidden',
    marginBottom: 4,
  },
  xpFill: {
    height: '100%',
    backgroundColor: colors.accent,
    borderRadius: 99,
  },
  xpLabel: { fontSize: 10, color: colors.textMuted, marginBottom: 6 },
  quests: { fontSize: 11, color: colors.textMuted, textAlign: 'center' },
});
