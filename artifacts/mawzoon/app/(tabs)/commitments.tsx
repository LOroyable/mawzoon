import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CommitmentCard } from '@/components/CommitmentCard';
import { useApp, type CommitmentCategory } from '@/context/AppContext';
import { GLASS_NAV_HEIGHT } from './_layout';

// ── Category meta ─────────────────────────────────────────────────────────
const CATEGORIES: {
  key: CommitmentCategory;
  label: string;
  color: string;
  bg: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { key: 'tabby',        label: 'تابي',    color: '#d8673d', bg: '#fff0eb', icon: 'card-outline'                 },
  { key: 'tamara',       label: 'تمارا',   color: '#2d7a47', bg: '#eef7f0', icon: 'card-outline'                 },
  { key: 'subscription', label: 'اشتراك',  color: '#6d28d9', bg: '#ede9fe', icon: 'refresh-circle-outline'       },
  { key: 'loan',         label: 'قرض',     color: '#dc2626', bg: '#fee2e2', icon: 'cash-outline'                  },
  { key: 'other',        label: 'أخرى',    color: '#504E76', bg: '#f0eeff', icon: 'ellipsis-horizontal-circle-outline' },
];

export default function CommitmentsScreen() {
  const insets = useSafeAreaInsets();
  const { commitments, addCommitment } = useApp();

  const [showModal, setShowModal]   = useState(false);
  const [newName, setNewName]       = useState('');
  const [newAmount, setNewAmount]   = useState('');
  const [newDueDay, setNewDueDay]   = useState('');
  const [newCategory, setNewCategory] = useState<CommitmentCategory>('other');
  const [newTotal, setNewTotal]     = useState('');

  const totalMonthly = commitments.reduce((s, c) => s + c.amount, 0);

  // Grouped by category
  const grouped = CATEGORIES.map(cat => ({
    ...cat,
    items: commitments.filter(c => c.category === cat.key),
    subtotal: commitments.filter(c => c.category === cat.key).reduce((s, c) => s + c.amount, 0),
  })).filter(g => g.items.length > 0);

  const handleAdd = () => {
    const amount = parseFloat(newAmount);
    const dueDay = parseInt(newDueDay, 10);
    const total  = parseInt(newTotal, 10) || 999;
    if (!newName.trim() || isNaN(amount) || isNaN(dueDay)) {
      Alert.alert('تنبيه', 'يرجى ملء جميع الحقول المطلوبة');
      return;
    }
    addCommitment({
      name:              newName.trim(),
      merchant:          CATEGORIES.find(c => c.key === newCategory)?.label ?? newCategory,
      amount,
      dueDay,
      category:          newCategory,
      totalInstallments: total,
      paidInstallments:  0,
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setShowModal(false);
    setNewName(''); setNewAmount(''); setNewDueDay(''); setNewTotal('');
    setNewCategory('other');
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 20, paddingBottom: insets.bottom + GLASS_NAV_HEIGHT + 28 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ─────────────────────────────────────────────────── */}
        <Text style={styles.pageTitle}>التزاماتي</Text>

        {/* ── Summary hero card ───────────────────────────────────────── */}
        <View style={styles.heroCard}>
          {/* Accent stripe */}
          <View style={styles.heroStripe} />
          <View style={styles.heroInner}>
            <View>
              <Text style={styles.heroLabel}>إجمالي الأقساط الشهرية</Text>
              <Text style={styles.heroAmount}>
                {totalMonthly.toLocaleString('en-US')}
                <Text style={styles.heroCurrency}> ر.س</Text>
              </Text>
              <Text style={styles.heroCount}>{commitments.length} التزام نشط</Text>
            </View>

            {/* Mini breakdown bars */}
            {totalMonthly > 0 && (
              <View style={styles.breakdownWrap}>
                {grouped.map(g => (
                  <View key={g.key} style={styles.breakdownRow}>
                    <View style={[styles.breakdownDot, { backgroundColor: g.color }]} />
                    <View
                      style={[
                        styles.breakdownBar,
                        {
                          width: `${Math.round((g.subtotal / totalMonthly) * 100)}%` as `${number}%`,
                          backgroundColor: g.color,
                        },
                      ]}
                    />
                    <Text style={[styles.breakdownLabel, { color: g.color }]}>
                      {g.subtotal.toLocaleString('en-US')}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>

        {/* ── Category pills summary ──────────────────────────────────── */}
        {grouped.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.pillsScroll}
            contentContainerStyle={styles.pillsRow}
          >
            {grouped.map(g => (
              <View key={g.key} style={[styles.catPill, { backgroundColor: g.bg, borderColor: `${g.color}30` }]}>
                <Ionicons name={g.icon} size={14} color={g.color} />
                <Text style={[styles.catPillLabel, { color: g.color }]}>{g.label}</Text>
                <Text style={[styles.catPillAmount, { color: g.color }]}>
                  {g.subtotal.toLocaleString('en-US')} ر.س
                </Text>
              </View>
            ))}
          </ScrollView>
        )}

        {/* ── Grouped lists ───────────────────────────────────────────── */}
        {grouped.map(g => (
          <View key={g.key} style={styles.group}>
            {/* Section header */}
            <View style={styles.groupHeader}>
              <View style={[styles.groupDot, { backgroundColor: g.color }]} />
              <Text style={[styles.groupTitle, { color: '#212145' }]}>{g.label}</Text>
              <View style={[styles.groupBadge, { backgroundColor: g.bg }]}>
                <Text style={[styles.groupBadgeText, { color: g.color }]}>
                  {g.subtotal.toLocaleString('en-US')} ر.س/شهر
                </Text>
              </View>
            </View>

            {g.items.map(c => <CommitmentCard key={c.id} commitment={c} />)}
          </View>
        ))}

        {/* ── Empty state ─────────────────────────────────────────────── */}
        {commitments.length === 0 && (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconWrap}>
              <Ionicons name="receipt-outline" size={36} color="#504E76" />
            </View>
            <Text style={styles.emptyTitle}>لا توجد التزامات</Text>
            <Text style={styles.emptyText}>أضف أقساطك واشتراكاتك لتتبعها بسهولة</Text>
          </View>
        )}

        {/* ── Future Vision: Auto-link ─────────────────────────────────── */}
        <View style={styles.futureSection}>
          {/* Header row */}
          <View style={styles.futureSectionHeader}>
            <View style={styles.futureBadge}>
              <View style={styles.futureBadgeDot} />
              <Text style={styles.futureBadgeText}>قريباً</Text>
            </View>
            <Text style={styles.futureSectionTitle}>الربط التلقائي</Text>
          </View>

          <Text style={styles.futureDesc}>
            نهدف مستقبلاً لربط موزون مباشرةً بحساباتك في تابي وتمارا، وقراءة فواتير المشتريات تلقائياً، دون أي إدخال يدوي.
          </Text>

          {/* Provider cards */}
          <View style={styles.providerRow}>

            {/* تابي */}
            <View style={styles.providerCard}>
              <View style={[styles.providerIconWrap, { backgroundColor: '#fff0eb' }]}>
                <Text style={styles.providerInitial}>T</Text>
              </View>
              <Text style={styles.providerName}>تابي</Text>
              <Text style={styles.providerSub}>Tabby</Text>
              <View style={[styles.providerStatus, { backgroundColor: '#fff0eb' }]}>
                <View style={[styles.providerStatusDot, { backgroundColor: '#d8673d' }]} />
                <Text style={[styles.providerStatusText, { color: '#d8673d' }]}>قريباً</Text>
              </View>
            </View>

            {/* تمارا */}
            <View style={styles.providerCard}>
              <View style={[styles.providerIconWrap, { backgroundColor: '#eef7f0' }]}>
                <Text style={[styles.providerInitial, { color: '#2d7a47' }]}>T</Text>
              </View>
              <Text style={styles.providerName}>تمارا</Text>
              <Text style={styles.providerSub}>Tamara</Text>
              <View style={[styles.providerStatus, { backgroundColor: '#eef7f0' }]}>
                <View style={[styles.providerStatusDot, { backgroundColor: '#2d7a47' }]} />
                <Text style={[styles.providerStatusText, { color: '#2d7a47' }]}>قريباً</Text>
              </View>
            </View>

            {/* المشتريات */}
            <View style={styles.providerCard}>
              <View style={[styles.providerIconWrap, { backgroundColor: '#f0eeff' }]}>
                <Ionicons name="bag-outline" size={20} color="#504E76" />
              </View>
              <Text style={styles.providerName}>المشتريات</Text>
              <Text style={styles.providerSub}>Open Banking</Text>
              <View style={[styles.providerStatus, { backgroundColor: '#f0eeff' }]}>
                <View style={[styles.providerStatusDot, { backgroundColor: '#504E76' }]} />
                <Text style={[styles.providerStatusText, { color: '#504E76' }]}>قريباً</Text>
              </View>
            </View>

          </View>

          {/* Bottom note */}
          <View style={styles.futureNote}>
            <Ionicons name="shield-checkmark-outline" size={13} color="#a3b565" />
            <Text style={styles.futureNoteText}>
              سيتم الربط عبر واجهات Open Banking المعتمدة من ساما مع ضمان الخصوصية الكاملة
            </Text>
          </View>
        </View>

      </ScrollView>

      {/* ── FAB ─────────────────────────────────────────────────────── */}
      <TouchableOpacity
        activeOpacity={0.85}
        style={[styles.fab, { bottom: insets.bottom + (Platform.OS === 'web' ? 34 : 90) }]}
        onPress={() => setShowModal(true)}
      >
        <Ionicons name="add" size={26} color="#ffffff" />
      </TouchableOpacity>

      {/* ── Add Commitment Modal ─────────────────────────────────────── */}
      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            {/* Handle */}
            <View style={styles.handle} />
            <Text style={styles.modalTitle}>إضافة التزام جديد</Text>

            <TextInput
              style={styles.input}
              placeholder="اسم المنتج أو الخدمة"
              placeholderTextColor="#b0aab4"
              value={newName}
              onChangeText={setNewName}
              textAlign="right"
            />
            <TextInput
              style={styles.input}
              placeholder="المبلغ الشهري (ر.س)"
              placeholderTextColor="#b0aab4"
              value={newAmount}
              onChangeText={setNewAmount}
              keyboardType="numeric"
              textAlign="right"
            />
            <View style={styles.inputRow}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="يوم الاستحقاق (1-28)"
                placeholderTextColor="#b0aab4"
                value={newDueDay}
                onChangeText={setNewDueDay}
                keyboardType="numeric"
                textAlign="right"
              />
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="عدد الأقساط (فارغ=اشتراك)"
                placeholderTextColor="#b0aab4"
                value={newTotal}
                onChangeText={setNewTotal}
                keyboardType="numeric"
                textAlign="right"
              />
            </View>

            {/* Category chips */}
            <Text style={styles.modalSectionLabel}>النوع</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
              {CATEGORIES.map(cat => {
                const on = newCategory === cat.key;
                return (
                  <TouchableOpacity
                    key={cat.key}
                    onPress={() => setNewCategory(cat.key)}
                    style={[
                      styles.catChip,
                      { backgroundColor: on ? cat.color : cat.bg, borderColor: cat.color },
                    ]}
                  >
                    <Ionicons name={cat.icon} size={13} color={on ? '#fff' : cat.color} />
                    <Text style={[styles.catChipLabel, { color: on ? '#fff' : cat.color }]}>
                      {cat.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.btnPrimary} onPress={handleAdd}>
                <Text style={styles.btnPrimaryText}>إضافة</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btnSecondary} onPress={() => setShowModal(false)}>
                <Text style={styles.btnSecondaryText}>إلغاء</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f7f5f0' },
  content:   { paddingHorizontal: 16 },

  pageTitle: {
    fontSize: 28,
    fontFamily: 'Inter_700Bold',
    color: '#212145',
    textAlign: 'right',
    marginBottom: 16,
  },

  // Hero card
  heroCard: {
    borderRadius: 20,
    backgroundColor: '#212145',
    marginBottom: 14,
    overflow: 'hidden',
  },
  heroStripe: {
    height: 4,
    backgroundColor: '#d8673d',
  },
  heroInner: {
    padding: 20,
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  heroLabel: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.55)',
    textAlign: 'right',
    marginBottom: 4,
  },
  heroAmount: {
    fontSize: 32,
    fontFamily: 'Inter_700Bold',
    color: '#ffffff',
    textAlign: 'right',
  },
  heroCurrency: {
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.7)',
  },
  heroCount: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.45)',
    textAlign: 'right',
    marginTop: 4,
  },

  // Breakdown bars
  breakdownWrap: {
    gap: 7,
    alignItems: 'flex-end',
    maxWidth: 130,
  },
  breakdownRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
  },
  breakdownDot: {
    width: 6, height: 6, borderRadius: 3,
  },
  breakdownBar: {
    height: 5,
    borderRadius: 3,
    minWidth: 12,
    maxWidth: 80,
  },
  breakdownLabel: {
    fontSize: 10,
    fontFamily: 'Inter_500Medium',
    minWidth: 30,
    textAlign: 'right',
  },

  // Category pills scroll
  pillsScroll: { marginBottom: 18 },
  pillsRow: {
    flexDirection: 'row',
    gap: 8,
    paddingRight: 4,
  },
  catPill: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  catPillLabel: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  catPillAmount: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
  },

  // Group section
  group: { marginBottom: 18 },
  groupHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  groupDot: {
    width: 8, height: 8, borderRadius: 4,
  },
  groupTitle: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
    flex: 1,
    textAlign: 'right',
  },
  groupBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
  },
  groupBadgeText: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
  },

  // Empty state
  emptyState: {
    alignItems: 'center',
    paddingVertical: 56,
    gap: 10,
  },
  emptyIconWrap: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: '#f0eeff',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 17,
    fontFamily: 'Inter_700Bold',
    color: '#212145',
  },
  emptyText: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: '#9a9aaa',
    textAlign: 'center',
  },

  // Future vision section
  futureSection: {
    marginTop: 8,
    marginBottom: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#C4C3E360',
    borderStyle: 'dashed',
    padding: 18,
    gap: 14,
    backgroundColor: '#fdfcff',
  },
  futureSectionHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
  },
  futureSectionTitle: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    color: '#212145',
    textAlign: 'right',
    flex: 1,
  },
  futureBadge: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#504E7615',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#504E7630',
  },
  futureBadgeDot: {
    width: 6, height: 6, borderRadius: 3,
    backgroundColor: '#504E76',
  },
  futureBadgeText: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    color: '#504E76',
  },
  futureDesc: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: '#666',
    textAlign: 'right',
    lineHeight: 21,
  },
  providerRow: {
    flexDirection: 'row-reverse',
    gap: 10,
  },
  providerCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: '#ece9e4',
  },
  providerIconWrap: {
    width: 44, height: 44, borderRadius: 22,
    alignItems: 'center', justifyContent: 'center',
  },
  providerInitial: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    color: '#d8673d',
  },
  providerName: {
    fontSize: 13,
    fontFamily: 'Inter_700Bold',
    color: '#212145',
    textAlign: 'center',
  },
  providerSub: {
    fontSize: 10,
    fontFamily: 'Inter_400Regular',
    color: '#999',
    textAlign: 'center',
  },
  providerStatus: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    marginTop: 2,
  },
  providerStatusDot: {
    width: 5, height: 5, borderRadius: 3,
  },
  providerStatusText: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
  },
  futureNote: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-start',
    gap: 6,
    backgroundColor: '#f4f8ec',
    borderRadius: 10,
    padding: 10,
  },
  futureNoteText: {
    flex: 1,
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    color: '#5a6e30',
    textAlign: 'right',
    lineHeight: 17,
  },

  // FAB
  fab: {
    position: 'absolute',
    right: 20,
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: '#d8673d',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#d8673d',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 8,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    padding: 24,
    paddingBottom: 42,
    gap: 12,
  },
  handle: {
    width: 40, height: 4, borderRadius: 2,
    backgroundColor: '#e0dbd4',
    alignSelf: 'center',
    marginBottom: 8,
  },
  modalTitle: {
    fontSize: 19,
    fontFamily: 'Inter_700Bold',
    color: '#212145',
    textAlign: 'right',
    marginBottom: 4,
  },
  modalSectionLabel: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    color: '#9a9aaa',
    textAlign: 'right',
  },
  input: {
    backgroundColor: '#f7f5f0',
    borderRadius: 12,
    padding: 14,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: '#212145',
  },
  inputRow: {
    flexDirection: 'row-reverse',
    gap: 10,
  },
  catScroll: { marginVertical: 2 },
  catChip: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 20,
    marginLeft: 8,
    borderWidth: 1.5,
  },
  catChipLabel: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  modalActions: {
    flexDirection: 'row-reverse',
    gap: 10,
    marginTop: 4,
  },
  btnPrimary: {
    flex: 1,
    backgroundColor: '#212145',
    borderRadius: 14,
    padding: 15,
    alignItems: 'center',
  },
  btnPrimaryText: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
    color: '#ffffff',
  },
  btnSecondary: {
    flex: 1,
    backgroundColor: '#f7f5f0',
    borderRadius: 14,
    padding: 15,
    alignItems: 'center',
  },
  btnSecondaryText: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    color: '#212145',
  },
});
