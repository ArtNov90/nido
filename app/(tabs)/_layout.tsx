import { Tabs } from 'expo-router';

const PRIMARY = '#5B7F6A';
const MUTED = '#9B8468';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: PRIMARY,
        tabBarInactiveTintColor: MUTED,
        tabBarStyle: {
          borderTopColor: '#DDD0B3',
          backgroundColor: '#FFFDF6',
          paddingBottom: 20,
          paddingTop: 8,
          height: 72,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '700',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Base', tabBarIcon: ({ color }) => <TabIcon emoji="🏠" color={color} /> }}
      />
      <Tabs.Screen
        name="tasks"
        options={{ title: 'Quêtes', tabBarIcon: ({ color }) => <TabIcon emoji="⚔️" color={color} /> }}
      />
      <Tabs.Screen
        name="calendar"
        options={{ title: 'Planning', tabBarIcon: ({ color }) => <TabIcon emoji="📅" color={color} /> }}
      />
      <Tabs.Screen
        name="stats"
        options={{ title: 'Scores', tabBarIcon: ({ color }) => <TabIcon emoji="🏆" color={color} /> }}
      />
    </Tabs>
  );
}

function TabIcon({ emoji, color }: { emoji: string; color: string }) {
  const { Text } = require('react-native');
  return <Text style={{ fontSize: 22, opacity: color === MUTED ? 0.4 : 1 }}>{emoji}</Text>;
}
