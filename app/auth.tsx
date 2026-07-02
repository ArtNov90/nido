import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  SafeAreaView, KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { colors } from '../lib/colors';
import { supabase } from '../lib/supabase';
import NidoLogo from '../components/NidoLogo';

type Mode = 'login' | 'signup';

export default function AuthScreen() {
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const friendlyError = (msg: string) => {
    if (msg.includes('Invalid login credentials')) return 'Email ou mot de passe incorrect';
    if (msg.includes('not confirmed')) return 'Confirme ton email avant de te connecter';
    if (msg.includes('already registered')) return 'Cet email est déjà utilisé, connecte-toi';
    if (msg.includes('Password should be')) return 'Mot de passe trop court (6 caractères min.)';
    return msg;
  };

  const handleSubmit = async () => {
    if (!email || !password) return;
    setLoading(true);
    setError(null);

    const { error } = mode === 'login'
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password });

    if (error) {
      setError(friendlyError(error.message));
    } else if (mode === 'signup') {
      setSuccess(true);
    }
    setLoading(false);
  };

  const switchMode = (m: Mode) => {
    setMode(m);
    setError(null);
    setSuccess(false);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.inner}>
          <NidoLogo size={220} />
          <Text style={styles.sub}>Gère les quêtes de ton équipe{'\n'}et monte en niveau ensemble</Text>

          <View style={styles.card}>
            <View style={styles.toggle}>
              {(['login', 'signup'] as const).map((m) => (
                <TouchableOpacity
                  key={m}
                  style={[styles.toggleBtn, mode === m && styles.toggleBtnActive]}
                  onPress={() => switchMode(m)}
                >
                  <Text style={[styles.toggleText, mode === m && styles.toggleTextActive]}>
                    {m === 'login' ? 'Se connecter' : "S'inscrire"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {success ? (
              <View style={styles.successBox}>
                <Text style={styles.successText}>
                  ✉️ Vérifie ta boîte mail pour confirmer ton compte, puis connecte-toi.
                </Text>
                <TouchableOpacity onPress={() => switchMode('login')}>
                  <Text style={styles.successLink}>Se connecter →</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <>
                <TextInput
                  style={styles.input}
                  placeholder="Email"
                  placeholderTextColor={colors.textMuted}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <TextInput
                  style={[styles.input, { marginTop: 10 }]}
                  placeholder="Mot de passe"
                  placeholderTextColor={colors.textMuted}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                />

                {error ? <Text style={styles.error}>{error}</Text> : null}

                <TouchableOpacity
                  style={[styles.btn, (!email || !password || loading) && styles.btnDisabled]}
                  onPress={handleSubmit}
                  disabled={loading || !email || !password}
                >
                  {loading
                    ? <ActivityIndicator color="white" />
                    : <Text style={styles.btnText}>
                        {mode === 'login' ? 'Se connecter' : 'Créer un compte'}
                      </Text>
                  }
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  inner: {
    flex: 1, justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: 24, paddingBottom: 40,
  },
  title: { fontSize: 28, fontWeight: '800', color: colors.text, textAlign: 'center', marginTop: 12 },
  sub: {
    fontSize: 14, color: colors.textMuted, textAlign: 'center',
    marginTop: 6, marginBottom: 32, lineHeight: 20, width: '100%',
  },
  card: {
    backgroundColor: colors.card, borderRadius: 0, padding: 20,
    borderWidth: 3, borderColor: colors.border,
    shadowColor: '#ec13a4', shadowOpacity: 1, shadowRadius: 0,
    shadowOffset: { width: 3, height: 3 }, elevation: 4,
    width: '100%',
  },
  toggle: {
    flexDirection: 'row', backgroundColor: colors.bg,
    borderRadius: 0,
    borderWidth: 2, borderColor: colors.border,
    padding: 4, marginBottom: 20,
  },
  toggleBtn: {
    flex: 1, paddingVertical: 8, borderRadius: 0, alignItems: 'center',
  },
  toggleBtnActive: {
    backgroundColor: colors.card,
    borderWidth: 2, borderColor: colors.border,
  },
  toggleText: { fontSize: 14, color: colors.textMuted, fontWeight: '500' },
  toggleTextActive: { color: colors.text, fontWeight: '700' },
  input: {
    backgroundColor: colors.bg, borderWidth: 2,
    borderColor: colors.border, borderRadius: 0,
    padding: 14, fontSize: 14, color: colors.text,
  },
  error: { color: colors.red, fontSize: 13, marginTop: 10, textAlign: 'center' },
  btn: {
    backgroundColor: colors.primary, borderRadius: 0,
    borderWidth: 3, borderColor: colors.border,
    shadowColor: '#ec13a4', shadowOpacity: 1, shadowRadius: 0,
    shadowOffset: { width: 3, height: 3 }, elevation: 4,
    padding: 15, alignItems: 'center', marginTop: 20,
  },
  btnDisabled: { opacity: 0.4 },
  btnText: { color: 'white', fontSize: 16, fontWeight: '700' },
  successBox: {
    backgroundColor: '#E8F8F0', borderRadius: 0,
    borderWidth: 2, borderColor: colors.border,
    padding: 16, alignItems: 'center',
  },
  successText: { color: colors.green, fontSize: 14, textAlign: 'center', lineHeight: 20 },
  successLink: { color: colors.primary, fontWeight: '700', marginTop: 12, fontSize: 14 },
});
