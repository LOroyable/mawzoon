import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

const STORAGE_KEY = '@mawzoon_v2';

// ── Types ──────────────────────────────────────────────────────────────────

export type CommitmentCategory = 'tabby' | 'tamara' | 'subscription' | 'loan' | 'other';

export interface Commitment {
  id: string;
  name: string;
  merchant: string;
  amount: number;
  dueDay: number;
  totalInstallments: number;
  paidInstallments: number;
  category: CommitmentCategory;
}

export interface DailyTask {
  id: string;
  title: string;
  description: string;
  points: number;
  completed: boolean;
  type: 'review' | 'save' | 'learn' | 'plan' | 'challenge';
}

export interface Reward {
  id: string;
  partnerName: string;
  description: string;
  pointsRequired: number;
  category: string;
  claimed: boolean;
}

export interface BudgetCategory {
  id: string;
  name: string;
  allocated: number;
  spent: number;
  icon: string;
}

export interface UserProfile {
  name: string;
  monthlyIncome: number;
  setupComplete: boolean;
  streak: number;
  totalPoints: number;
  lastCheckIn: string;
  spendingStyle: 'conservative' | 'balanced' | 'free' | '';
  financialGoals: string[];
}

// ── Defaults ───────────────────────────────────────────────────────────────

const DEFAULT_USER: UserProfile = {
  name: '',
  monthlyIncome: 8000,
  setupComplete: false,
  streak: 0,
  totalPoints: 145,
  lastCheckIn: '',
  spendingStyle: '',
  financialGoals: [],
};

const DEFAULT_COMMITMENTS: Commitment[] = [
  {
    id: '1',
    name: 'آيفون 15 برو',
    merchant: 'تابي',
    amount: 550,
    dueDay: 5,
    totalInstallments: 12,
    paidInstallments: 4,
    category: 'tabby',
  },
  {
    id: '2',
    name: 'مكنسة دايسون',
    merchant: 'تابي',
    amount: 280,
    dueDay: 10,
    totalInstallments: 6,
    paidInstallments: 3,
    category: 'tabby',
  },
  {
    id: '3',
    name: 'أثاث غرفة النوم',
    merchant: 'تمارا',
    amount: 750,
    dueDay: 15,
    totalInstallments: 12,
    paidInstallments: 0,
    category: 'tamara',
  },
  {
    id: '4',
    name: 'رحلة دبي',
    merchant: 'تمارا',
    amount: 400,
    dueDay: 20,
    totalInstallments: 4,
    paidInstallments: 1,
    category: 'tamara',
  },
  {
    id: '5',
    name: 'اشتراك STC',
    merchant: 'STC',
    amount: 150,
    dueDay: 1,
    totalInstallments: 999,
    paidInstallments: 5,
    category: 'subscription',
  },
  {
    id: '6',
    name: 'عضوية الجيم',
    merchant: 'Fitness First',
    amount: 200,
    dueDay: 25,
    totalInstallments: 999,
    paidInstallments: 8,
    category: 'subscription',
  },
];

const DEFAULT_TASKS: DailyTask[] = [
  {
    id: '1',
    title: 'راجع مصاريف أمس',
    description: 'خصص 5 دقائق لمراجعة ما أنفقته بالأمس',
    points: 10,
    completed: false,
    type: 'review',
  },
  {
    id: '2',
    title: 'تجنب شراء قهوة خارج البيت',
    description: 'وفّر ما يصل إلى 25 ريال اليوم',
    points: 15,
    completed: false,
    type: 'challenge',
  },
  {
    id: '3',
    title: 'تحقق من دفعتك القادمة',
    description: 'تأكد من رصيدك قبل موعد الدفع',
    points: 5,
    completed: false,
    type: 'plan',
  },
  {
    id: '4',
    title: 'حوّل 50 ريال للادخار',
    description: 'خطوة صغيرة نحو هدفك المالي',
    points: 25,
    completed: false,
    type: 'save',
  },
  {
    id: '5',
    title: 'اقرأ نصيحة مالية',
    description: 'ثقّف نفسك ماليًا لمستقبل أفضل',
    points: 10,
    completed: false,
    type: 'learn',
  },
];

const DEFAULT_REWARDS: Reward[] = [
  {
    id: '1',
    partnerName: 'نون',
    description: 'خصم 15% على كل مشترياتك',
    pointsRequired: 500,
    category: 'تسوق',
    claimed: false,
  },
  {
    id: '2',
    partnerName: 'ستاربكس',
    description: 'مشروب مجاني عند طلبك التالي',
    pointsRequired: 300,
    category: 'طعام',
    claimed: false,
  },
  {
    id: '3',
    partnerName: 'نمشي',
    description: 'شحن مجاني بدون حد أدنى',
    pointsRequired: 200,
    category: 'تسوق',
    claimed: false,
  },
  {
    id: '4',
    partnerName: 'SHEIN',
    description: 'خصم 20% على طلبك القادم',
    pointsRequired: 400,
    category: 'تسوق',
    claimed: false,
  },
  {
    id: '5',
    partnerName: 'HungerStation',
    description: 'توصيل مجاني لأسبوع كامل',
    pointsRequired: 350,
    category: 'طعام',
    claimed: false,
  },
];

function buildBudget(income: number): BudgetCategory[] {
  return [
    { id: '1', name: 'السكن', allocated: Math.round(income * 0.30), spent: Math.round(income * 0.30), icon: 'home' },
    { id: '2', name: 'الطعام', allocated: Math.round(income * 0.20), spent: Math.round(income * 0.15), icon: 'restaurant' },
    { id: '3', name: 'المواصلات', allocated: Math.round(income * 0.10), spent: Math.round(income * 0.08), icon: 'directions-car' },
    { id: '4', name: 'الأقساط', allocated: Math.round(income * 0.25), spent: Math.round(income * 0.25), icon: 'receipt-outline' },
    { id: '5', name: 'الادخار', allocated: Math.round(income * 0.10), spent: 0, icon: 'wallet' },
    { id: '6', name: 'الترفيه', allocated: Math.round(income * 0.05), spent: Math.round(income * 0.04), icon: 'film' },
  ];
}

// ── Context ────────────────────────────────────────────────────────────────

interface AppContextType {
  userProfile: UserProfile;
  commitments: Commitment[];
  tasks: DailyTask[];
  rewards: Reward[];
  budgetCategories: BudgetCategory[];
  isLoading: boolean;
  completeOnboarding: (name: string, monthlyIncome: number, spendingStyle?: 'conservative' | 'balanced' | 'free', financialGoals?: string[], aiBudget?: BudgetCategory[]) => void;
  completeTask: (taskId: string) => void;
  addCommitment: (commitment: Omit<Commitment, 'id'>) => void;
  claimReward: (rewardId: string) => void;
  checkInToday: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [userProfile, setUserProfile] = useState<UserProfile>(DEFAULT_USER);
  const [commitments, setCommitments] = useState<Commitment[]>([]);
  const [tasks, setTasks] = useState<DailyTask[]>(DEFAULT_TASKS);
  const [rewards, setRewards] = useState<Reward[]>(DEFAULT_REWARDS);
  const [budgetCategories, setBudgetCategories] = useState<BudgetCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load persisted state on mount
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then(stored => {
        if (stored) {
          try {
            const data = JSON.parse(stored);
            if (data.userProfile) setUserProfile(data.userProfile);
            if (data.commitments) setCommitments(data.commitments);
            if (data.tasks) setTasks(data.tasks);
            if (data.rewards) setRewards(data.rewards);
            if (data.budgetCategories) setBudgetCategories(data.budgetCategories);
          } catch {
            // ignore parse errors, use defaults
          }
        }
      })
      .finally(() => setIsLoading(false));
  }, []);

  // Persist state whenever it changes (after initial load)
  useEffect(() => {
    if (!isLoading) {
      AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ userProfile, commitments, tasks, rewards, budgetCategories }),
      ).catch(() => {});
    }
  }, [userProfile, commitments, tasks, rewards, budgetCategories, isLoading]);

  const completeOnboarding = useCallback((
    name: string,
    monthlyIncome: number,
    spendingStyle: 'conservative' | 'balanced' | 'free' = 'balanced',
    financialGoals: string[] = [],
    aiBudget?: BudgetCategory[],
  ) => {
    setUserProfile(prev => ({
      ...prev,
      name,
      monthlyIncome,
      setupComplete: true,
      lastCheckIn: new Date().toDateString(),
      streak: 1,
      spendingStyle,
      financialGoals,
    }));
    setCommitments(DEFAULT_COMMITMENTS);
    setBudgetCategories(aiBudget && aiBudget.length > 0 ? aiBudget : buildBudget(monthlyIncome));
    setTasks(DEFAULT_TASKS.map(t => ({ ...t, completed: false })));
  }, []);

  const completeTask = useCallback((taskId: string) => {
    let earned = 0;
    setTasks(prev =>
      prev.map(t => {
        if (t.id === taskId && !t.completed) {
          earned = t.points;
          return { ...t, completed: true };
        }
        return t;
      }),
    );
    if (earned > 0) {
      setUserProfile(prev => ({ ...prev, totalPoints: prev.totalPoints + earned }));
    }
  }, []);

  const addCommitment = useCallback((commitment: Omit<Commitment, 'id'>) => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 9);
    setCommitments(prev => [...prev, { ...commitment, id }]);
  }, []);

  const claimReward = useCallback(
    (rewardId: string) => {
      const reward = rewards.find(r => r.id === rewardId);
      if (!reward || reward.claimed || userProfile.totalPoints < reward.pointsRequired) return;
      setRewards(prev => prev.map(r => (r.id === rewardId ? { ...r, claimed: true } : r)));
      setUserProfile(prev => ({ ...prev, totalPoints: prev.totalPoints - reward.pointsRequired }));
    },
    [rewards, userProfile.totalPoints],
  );

  const checkInToday = useCallback(() => {
    const today = new Date().toDateString();
    if (userProfile.lastCheckIn === today) return;

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const wasYesterday = userProfile.lastCheckIn === yesterday.toDateString();

    setUserProfile(prev => ({
      ...prev,
      streak: wasYesterday ? prev.streak + 1 : 1,
      lastCheckIn: today,
    }));
    setTasks(DEFAULT_TASKS.map(t => ({ ...t, completed: false })));
  }, [userProfile.lastCheckIn]);

  return (
    <AppContext.Provider
      value={{
        userProfile,
        commitments,
        tasks,
        rewards,
        budgetCategories,
        isLoading,
        completeOnboarding,
        completeTask,
        addCommitment,
        claimReward,
        checkInToday,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextType {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
