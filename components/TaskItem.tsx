import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Task, Member } from '../lib/types';
import { colors, CATEGORY_EMOJI } from '../lib/colors';
import { useHousehold } from '../store/useHousehold';

interface Props {
  task: Task;
  showAssignee?: boolean;
}

export function TaskItem({ task, showAssignee = true }: Props) {
  const toggleTask = useHousehold((s) => s.toggleTask);
  const household = useHousehold((s) => s.household);

  const done = !!task.completed_at;
  const assignee = household?.members.find((m) => m.id === task.assigned_to);

  return (
    <TouchableOpacity
      style={styles.row}
      onPress={() => toggleTask(task.id)}
      activeOpacity={0.7}
    >
      {/* Checkbox */}
      <View style={[styles.checkbox, done && styles.checkboxDone]}>
        {done && <Text style={styles.checkmark}>✓</Text>}
      </View>

      {/* Contenu */}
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
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.border,
    marginTop: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxDone: {
    backgroundColor: colors.green,
    borderColor: colors.green,
  },
  checkmark: {
    color: 'white',
    fontSize: 12,
    fontWeight: '700',
  },
  body: { flex: 1 },
  title: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
  },
  titleDone: {
    textDecorationLine: 'line-through',
    color: colors.textMuted,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 5,
  },
  tag: {
    backgroundColor: colors.primaryLight,
    borderRadius: 99,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  tagText: {
    fontSize: 11,
    color: colors.primary,
    fontWeight: '500',
  },
  tagCat: {
    backgroundColor: '#FFF0E6',
  },
  tagCatText: {
    fontSize: 11,
    color: colors.orange,
    fontWeight: '500',
  },
  tagInvisible: {
    backgroundColor: '#FFE6ED',
  },
  tagInvisibleText: {
    fontSize: 11,
    color: colors.red,
    fontWeight: '500',
  },
});
