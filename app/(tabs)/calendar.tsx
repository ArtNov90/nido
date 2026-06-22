import { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView,
} from 'react-native';
import {
  startOfMonth, endOfMonth, eachDayOfInterval,
  startOfWeek, endOfWeek, format, isSameDay, isSameMonth,
  addMonths, subMonths,
} from 'date-fns';
import { fr } from 'date-fns/locale';
import { colors, CATEGORY_EMOJI } from '../../lib/colors';
import { useHousehold } from '../../store/useHousehold';

const DAY_NAMES = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

export default function CalendarScreen() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  const tasks = useHousehold((s) => s.tasks);
  const household = useHousehold((s) => s.household);

  // Jours à afficher (grille complète lundi→dimanche)
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd });

  const hasTasks = (date: Date) => {
    const str = format(date, 'yyyy-MM-dd');
    return tasks.some((t) => t.due_date === str);
  };

  const selectedTasks = tasks.filter(
    (t) => t.due_date === format(selectedDate, 'yyyy-MM-dd')
  );

  const getMember = (id: string) =>
    household?.members.find((m) => m.id === id);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>📅 Calendrier</Text>
          <Text style={styles.sub}>Organisation de l'équipe</Text>
        </View>

        {/* Calendrier */}
        <View style={styles.card}>
          {/* Navigation mois */}
          <View style={styles.calNav}>
            <TouchableOpacity onPress={() => setCurrentMonth((m) => subMonths(m, 1))}>
              <Text style={styles.navArrow}>‹</Text>
            </TouchableOpacity>
            <Text style={styles.monthLabel}>
              {format(currentMonth, 'MMMM yyyy', { locale: fr })}
            </Text>
            <TouchableOpacity onPress={() => setCurrentMonth((m) => addMonths(m, 1))}>
              <Text style={styles.navArrow}>›</Text>
            </TouchableOpacity>
          </View>

          {/* Noms des jours */}
          <View style={styles.dayNames}>
            {DAY_NAMES.map((d, i) => (
              <Text key={i} style={styles.dayName}>{d}</Text>
            ))}
          </View>

          {/* Grille */}
          <View style={styles.grid}>
            {days.map((day, i) => {
              const isToday = isSameDay(day, new Date());
              const isSelected = isSameDay(day, selectedDate);
              const inMonth = isSameMonth(day, currentMonth);
              const hasTask = hasTasks(day);

              return (
                <TouchableOpacity
                  key={i}
                  style={[
                    styles.dayCell,
                    isSelected && styles.dayCellSelected,
                    isToday && !isSelected && styles.dayCellToday,
                  ]}
                  onPress={() => setSelectedDate(day)}
                >
                  <Text style={[
                    styles.dayNum,
                    !inMonth && styles.dayNumFaded,
                    (isSelected || isToday) && styles.dayNumWhite,
                  ]}>
                    {format(day, 'd')}
                  </Text>
                  {hasTask && (
                    <View style={[
                      styles.dot,
                      (isSelected || isToday) && styles.dotWhite,
                    ]} />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Tâches du jour sélectionné */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            {format(selectedDate, "EEEE d MMMM", { locale: fr })}
          </Text>
          {selectedTasks.length === 0 ? (
            <Text style={styles.empty}>Aucune tâche ce jour 🎉</Text>
          ) : (
            selectedTasks.map((t) => {
              const member = getMember(t.assigned_to);
              return (
                <View key={t.id} style={styles.event}>
                  <View style={[
                    styles.eventDot,
                    { backgroundColor: t.is_invisible ? colors.red : colors.primary },
                  ]} />
                  <View style={styles.eventInfo}>
                    <Text style={styles.eventName}>{t.title}</Text>
                    <Text style={styles.eventMeta}>
                      {t.is_invisible ? '🧠 Invisible · ' : ''}
                      {member ? `${member.emoji} ${member.name}` : ''}
                      {t.category ? ` · ${CATEGORY_EMOJI[t.category]} ${t.category}` : ''}
                    </Text>
                  </View>
                </View>
              );
            })
          )}
        </View>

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
    textTransform: 'capitalize', marginBottom: 12,
  },
  calNav: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 12,
  },
  navArrow: { fontSize: 24, color: colors.primary, paddingHorizontal: 8 },
  monthLabel: { fontSize: 16, fontWeight: '700', color: colors.text, textTransform: 'capitalize' },
  dayNames: { flexDirection: 'row', marginBottom: 4 },
  dayName: {
    flex: 1, textAlign: 'center',
    fontSize: 11, fontWeight: '600', color: colors.textMuted,
    paddingVertical: 4,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
  },
  dayCellSelected: { backgroundColor: colors.primary },
  dayCellToday: { backgroundColor: colors.primaryLight },
  dayNum: { fontSize: 13, fontWeight: '500', color: colors.text },
  dayNumFaded: { color: colors.border },
  dayNumWhite: { color: 'white', fontWeight: '700' },
  dot: {
    width: 4, height: 4, borderRadius: 2,
    backgroundColor: colors.orange, marginTop: 2,
  },
  dotWhite: { backgroundColor: 'white' },
  event: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  eventDot: { width: 10, height: 10, borderRadius: 5, marginTop: 3 },
  eventInfo: { flex: 1 },
  eventName: { fontSize: 14, fontWeight: '500', color: colors.text },
  eventMeta: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  empty: { color: colors.textMuted, fontSize: 14, textAlign: 'center', paddingVertical: 16 },
});
