import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  SafeAreaView, ScrollView, ActivityIndicator,
} from 'react-native';
import { colors } from '../lib/colors';
import { supabase } from '../lib/supabase';
import { useHousehold } from '../store/useHousehold';
import NidoLogo from '../components/NidoLogo';

const EMOJIS = ['😊', '😎', '🦁', '🐼', '🌟', '🚀', '🌈', '🦋', '🌻', '🐉', '🎸', '🎯'];

type Step = 'choice' | 'create' | 'join';

export default function OnboardingScreen() {
  const [step, setStep] = useState<Step>('choice');
  const [householdName, setHouseholdName] = useState('');
  const [memberName, setMemberName] = useState('');
  const [emoji, setEmoji] = useState('😊');
  const [inviteCode, setInviteCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setHousehold = useHousehold((s) => s.setHousehold);

  const handleCreate = async () => {
    if (!householdName.trim() || !memberName.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const user = session?.user;
      if (!user) throw new Error('Non authentifié');

      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      const arr = new Uint8Array(6);
      crypto.getRandomValues(arr);
      const code = Array.from(arr).map((b) => chars[b % chars.length]).join('');

      const { data: household, error: hErr } = await supabase
        .from('households')
        .insert({ name: householdName.trim(), invite_code: code })
        .select()
        .single();

      if (hErr) throw new Error(`Foyer: ${hErr.message}`);

      const { data: member, error: mErr } = await supabase
        .from('members')
        .insert({ household_id: household.id, name: memberName.trim(), emoji, user_id: user.id })
        .select()
        .single();

      if (mErr) throw new Error(`Membre: ${mErr.message}`);

      setHousehold({
        id: household.id,
        name: household.name,
        invite_code: code,
        members: [{ ...member, xp: 0 }],
      });
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    if (!inviteCode.trim() || !memberName.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const user = session?.user;
      if (!user) throw new Error('Non authentifié');

      const { data: household, error: hErr } = await supabase
        .from('households')
        .select('*, members(*)')
        .eq('invite_code', inviteCode.trim().toUpperCase())
        .single();

      if (hErr || !household) throw new Error('Code incorrect ou introuvable');

      const { data: existing } = await supabase
        .from('members')
        .select('id')
        .eq('user_id', user.id)
        .eq('household_id', household.id)
        .maybeSingle();

      if (existing) throw new Error('Tu es déjà membre de cette équipe');

      const { data: member, error: mErr } = await supabase
        .from('members')
        .insert({ household_id: household.id, name: memberName.trim(), emoji, user_id: user.id })
        .select()
        .single();

      if (mErr) throw new Error(`Membre: ${mErr.message}`);

      // Hydrater le store avec le foyer + tous ses membres
      setHousehold({
        id: household.id,
        name: household.name,
        members: [...(household.members ?? []), { ...member, xp: 0 }].map((m: any) => ({ ...m, xp: m.xp ?? 0 })),
      });
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  if (step === 'choice') {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.inner}>
          <NidoLogo size={220} />
          <Text style={styles.sub}>Crée une nouvelle équipe ou rejoins celle de ton partenaire</Text>

          <TouchableOpacity style={styles.optionCard} onPress={() => setStep('create')}>
            <Text style={styles.optionIcon}>✨</Text>
            <View style={styles.optionText}>
              <Text style={styles.optionTitle}>Créer une équipe</Text>
              <Text style={styles.optionSub}>Je commence et j'invite mon partenaire</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.optionCard} onPress={() => setStep('join')}>
            <Text style={styles.optionIcon}>🔗</Text>
            <View style={styles.optionText}>
              <Text style={styles.optionTitle}>Rejoindre une équipe</Text>
              <Text style={styles.optionSub}>J'ai un code d'invitation</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.inner} keyboardShouldPersistTaps="handled">
        <TouchableOpacity onPress={() => setStep('choice')} style={styles.back}>
          <Text style={styles.backText}>‹ Retour</Text>
        </TouchableOpacity>

        <Text style={styles.logo}>{step === 'create' ? '✨' : '🔗'}</Text>
        <Text style={styles.title}>
          {step === 'create' ? 'Créer une équipe' : 'Rejoindre une équipe'}
        </Text>

        <View style={styles.card}>
          {step === 'create' ? (
            <>
              <Text style={styles.label}>Nom de l'équipe</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex : Famille Martin"
                placeholderTextColor={colors.textMuted}
                value={householdName}
                onChangeText={setHouseholdName}
              />
            </>
          ) : (
            <>
              <Text style={styles.label}>Code d'invitation</Text>
              <TextInput
                style={[styles.input, styles.codeInput]}
                placeholder="ABC123"
                placeholderTextColor={colors.textMuted}
                value={inviteCode}
                onChangeText={setInviteCode}
                autoCapitalize="characters"
                autoCorrect={false}
                maxLength={6}
              />
            </>
          )}

          <Text style={styles.label}>Ton prénom</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex : Marie"
            placeholderTextColor={colors.textMuted}
            value={memberName}
            onChangeText={setMemberName}
          />

          <Text style={styles.label}>Ton emoji</Text>
          <View style={styles.emojiGrid}>
            {EMOJIS.map((e) => (
              <TouchableOpacity
                key={e}
                style={[styles.emojiBtn, emoji === e && styles.emojiBtnSel]}
                onPress={() => setEmoji(e)}
              >
                <Text style={styles.emojiText}>{e}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <TouchableOpacity
            style={[styles.btn, loading && styles.btnDisabled]}
            onPress={step === 'create' ? handleCreate : handleJoin}
            disabled={loading}
          >
            {loading
              ? <ActivityIndicator color="white" />
              : <Text style={styles.btnText}>
                  {step === 'create' ? "Créer l'équipe" : 'Rejoindre'}
                </Text>
            }
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  inner: {
    flexGrow: 1, justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: 24, paddingVertical: 40,
  },
  back: { marginBottom: 16 },
  backText: { color: colors.primary, fontSize: 16, fontWeight: '600' },
  logo: { fontSize: 48, textAlign: 'center', marginBottom: 12 },
  title: { fontSize: 26, fontWeight: '800', color: colors.text, textAlign: 'center', marginBottom: 8 },
  sub: {
    fontSize: 14, color: colors.textMuted, textAlign: 'center',
    marginBottom: 32, lineHeight: 20, width: '100%',
  },
  optionCard: {
    backgroundColor: colors.card, borderRadius: 0, padding: 18,
    flexDirection: 'row', alignItems: 'center', marginBottom: 12,
    borderWidth: 3, borderColor: colors.border,
    shadowColor: '#ec13a4', shadowOpacity: 1, shadowRadius: 0,
    shadowOffset: { width: 3, height: 3 }, elevation: 4,
    width: '100%',
  },
  optionIcon: { fontSize: 28, marginRight: 14 },
  optionText: { flex: 1 },
  optionTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  optionSub: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  chevron: { fontSize: 24, color: colors.textMuted },
  card: {
    backgroundColor: colors.card, borderRadius: 0, padding: 20,
    borderWidth: 3, borderColor: colors.border,
    shadowColor: '#ec13a4', shadowOpacity: 1, shadowRadius: 0,
    shadowOffset: { width: 3, height: 3 }, elevation: 4,
    width: '100%',
  },
  label: {
    fontSize: 12, fontWeight: '600', color: colors.textMuted,
    textTransform: 'uppercase', letterSpacing: 0.5,
    marginBottom: 8, marginTop: 16,
  },
  input: {
    backgroundColor: colors.bg, borderWidth: 2,
    borderColor: colors.border, borderRadius: 0,
    padding: 14, fontSize: 14, color: colors.text,
  },
  codeInput: {
    fontSize: 22, fontWeight: '700', letterSpacing: 6,
    textAlign: 'center',
  },
  emojiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  emojiBtn: {
    width: 44, height: 44, borderRadius: 0,
    backgroundColor: colors.bg, borderWidth: 2, borderColor: colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  emojiBtnSel: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  emojiText: { fontSize: 22 },
  btn: {
    backgroundColor: colors.primary, borderRadius: 0,
    borderWidth: 3, borderColor: colors.border,
    shadowColor: '#ec13a4', shadowOpacity: 1, shadowRadius: 0,
    shadowOffset: { width: 3, height: 3 }, elevation: 4,
    padding: 15, alignItems: 'center', marginTop: 20,
  },
  btnDisabled: { opacity: 0.4 },
  btnText: { color: 'white', fontSize: 16, fontWeight: '700' },
  error: { color: '#F43F5E', fontSize: 13, textAlign: 'center', marginTop: 12 },
});
