import { useEffect, useState } from 'react';
import {
  BookOpen,
  Flame,
  GraduationCap,
  LayoutDashboard,
  Mic,
  Moon,
  Search,
  Sun,
  Zap
} from 'lucide-react';
import { ACCENT_CURRICULUM } from './data/accentCurriculum';
import {
  calculateNextReview,
  getAllVocab,
  loadCustomVocab,
  loadUserStats,
  loadVocabProgress,
  ReviewGrade,
  saveCustomVocab,
  saveUserStats,
  saveVocabProgress
} from './services/storageService';
import { TabId, UserStats, VocabItem, VocabProgress } from './types';
import { DashboardView } from './components/DashboardView';
import { AccentLabView } from './components/AccentLabView';
import { VocabView } from './components/VocabView';
import { DictionaryView } from './components/DictionaryView';
import { PracticeView } from './components/PracticeView';

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [stats, setStats] = useState<UserStats>(() => loadUserStats());
  const [customVocab, setCustomVocab] = useState<VocabItem[]>(() => loadCustomVocab());
  const [vocabProgress, setVocabProgress] = useState<Record<string, VocabProgress>>(() =>
    loadVocabProgress()
  );

  const [selectedUnitId, setSelectedUnitId] = useState<string>(ACCENT_CURRICULUM[0].id);
  const [dictInitialWord, setDictInitialWord] = useState<string>('comfortable');
  const [practicePhrase, setPracticePhrase] = useState<string | undefined>(undefined);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('americo_theme_v1');
      if (saved === 'light' || saved === 'dark') return saved;
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('americo_theme_v1', theme);
    } catch {
      // Ignore storage error
    }
  }, [theme]);

  const allVocab = getAllVocab(customVocab);

  useEffect(() => {
    saveUserStats(stats);
  }, [stats]);

  useEffect(() => {
    saveCustomVocab(customVocab);
  }, [customVocab]);

  useEffect(() => {
    saveVocabProgress(vocabProgress);
  }, [vocabProgress]);

  // Preload browser speech voices on mount
  useEffect(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
  }, []);

  const handleOpenUnit = (unitId: string) => {
    setSelectedUnitId(unitId);
    setActiveTab('accent');
  };

  const handleLookupWord = (word: string) => {
    setDictInitialWord(word);
    setActiveTab('dictionary');
  };

  const handlePracticePhrase = (phrase: string) => {
    setPracticePhrase(phrase);
    setActiveTab('practice');
  };

  const handleToggleUnitComplete = (unitId: string) => {
    setStats((prev) => {
      const exists = prev.completedLessons.includes(unitId);
      if (exists) {
        return {
          ...prev,
          completedLessons: prev.completedLessons.filter((id) => id !== unitId)
        };
      }
      return {
        ...prev,
        completedLessons: [...prev.completedLessons, unitId],
        todayLessonsDone: prev.todayLessonsDone + 1,
        xp: prev.xp + 50
      };
    });
  };

  const handleReviewCard = (vocabId: string, grade: ReviewGrade) => {
    setVocabProgress((prev) => ({
      ...prev,
      [vocabId]: calculateNextReview(prev[vocabId], grade)
    }));

    const xpGain = grade === 'easy' ? 15 : grade === 'good' ? 10 : 5;
    setStats((prev) => ({
      ...prev,
      xp: prev.xp + xpGain,
      todayWordsReviewed: prev.todayWordsReviewed + 1
    }));
  };

  const handleAddToVocab = (item: Omit<VocabItem, 'id' | 'dayNumber'>) => {
    const exists = allVocab.some(
      (v) => v.word.toLowerCase() === item.word.toLowerCase()
    );
    if (exists) return;

    const newItem: VocabItem = {
      ...item,
      id: `custom-${Date.now()}`,
      dayNumber: 1
    };
    setCustomVocab((prev) => [newItem, ...prev]);
    setStats((prev) => ({ ...prev, xp: prev.xp + 10 }));
  };

  const handleAddVocabBatch = (items: VocabItem[]) => {
    setCustomVocab((prev) => {
      const existing = new Set(
        getAllVocab(prev).map((v) => v.word.toLowerCase())
      );
      const fresh = items.filter((i) => !existing.has(i.word.toLowerCase()));
      return [...fresh, ...prev];
    });
  };

  const handleDeleteCustomWord = (vocabId: string) => {
    setCustomVocab((prev) => prev.filter((item) => item.id !== vocabId));
  };

  const handleRecordSearch = (word: string) => {
    const clean = word.toLowerCase();
    setStats((prev) => {
      const deduped = [clean, ...prev.searchHistory.filter((w) => w !== clean)].slice(0, 12);
      return { ...prev, searchHistory: deduped };
    });
  };

  const handleCompleteDrill = (score?: number) => {
    const bonus = score !== undefined && score >= 85 ? 25 : 15;
    setStats((prev) => ({
      ...prev,
      shadowingCompleted: prev.shadowingCompleted + 1,
      xp: prev.xp + bonus
    }));
  };

  const handleUpdateDailyGoal = (goal: number) => {
    setStats((prev) => ({ ...prev, dailyGoalWords: goal }));
  };

  const navItems: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
    { id: 'dashboard', label: 'Today', icon: <LayoutDashboard size={15} /> },
    { id: 'accent', label: 'Accent Lab', icon: <GraduationCap size={15} /> },
    { id: 'vocab', label: 'Daily Vocab', icon: <BookOpen size={15} /> },
    { id: 'dictionary', label: 'Dictionary', icon: <Search size={15} /> },
    { id: 'practice', label: 'Voice Studio', icon: <Mic size={15} /> }
  ];

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-mark">US</div>
            <div>
              <div className="brand-name">Americo</div>
              <div className="brand-sub">American Accent &amp; Daily Vocab</div>
            </div>
          </div>

          <nav className="nav-pills" aria-label="Main navigation">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`nav-pill ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => setActiveTab(item.id)}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="stats-bar">
            <div className="stat-chip streak" title="Daily learning streak">
              <Flame size={14} /> {stats.streak}d streak
            </div>
            <div className="stat-chip xp" title="Total XP earned">
              <Zap size={14} /> {stats.xp} XP
            </div>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>
          </div>
        </div>
      </header>

      <main className="main-container">
        {activeTab === 'dashboard' && (
          <DashboardView
            stats={stats}
            vocabList={allVocab}
            vocabProgress={vocabProgress}
            onNavigate={setActiveTab}
            onOpenUnit={handleOpenUnit}
            onLookupWord={handleLookupWord}
            onPracticePhrase={handlePracticePhrase}
            onUpdateDailyGoal={handleUpdateDailyGoal}
          />
        )}

        {activeTab === 'accent' && (
          <AccentLabView
            selectedUnitId={selectedUnitId}
            onSelectUnit={setSelectedUnitId}
            completedLessons={stats.completedLessons}
            onToggleComplete={handleToggleUnitComplete}
            onPracticePhrase={handlePracticePhrase}
            onLookupWord={handleLookupWord}
          />
        )}

        {activeTab === 'vocab' && (
          <VocabView
            vocabList={allVocab}
            progress={vocabProgress}
            onReviewCard={handleReviewCard}
            onAddVocabBatch={handleAddVocabBatch}
            onDeleteCustomWord={handleDeleteCustomWord}
            onLookupWord={handleLookupWord}
            onPracticePhrase={handlePracticePhrase}
          />
        )}

        {activeTab === 'dictionary' && (
          <DictionaryView
            initialWord={dictInitialWord}
            searchHistory={stats.searchHistory}
            savedWords={allVocab.map((v) => v.word.toLowerCase())}
            onRecordSearch={handleRecordSearch}
            onAddToVocab={handleAddToVocab}
            onPracticePhrase={handlePracticePhrase}
          />
        )}

        {activeTab === 'practice' && (
          <PracticeView
            initialPhrase={practicePhrase}
            onCompleteDrill={handleCompleteDrill}
            onLookupWord={handleLookupWord}
          />
        )}
      </main>
    </div>
  );
}

export default App;
