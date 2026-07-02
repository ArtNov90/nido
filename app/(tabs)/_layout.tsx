import { Slot, useRouter, usePathname } from 'expo-router';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const PRIMARY = '#2d7a3e';
const MUTED = '#6a4020';
const BG = '#e0d8b8';
const CARD = '#ece4c4';
const BORDER = '#281800';

const TABS = [
  { path: '/',         label: 'Base',     emoji: '🏠' },
  { path: '/tasks',    label: 'Quêtes',   emoji: '⚔️' },
  { path: '/calendar', label: 'Planning', emoji: '📅' },
  { path: '/stats',    label: 'Scores',   emoji: '🏆' },
];

export default function TabsLayout() {
  const router = useRouter();
  const pathname = usePathname();

  const isActive = (path: string) => {
    if (path === '/') return pathname === '/' || pathname === '/index';
    return pathname.startsWith(path);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.tabBar}>
        {TABS.map((tab) => {
          const active = isActive(tab.path);
          return (
            <TouchableOpacity
              key={tab.path}
              style={styles.tab}
              onPress={() => router.push(tab.path as any)}
            >
              <Text style={styles.emoji}>{tab.emoji}</Text>
              <Text style={[styles.label, active && styles.labelActive]}>
                {tab.label}
              </Text>
              {active && <View style={styles.indicator} />}
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.content}>
        <Slot />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: CARD },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: CARD,
    borderBottomWidth: 3,
    borderBottomColor: BORDER,
    paddingHorizontal: 0,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    position: 'relative',
  },
  emoji: { fontSize: 20 },
  label: {
    fontSize: 10,
    fontWeight: '700',
    color: MUTED,
    marginTop: 2,
  },
  labelActive: { color: PRIMARY },
  indicator: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
    borderRadius: 0,
    backgroundColor: PRIMARY,
  },
  content: { flex: 1, backgroundColor: BG },
});
