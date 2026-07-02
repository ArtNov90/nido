import 'react-native-get-random-values';
import { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { supabase } from '../lib/supabase';
import { useHousehold } from '../store/useHousehold';
import { colors } from '../lib/colors';
import { Session } from '@supabase/supabase-js';

export default function RootLayout() {
  const [session, setSession] = useState<Session | null>(null);
  const [sessionLoading, setSessionLoading] = useState(true);

  const router = useRouter();
  const segments = useSegments();

  const fetchHousehold = useHousehold((s) => s.fetchHousehold);
  const household = useHousehold((s) => s.household);
  const initialized = useHousehold((s) => s.initialized);
  const reset = useHousehold((s) => s.reset);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setSessionLoading(false);
      if (session?.user) fetchHousehold(session.user.id);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session?.user) fetchHousehold(session.user.id);
      else reset();
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  // Redirection selon l'état auth + foyer
  useEffect(() => {
    if (sessionLoading) return;
    if (session && !initialized) return; // fetchHousehold pas encore terminé

    if (!session) {
      router.replace('/auth');
    } else if (!household) {
      router.replace('/onboarding');
    } else {
      router.replace('/(tabs)');
    }
  }, [session, sessionLoading, household, initialized]);

  const isLoading = sessionLoading || (!!session && !initialized);

  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="auth" />
        <Stack.Screen name="onboarding" />
      </Stack>
      {isLoading && (
        <View style={{
          position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: colors.bg, justifyContent: 'center', alignItems: 'center',
        }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      )}
    </>
  );
}
