import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const NAV = '#212145';
const PRIMARY = '#d8673d';
const BG = '#f7f5f0';

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [identifier, setIdentifier] = useState('');
  const [password,   setPassword]   = useState('');
  const [remember,   setRemember]   = useState(false);
  const [loading,    setLoading]    = useState(false);

  const handleLogin = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      router.replace('/ai-setup');
    }, 600);
  };

  return (
    <View style={styles.root}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={[styles.container, { paddingTop: insets.top + 28, paddingBottom: insets.bottom + 32 }]}>

          {/* ── Logo ────────────────────────────────────────────────── */}
          <Image
            source={require('../assets/images/logo_trimmed.png')}
            style={styles.logo}
            resizeMode="contain"
          />

          {/* ── Headline ─────────────────────────────────────────────── */}
          <View style={styles.headline}>
            <Text style={styles.headlineAr}>اهلًا</Text>
            <Text style={styles.headlineEn}>Welcome</Text>
            <Text style={styles.subtitle}>نجاحك المالي بنتظرك مع موزون</Text>
          </View>

          {/* ── Form ─────────────────────────────────────────────────── */}
          <View style={styles.form}>
            <View style={styles.inputWrap}>
              <TextInput
                style={styles.input}
                placeholder="أدخل الايميل أو رقم الهاتف"
                placeholderTextColor="#b0a89a"
                value={identifier}
                onChangeText={setIdentifier}
                keyboardType="email-address"
                textAlign="right"
                autoCapitalize="none"
              />
              <View style={styles.inputLine} />
            </View>

            <View style={styles.inputWrap}>
              <TextInput
                style={styles.input}
                placeholder="كلمة المرور"
                placeholderTextColor="#b0a89a"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                textAlign="right"
              />
              <View style={styles.inputLine} />
            </View>

            <View style={styles.rememberRow}>
              <TouchableOpacity
                style={styles.rememberLeft}
                onPress={() => setRemember(r => !r)}
                activeOpacity={0.7}
              >
                <View style={[styles.checkbox, remember && styles.checkboxChecked]}>
                  {remember && <Text style={styles.checkmark}>✓</Text>}
                </View>
                <Text style={styles.rememberText}>تذكرني</Text>
              </TouchableOpacity>
              <TouchableOpacity activeOpacity={0.7}>
                <Text style={styles.forgotText}>نسيت كلمة المرور؟</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[styles.loginBtn, loading && styles.loginBtnDisabled]}
              onPress={handleLogin}
              activeOpacity={0.85}
              disabled={loading}
            >
              {loading
                ? <ActivityIndicator color="#fff" size="small" />
                : <Text style={styles.loginBtnText}>دخول</Text>
              }
            </TouchableOpacity>
          </View>

          {/* ── Footer ───────────────────────────────────────────────── */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              ماعندك حساب؟{'  '}
              <Text style={styles.footerLink}>سجل الآن</Text>
            </Text>
          </View>

        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root:      { flex: 1, backgroundColor: BG },
  flex:      { flex: 1 },
  container: { flex: 1, paddingHorizontal: 28, justifyContent: 'space-between' },

  logo: { width: 160, height: 52 },

  headline:    { gap: 2 },
  headlineAr:  { fontSize: 52, fontFamily: 'Inter_700Bold', color: NAV, textAlign: 'right', lineHeight: 60 },
  headlineEn:  { fontSize: 44, fontFamily: 'Inter_700Bold', color: NAV, textAlign: 'right', lineHeight: 52 },
  subtitle:    { fontSize: 13, fontFamily: 'Inter_400Regular', color: '#9a9aaa', textAlign: 'right', marginTop: 8 },

  form: { gap: 20 },

  inputWrap: { gap: 0 },
  input: {
    fontSize: 15, fontFamily: 'Inter_400Regular',
    color: NAV, paddingVertical: 12, paddingHorizontal: 0,
  },
  inputLine: { height: 1, backgroundColor: '#ddd6cc' },

  rememberRow:  { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center' },
  rememberLeft: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8 },
  checkbox: {
    width: 18, height: 18, borderWidth: 1.5,
    borderColor: '#c0b8b0', borderRadius: 4,
    alignItems: 'center', justifyContent: 'center',
  },
  checkboxChecked: { backgroundColor: PRIMARY, borderColor: PRIMARY },
  checkmark:   { color: '#fff', fontSize: 11, fontFamily: 'Inter_700Bold' },
  rememberText: { fontSize: 13, fontFamily: 'Inter_400Regular', color: NAV },
  forgotText:   { fontSize: 13, fontFamily: 'Inter_400Regular', color: '#9a9aaa' },

  loginBtn: {
    backgroundColor: NAV, borderRadius: 14,
    paddingVertical: 16, alignItems: 'center', marginTop: 4,
  },
  loginBtnDisabled: { opacity: 0.6 },
  loginBtnText: { fontSize: 17, fontFamily: 'Inter_700Bold', color: '#ffffff' },

  footer:     { alignItems: 'center' },
  footerText: { fontSize: 14, fontFamily: 'Inter_400Regular', color: '#7a7a8a' },
  footerLink: { fontFamily: 'Inter_700Bold', color: PRIMARY },
});
