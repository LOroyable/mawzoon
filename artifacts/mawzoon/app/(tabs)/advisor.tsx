import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/context/AppContext';
import { API_BASE_URL, streamSSE } from '@/constants/api';
import { GLASS_NAV_HEIGHT } from './_layout';

// ── Palette ────────────────────────────────────────────────────────────────
const P = {
  navy:         '#212145',
  orange:       '#d8673d',
  cream:        '#f7f5f0',
  lavenderDark: '#504E76',
  lavenderLight:'#C4C3E3',
  beige:        '#FDF8E2',
  white:        '#ffffff',
  muted:        '#8a8a9a',
};

// ── Types ──────────────────────────────────────────────────────────────────
interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  streaming?: boolean;
}

const SUGGESTIONS = [
  'كيف أوفّر أكثر هذا الشهر؟',
  'حلّل التزاماتي الحالية',
  'خطة ادخار سريعة',
  'أين أبدأ في الاستثمار؟',
];

const WELCOME: Message = {
  id: 'welcome',
  role: 'assistant',
  content: 'أهلاً، أنا موزون مستشارك المالي الذكي. اسألني عن ميزانيتك أو التزاماتك أو أهدافك المالية وسأساعدك بخطوات عملية.',
};

// ── Component ──────────────────────────────────────────────────────────────
export default function AdvisorScreen() {
  const insets  = useSafeAreaInsets();
  const { userProfile, commitments } = useApp();
  const [messages, setMessages] = useState<Message[]>([WELCOME]);
  const [input,    setInput]    = useState('');
  const [busy,     setBusy]     = useState(false);
  const listRef    = useRef<FlatList>(null);
  const msgIdRef   = useRef(0);
  const abortRef   = useRef<AbortController | null>(null);
  const mountedRef = useRef(true);

  // Cancel any in-flight request when the screen unmounts
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
    };
  }, []);

  const nextId = () => String(++msgIdRef.current);

  const send = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    setInput('');
    setBusy(true);

    // Cancel any previous in-flight request
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;

    const userMsg: Message = { id: nextId(), role: 'user', content: trimmed };
    const assistantId = nextId();
    const assistantMsg: Message = { id: assistantId, role: 'assistant', content: '', streaming: true };

    setMessages(prev => [...prev, userMsg, assistantMsg]);
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 80);

    // Build history for the API (exclude welcome + streaming placeholder)
    const history = [...messages, userMsg]
      .filter(m => m.id !== 'welcome')
      .map(m => ({ role: m.role, content: m.content }));

    try {
      await streamSSE(
        `${API_BASE_URL}/ai/chat`,
        { messages: history, profile: userProfile, commitments },
        (chunk) => {
          if (!mountedRef.current) return;
          setMessages(prev =>
            prev.map(m =>
              m.id === assistantId
                ? { ...m, content: m.content + chunk }
                : m,
            ),
          );
        },
        ctrl.signal,
      );
    } catch (err: any) {
      if (!mountedRef.current || err?.name === 'AbortError') return;
      setMessages(prev =>
        prev.map(m =>
          m.id === assistantId
            ? { ...m, content: 'حدث خطأ في الاتصال. حاول مرة أخرى.' }
            : m,
        ),
      );
    } finally {
      if (!mountedRef.current) return;
      setMessages(prev =>
        prev.map(m =>
          m.id === assistantId ? { ...m, streaming: false } : m,
        ),
      );
      setBusy(false);
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 80);
    }
  }, [busy, messages, userProfile, commitments]);

  // ── Render message ─────────────────────────────────────────────────────
  const renderMessage = ({ item }: { item: Message }) => {
    const isUser = item.role === 'user';
    return (
      <View style={[styles.msgRow, isUser ? styles.msgRowUser : styles.msgRowAI]}>
        {!isUser && (
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>م</Text>
          </View>
        )}
        <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleAI]}>
          <Text style={[styles.bubbleText, isUser ? styles.bubbleTextUser : styles.bubbleTextAI]}>
            {item.content}
          </Text>
          {item.streaming && item.content === '' && (
            <View style={styles.typing}>
              <View style={[styles.dot, styles.dot1]} />
              <View style={[styles.dot, styles.dot2]} />
              <View style={[styles.dot, styles.dot3]} />
            </View>
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.root, { backgroundColor: P.cream }]}>

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>المستشار المالي</Text>
          <View style={styles.onlineBadge}>
            <View style={styles.onlineDot} />
            <Text style={styles.onlineLabel}>متاح الآن</Text>
          </View>
        </View>
        <View style={styles.headerAvatar}>
          <Text style={styles.headerAvatarText}>م</Text>
        </View>
      </View>

      {/* ── Suggestion chips ────────────────────────────────────────────── */}
      {messages.length <= 1 && (
        <View style={styles.chipsRow}>
          {SUGGESTIONS.map(s => (
            <TouchableOpacity
              key={s}
              style={styles.chip}
              onPress={() => send(s)}
              activeOpacity={0.75}
            >
              <Text style={styles.chipText}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* ── Messages ────────────────────────────────────────────────────── */}
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={m => m.id}
        renderItem={renderMessage}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + GLASS_NAV_HEIGHT + 80 },
        ]}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
      />

      {/* ── Input ───────────────────────────────────────────────────────── */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        <View style={[styles.inputBar, { paddingBottom: insets.bottom + GLASS_NAV_HEIGHT + 12 }]}>
          <TouchableOpacity
            style={[styles.sendBtn, (!input.trim() || busy) && styles.sendBtnOff]}
            onPress={() => send(input)}
            activeOpacity={0.8}
            disabled={!input.trim() || busy}
          >
            {busy
              ? <ActivityIndicator size={16} color={P.white} />
              : <Ionicons name="arrow-up" size={18} color={P.white} />
            }
          </TouchableOpacity>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder="اسألني عن ميزانيتك..."
            placeholderTextColor={P.muted}
            multiline
            maxLength={400}
            textAlign="right"
            onSubmitEditing={() => send(input)}
            returnKeyType="send"
            editable={!busy}
          />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: { flex: 1 },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 14,
    backgroundColor: P.white,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(0,0,0,0.06)',
  },
  headerInfo: { alignItems: 'flex-end', gap: 4 },
  headerTitle: { fontSize: 18, fontFamily: 'Inter_700Bold', color: P.navy, textAlign: 'right' },
  onlineBadge: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  onlineDot:   { width: 7, height: 7, borderRadius: 4, backgroundColor: '#4caf50' },
  onlineLabel: { fontSize: 11, fontFamily: 'Inter_400Regular', color: '#4caf50' },
  headerAvatar: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: P.lavenderDark,
    alignItems: 'center', justifyContent: 'center',
  },
  headerAvatarText: { fontSize: 18, fontFamily: 'Inter_700Bold', color: P.white },

  // Suggestion chips
  chipsRow: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  chip: {
    backgroundColor: P.white,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: `${P.lavenderDark}40`,
  },
  chipText: { fontSize: 12, fontFamily: 'Inter_500Medium', color: P.lavenderDark },

  // Messages
  list: { paddingHorizontal: 16, paddingTop: 12, gap: 12 },
  msgRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  msgRowUser: { flexDirection: 'row-reverse' },
  msgRowAI:   { flexDirection: 'row' },
  avatar: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: P.lavenderDark,
    alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  avatarText: { fontSize: 14, fontFamily: 'Inter_700Bold', color: P.white },
  bubble: {
    maxWidth: '78%',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  bubbleUser: {
    backgroundColor: P.navy,
    borderBottomRightRadius: 4,
  },
  bubbleAI: {
    backgroundColor: P.white,
    borderBottomLeftRadius: 4,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4 },
      android: { elevation: 1 },
    }),
  },
  bubbleText: { fontSize: 14, lineHeight: 22, textAlign: 'right' },
  bubbleTextUser: { fontFamily: 'Inter_400Regular', color: P.white },
  bubbleTextAI:   { fontFamily: 'Inter_400Regular', color: P.navy },

  // Typing dots
  typing: { flexDirection: 'row', gap: 4, alignItems: 'center', paddingVertical: 2 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: P.muted, opacity: 0.6 },
  dot1: {}, dot2: {}, dot3: {},

  // Input bar
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 10,
    backgroundColor: P.white,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(0,0,0,0.06)',
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 100,
    backgroundColor: P.cream,
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: P.navy,
  },
  sendBtn: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: P.navy,
    alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  sendBtnOff: { backgroundColor: `${P.navy}50` },
});
