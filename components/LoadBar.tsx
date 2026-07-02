import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Member, getLevel } from '../lib/types';
import { colors } from '../lib/colors';

interface Props {
  member: Member;
  playerIndex: number;
  questsThisWeek: number;
  onPress?: () => void;
}

export function PlayerCard({ member, playerIndex, questsThisWeek, onPress }: Props) {
  const level = getLevel(member.xp ?? 0);
  const xpDisplay = level.next
    ? `${member.xp} / ${level.next.min} XP`
    : `${member.xp} XP`;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={onPress ? 0.7 : 1}>
      <View style={styles.playerBadge}>
        <Text style={styles.playerBadgeText}>P{playerIndex + 1}</Text>
      </View>

      <Text style={styles.emoji}>{member.emoji}</Text>
      <Text style={styles.name}>{member.name.toUpperCase()}</Text>

      <View style={styles.levelRow}>
        <Text style={styles.levelEmoji}>{level.emoji}</Text>
        <Text style={styles.levelText}>{level.title}</Text>
      </View>

      <View style={styles.xpTrack}>
        <View style={[styles.xpFill, { width: `${level.progress}%` }]} />
      </View>
      <Text style={styles.xpLabel}>{xpDisplay}</Text>

      <Text style={styles.quests}>
        {questsThisWeek} quête{questsThisWeek !== 1 ? 's' : ''}
      </Text>
      {onPress && <Text style={styles.tap}>Voir le profil →</Text>}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.border,
    shadowColor: colors.text,
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 2, height: 4 },
    elevation: 4,
  },
  playerBadge: {
    position: 'absolute',
    top: 10, right: 10,
    backgroundColor: colors.secondaryLight,
    borderRadius: 6,
    paddingHorizontal: 6, paddingVertical: 2,
    borderWidth: 1, borderColor: colors.secondary,
  },
  playerBadgeText: {
    fontSize: 10, fontWeight: '800',
    color: colors.secondary, letterSpacing: 1,
  },
  emoji: { fontSize: 34, marginBottom: 6 },
  name: {
    fontSize: 12, fontWeight: '800',
    color: colors.text, letterSpacing: 1.5,
    marginBottom: 6,
  },
  levelRow: {
    flexDirection: 'row', alignItems: 'center',
    gap: 4, marginBottom: 8,
  },
  levelEmoji: { fontSize: 12 },
  levelText: {
    fontSize: 11, fontWeight: '700',
    color: colors.primary, letterSpacing: 0.5,
  },
  xpTrack: {
    width: '100%', height: 6,
    backgroundColor: colors.border,
    borderRadius: 99, overflow: 'hidden', marginBottom: 4,
  },
  xpFill: {
    height: '100%',
    backgroundColor: colors.accent,
    borderRadius: 99,
  },
  xpLabel: { fontSize: 10, color: colors.textMuted, marginBottom: 6 },
  quests: { fontSize: 11, color: colors.textMuted, textAlign: 'center' },
  tap: { fontSize: 10, color: colors.primary, fontWeight: '700', marginTop: 8, letterSpacing: 0.3 },
});
