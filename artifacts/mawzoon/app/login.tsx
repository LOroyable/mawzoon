import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MawzoonLogo } from '@/components/MawzoonLogo';
import { useApp } from '@/context/AppContext';

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { completeOnboarding } = useApp();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = () => {
    setLoading(true);
    // Demo: skip real auth, just complete setup
    setTimeout(() => {
      completeOnboarding('مستخدم موزون', 8000);
      router.replace('/(tabs)');
    }, 900);
  };

  return (
    <LinearGradient
      colors={['#faf7f2', '#f5eedf', '#f0e8d4']}
      locations={[0, 0.5, 1]}
      style={styles.gradient}
    >
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View
          style={[
            styles.container,
            { paddingTop: insets.top + 28, paddingBottom: insets.bottom + 24 },
          ]}
        >
          {/* Logo */}
          <View style={styles.logoWrap}>
            <MawzoonLogo size="md" />
          </View>

          {/* Headline */}
          <View style={styles.headline}>
            <Text style={styles.headlineAr}>اهلًا</Text>
            <Text style={styles.headlineEn}>Welcome</Text>
            <Text style={styles.subtitle}>نجاحك المالي بنتظرك مع موزون</Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            {/* Identifier */}
            <View style={styles.inputWrap}>
              <TextInput
                style={styles.input}
                placeholder="أدخل الايميل او رقم الهاتف"
                placeholderTextColor="#b0a89a"
                value={identifier}
                onChangeText={setIdentifier}
                keyboardType="email-address"
                textAlign="right"
                autoCapitalize="none"
              />
              <View style={styles.inputLine} />
            </View>

            {/* Password */}
            <View style={styles.inputWrap}>
              <TextInput
                style={styles.input}
                placeholder="🔒 كلمة المرور"
                placeholderTextColor="#b0a89a"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                textAlign="right"
              />
              <View style={styles.inputLine} />
            </View>

            {/* Remember + Forgot */}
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

            {/* CTA */}
            <TouchableOpacity
              style={[styles.loginBtn, loading && styles.loginBtnDisabled]}
              onPress={handleLogin}
              activeOpacity={0.85}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={styles.loginBtnText}>ادخل</Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              ماعندك حساب؟{' '}
              <Text style={styles.footerLink}>سجل الآن</Text>
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  flex: { flex: 1 },
  container: {
    flex: 1,
    paddingHorizontal: 28,
    justifyContent: 'space-between',
  },

  logoWrap: { alignItems: 'flex-start' },

  headline: { marginTop: 8 },
  headlineAr: {
    fontSize: 52,
    fontFamily: 'Inter_700Bold',
    color: '#212145',
    textAlign: 'right',
    lineHeight: 60,
  },
  headlineEn: {
    fontSize: 44,
    fontFamily: 'Inter_700Bold',
    color: '#212145',
    textAlign: 'right',
    lineHeight: 52,
  },
  subtitle: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: '#9a9aaa',
    textAlign: 'right',
    marginTop: 8,
  },

  form: { gap: 20, marginTop: 8 },

  inputWrap: { gap: 0 },
  input: {
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    color: '#212145',
    paddingVertical: 10,
    paddingHorizontal: 0,
  },
  inputLine: {
    height: 1,
    backgroundColor: '#c8c0b4',
  },

  rememberRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: -4,
  },
  rememberLeft: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
  },
  checkbox: {
    width: 16,
    height: 16,
    borderWidth: 1.5,
    borderColor: '#9a9aaa',
    borderRadius: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#d8673d',
    borderColor: '#d8673d',
  },
  checkmark: { color: '#fff', fontSize: 10, fontFamily: 'Inter_700Bold' },
  rememberText: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: '#212145',
  },
  forgotText: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: '#9a9aaa',
  },

  loginBtn: {
    backgroundColor: '#d8673d',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 4,
  },
  loginBtnDisabled: { opacity: 0.6 },
  loginBtnText: {
    fontSize: 17,
    fontFamily: 'Inter_700Bold',
    color: '#ffffff',
  },

  footer: { alignItems: 'center' },
  footerText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: '#5a5a6a',
  },
  footerLink: {
    fontFamily: 'Inter_700Bold',
    color: '#212145',
  },
});
