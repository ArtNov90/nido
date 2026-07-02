import { useState, useEffect } from 'react';
import {
  Modal, View, Text, TouchableOpacity,
  ScrollView, StyleSheet, ActivityIndicator,
} from 'react-native';
import { colors, CATEGORY_EMOJI } from '../lib/colors';
import { TaskTemplate } from '../lib/types';
import { useHousehold, WeeklyPlanEntry } from '../store/useHousehold';
import { TemplateManagerModal } from './TemplateManagerModal';

const DAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

interface PlanItem {
  template: TaskTemplate;
  included: boolean;
  assigned_to: string;
  dayOfWeek: number;
}

interface Props {
  visible: boolean;
  onClose: () => void;
}

export function WeeklyPlanModal({ visible, onClose }: Props) {
  const household = useHousehold((s) => s.household);
  const templates = useHousehold((s) => s.templates);
  const fetchTemplates = useHousehold((s) => s.fetchTemplates);
  const generateWeeklyTasks = useHousehold((s) => s.generateWeeklyTasks);

  const [items, setItems] = useState<PlanItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [managerOpen, setManagerOpen] = useState(false);

  useEffect(() => {
    if (visible) fetchTemplates();
  }, [visible]);

  useEffect(() => {
    const defaultMember = household?.members[0]?.id ?? '';
    setItems(
      templates.map((t, i) => ({
        template: t,
        included: true,
        assigned_to: defaultMember,
        dayOfWeek: i % 7,
      }))
    );
  }, [templates]);

  const update = (id: string, patch: Partial<PlanItem>) => {
    setItems((prev) => prev.map((it) => (it.template.id === id ? { ...it, ...patch } : it)));
  };

  const handleGenerate = async () => {
    const entries: WeeklyPlanEntry[] = items
      .filter((it) => it.included && it.assigned_to)
      .map(({ template, assigned_to, dayOfWeek }) => ({ template, assigned_to, dayOfWeek }));
    if (entries.length === 0) return;
    setLoading(true);
    await generateWeeklyTasks(entries);
    setLoading(false);
    onClose();
  };

  const selectedCount = items.filter((it) => it.included).length;

  return (
    <>
      <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
        <View style={styles.overlay}>
          <TouchableOpacity style={styles.backdrop} onPress={onClose} />
          <View style={styles.sheet}>
            <View style={styles.handle} />

            <View style={styles.headerRow}>
              <Text style={styles.title}>📅 Planifier la semaine</Text>
              <TouchableOpacity onPress={() => setManagerOpen(true)}>
                <Text style={styles.manageLink}>Gérer les templates</Text>
              </TouchableOpacity>
            </View>

            {templates.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>Aucun template pour l'instant.</Text>
                <TouchableOpacity onPress={() => setManagerOpen(true)} style={styles.createBtn}>
                  <Text style={styles.createBtnText}>Créer mes premiers templates</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <>
                <View style={styles.colHeader}>
                  <Text style={[styles.colLabel, { flex: 1 }]}>Tâche</Text>
                  <Text style={[styles.colLabel, { width: 80 }]}>Qui</Text>
                  <Text style={[styles.colLabel, { width: 100 }]}>Jour</Text>
                </View>

                <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
                  {items.map((item) => (
                    <View
                      key={item.template.id}
                      style={[styles.row, !item.included && styles.rowDimmed]}
                    >
                      {/* Checkbox + titre */}
                      <TouchableOpacity
                        style={styles.checkRow}
                        onPress={() => update(item.template.id, { included: !item.included })}
                      >
                        <View style={[styles.check, item.included && styles.checkOn]}>
                          {item.included && <Text style={styles.checkMark}>✓</Text>}
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.rowTitle} numberOfLines={1}>
                            {CATEGORY_EMOJI[item.template.category]} {item.template.title}
                          </Text>
                          {item.template.is_invisible && (
                            <Text style={styles.invisibleBadge}>🧠 invisible</Text>
                          )}
                        </View>
                      </TouchableOpacity>

                      {/* P1 / P2 */}
                      <View style={styles.playerChips}>
                        {household?.members.map((m, i) => (
                          <TouchableOpacity
                            key={m.id}
                            style={[
                              styles.pChip,
                              item.assigned_to === m.id && styles.pChipSel,
                            ]}
                            onPress={() => update(item.template.id, { assigned_to: m.id })}
                            disabled={!item.included}
                          >
                            <Text style={[
                              styles.pChipText,
                              item.assigned_to === m.id && styles.pChipTextSel,
                            ]}>
                              P{i + 1}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>

                      {/* Jour de la semaine */}
                      <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        style={styles.dayScroll}
                        contentContainerStyle={styles.dayChips}
                      >
                        {DAYS.map((day, idx) => (
                          <TouchableOpacity
                            key={day}
                            style={[
                              styles.dayChip,
                              item.dayOfWeek === idx && styles.dayChipSel,
                            ]}
                            onPress={() => update(item.template.id, { dayOfWeek: idx })}
                            disabled={!item.included}
                          >
                            <Text style={[
                              styles.dayChipText,
                              item.dayOfWeek === idx && styles.dayChipTextSel,
                            ]}>
                              {day}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </ScrollView>
                    </View>
                  ))}
                  <View style={{ height: 16 }} />
                </ScrollView>

                <TouchableOpacity
                  style={[styles.btn, selectedCount === 0 && styles.btnDisabled]}
                  onPress={handleGenerate}
                  disabled={loading || selectedCount === 0}
                >
                  {loading ? (
                    <ActivityIndicator color="white" />
                  ) : (
                    <Text style={styles.btnText}>
                      Générer {selectedCount} quête{selectedCount > 1 ? 's' : ''} cette semaine
                    </Text>
                  )}
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>

      <TemplateManagerModal
        visible={managerOpen}
        onClose={() => setManagerOpen(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 0, borderTopRightRadius: 0,
    borderTopWidth: 3, borderLeftWidth: 3, borderRightWidth: 3,
    borderColor: colors.border,
    padding: 20, paddingBottom: 40, maxHeight: '92%',
  },
  handle: {
    width: 40, height: 4, borderRadius: 0,
    backgroundColor: colors.border, alignSelf: 'center', marginBottom: 16,
  },
  headerRow: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: 16,
  },
  title: { fontSize: 18, fontWeight: '800', color: colors.text },
  manageLink: { fontSize: 13, color: colors.primary, fontWeight: '600' },
  emptyState: { alignItems: 'center', paddingVertical: 40 },
  emptyText: { fontSize: 14, color: colors.textMuted, marginBottom: 16 },
  createBtn: {
    backgroundColor: colors.primaryLight, borderRadius: 0,
    borderWidth: 2, borderColor: colors.border,
    paddingHorizontal: 20, paddingVertical: 10,
  },
  createBtnText: { color: colors.primary, fontWeight: '700', fontSize: 14 },
  colHeader: {
    flexDirection: 'row', alignItems: 'center',
    paddingBottom: 6, borderBottomWidth: 1, borderBottomColor: colors.border,
    marginBottom: 4,
  },
  colLabel: {
    fontSize: 10, fontWeight: '700', color: colors.textMuted,
    textTransform: 'uppercase', letterSpacing: 0.5,
  },
  scroll: { maxHeight: 420 },
  row: {
    borderBottomWidth: 1, borderBottomColor: colors.border,
    paddingVertical: 10, gap: 8,
  },
  rowDimmed: { opacity: 0.4 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  check: {
    width: 20, height: 20, borderRadius: 0,
    borderWidth: 2, borderColor: colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  checkOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  checkMark: { color: 'white', fontSize: 12, fontWeight: '900' },
  rowTitle: { fontSize: 14, fontWeight: '600', color: colors.text },
  invisibleBadge: { fontSize: 10, color: colors.textMuted, marginTop: 2 },
  playerChips: { flexDirection: 'row', gap: 6, paddingLeft: 30 },
  pChip: {
    paddingHorizontal: 12, paddingVertical: 4,
    borderRadius: 0, borderWidth: 2, borderColor: colors.border,
  },
  pChipSel: { backgroundColor: colors.primaryLight, borderColor: colors.primary },
  pChipText: { fontSize: 12, color: colors.text, fontWeight: '600' },
  pChipTextSel: { color: colors.primary, fontWeight: '700' },
  dayScroll: { paddingLeft: 30 },
  dayChips: { flexDirection: 'row', gap: 4 },
  dayChip: {
    paddingHorizontal: 8, paddingVertical: 3,
    borderRadius: 0, borderWidth: 2, borderColor: colors.border,
  },
  dayChipSel: { backgroundColor: colors.accentLight, borderColor: colors.accent },
  dayChipText: { fontSize: 11, color: colors.textMuted, fontWeight: '600' },
  dayChipTextSel: { color: colors.secondary, fontWeight: '700' },
  btn: {
    backgroundColor: colors.primary, borderRadius: 0,
    borderWidth: 3, borderColor: colors.border,
    shadowColor: '#ec13a4', shadowOpacity: 1, shadowRadius: 0,
    shadowOffset: { width: 3, height: 3 }, elevation: 4,
    padding: 14, alignItems: 'center', marginTop: 16,
  },
  btnDisabled: { opacity: 0.4 },
  btnText: { color: 'white', fontSize: 15, fontWeight: '700' },
});
