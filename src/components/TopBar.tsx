import { GraduationCap, Languages, UserRound } from 'lucide-react';
import { getUiStrings } from '../i18n/translations';
import type { AppScreen, Locale, UserRole } from '../types/exam';

interface TopBarProps {
  locale: Locale;
  onChangeLocale: (locale: Locale) => void;
  userRole: UserRole;
  onChangeRole: (role: UserRole) => void;
  currentScreen: AppScreen;
  activeStage: 'stage1' | 'stage2';
  hasActiveExam: boolean;
  hasActiveReport: boolean;
  hasPublishedTask: boolean;
  archiveCount: number;
  onNavigate: (screen: AppScreen) => void;
  onStartQuickExam: () => void;
}

export function TopBar({
  locale,
  onChangeLocale,
  userRole,
  onChangeRole,
  currentScreen,
  activeStage,
  hasActiveExam,
  hasActiveReport,
  hasPublishedTask,
  archiveCount,
  onNavigate,
  onStartQuickExam,
}: TopBarProps) {
  const t = getUiStrings(locale);
  const isExamStage = currentScreen === 'stage1' || currentScreen === 'stage2';
  const homeLabel = userRole === 'teacher' ? t.navLobbyTeacher : t.navLobbyStudent;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-4 lg:gap-6 px-4 sm:px-6 py-3">
        <button
          type="button"
          onClick={() => onNavigate('lobby')}
          className="font-serif text-lg sm:text-xl font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded-sm"
        >
          {t.brandTitle}
        </button>

        <nav aria-label={t.navAriaLabel} className="hidden md:flex items-center gap-5 lg:gap-7 text-sm font-medium">
          <button
            type="button"
            onClick={() => onNavigate('lobby')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
              currentScreen === 'lobby'
                ? 'border-blue-700 text-slate-900'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            {homeLabel}
          </button>

          <button
            type="button"
            onClick={() => {
              if (hasActiveExam) {
                onNavigate(activeStage);
              } else {
                onStartQuickExam();
              }
            }}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
              isExamStage
                ? 'border-blue-700 text-slate-900'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.navExamRoom}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('archive')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
              currentScreen === 'archive' || (currentScreen === 'report' && !hasActiveReport)
                ? 'border-blue-700 text-slate-900'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.navArchive(archiveCount)}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('rubrics')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
              currentScreen === 'rubrics'
                ? 'border-blue-700 text-slate-900'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.navRubrics}
          </button>
        </nav>

        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Role Switcher (Desktop inline in TopBar) */}
          <div
            role="tablist"
            aria-label={t.roleSwitchAriaLabel}
            className="hidden md:inline-flex items-center gap-0.5 rounded-lg bg-slate-100 p-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={userRole === 'student'}
              onClick={() => onChangeRole('student')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                userRole === 'student'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserRound className="h-3 w-3" aria-hidden="true" />
              <span>{t.roleStudent}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={userRole === 'teacher'}
              onClick={() => onChangeRole('teacher')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                userRole === 'teacher'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <GraduationCap className="h-3 w-3" aria-hidden="true" />
              <span>{t.roleTeacher}</span>
            </button>
          </div>

          {/* Language Switcher */}
          <div
            role="group"
            aria-label={t.languageSwitchAriaLabel}
            className="inline-flex items-center gap-0.5 rounded-lg bg-slate-100 p-0.5"
          >
            <Languages className="hidden lg:block h-3.5 w-3.5 text-slate-500 ml-1.5 mr-0.5 shrink-0" aria-hidden="true" />
            <button
              type="button"
              aria-pressed={locale === 'zh'}
              onClick={() => onChangeLocale('zh')}
              className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                locale === 'zh'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.langZh}
            </button>
            <button
              type="button"
              aria-pressed={locale === 'en'}
              onClick={() => onChangeLocale('en')}
              className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                locale === 'en'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.langEn}
            </button>
          </div>

          {isExamStage ? (
            <button
              type="button"
              onClick={() => onNavigate('lobby')}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
            >
              {t.ctaBackToLobby}
            </button>
          ) : userRole === 'teacher' || hasPublishedTask ? (
            <button
              type="button"
              onClick={onStartQuickExam}
              className="rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
            >
              {userRole === 'teacher' ? t.ctaTryExam : t.acceptTaskCta}
            </button>
          ) : null}
        </div>
      </div>

      {/* Mobile Header Sub-bar: Role Switcher + Compact Nav */}
      <div className="flex md:hidden items-center justify-between gap-2 border-t border-slate-100 px-3 py-1.5 text-xs font-medium">
        <div
          role="tablist"
          aria-label={t.roleSwitchAriaLabel}
          className="inline-flex items-center gap-0.5 rounded-md bg-slate-100 p-0.5 shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={userRole === 'student'}
            onClick={() => onChangeRole('student')}
            className={`rounded px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${
              userRole === 'student' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            {t.roleStudent}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={userRole === 'teacher'}
            onClick={() => onChangeRole('teacher')}
            className={`rounded px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${
              userRole === 'teacher' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            {t.roleTeacher}
          </button>
        </div>

        <nav aria-label={t.mobileNavAriaLabel} className="flex items-center gap-2.5 overflow-x-auto">
          <button
            type="button"
            onClick={() => onNavigate('lobby')}
            className={`py-1 whitespace-nowrap ${
              currentScreen === 'lobby' ? 'text-blue-700 font-semibold' : 'text-slate-600'
            }`}
          >
            {homeLabel}
          </button>
          <button
            type="button"
            onClick={() => (hasActiveExam ? onNavigate(activeStage) : onStartQuickExam())}
            className={`py-1 whitespace-nowrap ${
              isExamStage ? 'text-blue-700 font-semibold' : 'text-slate-600'
            }`}
          >
            {t.navExamRoom}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('archive')}
            className={`py-1 whitespace-nowrap ${
              currentScreen === 'archive' ? 'text-blue-700 font-semibold' : 'text-slate-600'
            }`}
          >
            {t.navArchiveShort(archiveCount)}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('rubrics')}
            className={`py-1 whitespace-nowrap ${
              currentScreen === 'rubrics' ? 'text-blue-700 font-semibold' : 'text-slate-600'
            }`}
          >
            {t.navRubricsShort}
          </button>
        </nav>
      </div>
    </header>
  );
}
