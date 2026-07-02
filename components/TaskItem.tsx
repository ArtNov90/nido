import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Task } from '../lib/types';
import { colors, CATEGORY_EMOJI } from '../lib/colors';
import { useHousehold } from '../store/useHousehold';
import { XP_QUEST, XP_INVISIBLE } from '../lib/types';

interface Props {
  task: Task;
  showAssignee?: boolean;
}

export function TaskItem({ task, showAssignee = true }: Props) {
  const toggleTask = useHousehold((s) => s.toggleTask);
  const household = useHousehold((s) => s.household);

  const done = !!task.completed_at;
  const assignee = household?.members.find((m) => m.id === task.assigned_to);
  const xp = task.is_invisible ? XP_INVISIBLE : XP_QUEST;

  return (
    <TouchableOpacity
      style={styles.row}
      onPress={() => toggleTask(task.id)}
      activeOpacity={0.7}
    >
      <View style={[styles.checkbox, done && styles.checkboxDone]}>
        {done && <Text style={styles.checkmark}>✓</Text>}
      </View>

      <View style={styles.body}>
        <Text style={[styles.title, done && styles.titleDone]}>{task.title}</Text>
        <View style={styles.tags}>
          {showAssignee && assignee && (
            <View style={styles.tag}>
              <Text style={styles.tagText}>{assignee.emoji} {assignee.name}</Text>
            </View>
          )}
          <View style={[styles.tag, styles.tagCat]}>
            <Text style={styles.tagCatText}>
              {CATEGORY_EMOJI[task.category]} {task.category}
            </Text>
          </View>
          {task.is_invisible && (
            <View style={[styles.tag, styles.tagInvisible]}>
              <Text style={styles.tagInvisibleText}>🧠 Invisible</Text>
            </View>
          )}
        </View>
      </View>

      <View style={[styles.xpBadge, done && styles.xpBadgeDone]}>
        <Text style={[styles.xpText, done && styles.xpTextDone]}>+{xp} XP</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 0,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxDone: {
    backgroundColor: colors.green,
    borderColor: colors.green,
  },
  checkmark: { color: 'white', fontSize: 12, fontWeight: '700' },
  body: { flex: 1 },
  title: { fontSize: 14, fontWeight: '500', color: colors.text },
  titleDone: { textDecorationLine: 'line-through', color: colors.textMuted },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginTop: 4 },
  tag: {
    backgroundColor: colors.primaryLight,
    borderRadius: 0, paddingHorizontal: 8, paddingVertical: 2,
    borderWidth: 1, borderColor: colors.border,
  },
  tagText: { fontSize: 11, color: colors.primary, fontWeight: '500' },
  tagCat: { backgroundColor: '#FFF0E6' },
  tagCatText: { fontSize: 11, color: colors.orange, fontWeight: '500' },
  tagInvisible: { backgroundColor: '#FFE6ED' },
  tagInvisibleText: { fontSize: 11, color: colors.red, fontWeight: '500' },
  xpBadge: {
    backgroundColor: colors.accentLight,
    borderRadius: 0,
    borderWidth: 2, borderColor: colors.border,
    paddingHorizontal: 7, paddingVertical: 3,
  },
  xpBadgeDone: { backgroundColor: '#E8F8F0' },
  xpText: { fontSize: 11, fontWeight: '700', color: colors.accent },
  xpTextDone: { color: colors.green },
});
