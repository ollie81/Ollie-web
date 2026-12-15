import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { getJourney, getUsage, JourneyInfo } from '../lib/api';
import './Home.css';

// Ported from home_screen.dart's _buildHeader/_buildMainOrb/
// _buildQuickActions/_startButton -- same greeting logic, same
// journey-strip condition, same quick actions (minus "More", which
// opened a full "Do It With Me" picker screen that doesn't exist on
// web yet -- everything else here is real, not a placeholder).

interface QuickAction {
  key: string;
  label: string;
  icon: string;
  mode: string | null;
}

export default function Home() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [journey, setJourney] = useState<JourneyInfo | null>(null);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    getJourney().then(setJourney).catch(() => {});
    getUsage()
      .then((u) => setStreak(u.current_streak ?? 0))
      .catch(() => {});
  }, []);

  function greetingFor(hour: number): string {
    if (hour < 12) return t('home.greetingMorning');
    if (hour < 18) return t('home.greetingAfternoon');
    return t('home.greetingEvening');
  }

  // Priority order (see home_screen.dart's identical comment): a
  // live line Ollie actually generated today (/journey/'s
  // home_highlight -- the same text already sent as the morning
  // push notification, just also saved this time), then an active
  // goal, then the generic fallback -- never inventing either.
  const homeHighlight = journey?.home_highlight?.trim();
  const activeGoals = journey?.active_goals ?? [];
  const hasGoalContext = activeGoals.length > 0 && !!activeGoals[0]?.title?.trim();
  const hasContext = !!homeHighlight || hasGoalContext;
  const headline = homeHighlight
    ? homeHighlight
    : hasGoalContext
      ? t('home.headlineWithGoal', { title: activeGoals[0].title })
      : t('home.headlineDefault');

  const recentCount = (journey?.highlights.length ?? 0) + (journey?.completed_goals.length ?? 0);
  const stageEmoji = journey?.stage_emoji ?? '🌱';

  const actions: QuickAction[] = [
    { key: 'plan_day', label: t('home.actionPlanMyDay'), icon: '☀️', mode: 'plan_day' },
    { key: 'study', label: t('home.actionStudyTogether'), icon: '🎓', mode: 'study' },
    ...(activeGoals.length > 0 ? [{ key: 'build', label: t('home.actionWorkOnGoal'), icon: '🚩', mode: 'build' }] : []),
    { key: 'continue', label: t('home.actionContinueYesterday'), icon: '🕘', mode: null },
  ];

  function openChat(mode?: string | null, modeLabel?: string) {
    navigate('/chat', mode ? { state: { mode, modeLabel } } : undefined);
  }

  return (
    <div className="page-shell home-page">
      <header className="home-header">
        <div className="home-header__text">
          <span className="home-header__greeting">{greetingFor(new Date().getHours())} 👋</span>
          <h1 className="home-header__headline">{headline}</h1>
          {!hasContext && <p className="home-header__subtext">{t('home.subtext')}</p>}
        </div>
        {streak > 0 && (
          <span className="home-streak" title={`${streak}-day streak`}>
            🔥 {streak}
          </span>
        )}
        <button className="home-icon-btn" onClick={() => navigate('/our-space')} aria-label={t('ourSpace.title')}>
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6L12 3Z"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z" fill="currentColor" />
          </svg>
        </button>
        <button className="home-icon-btn" onClick={() => navigate('/settings')} aria-label={t('settings.title')}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="3.2" stroke="currentColor" strokeWidth="1.8" />
            <path
              d="M19.4 13.5a7.6 7.6 0 0 0 0-3l1.9-1.5-2-3.4-2.3.9a7.6 7.6 0 0 0-2.6-1.5L14 2.5h-4l-.4 2.5a7.6 7.6 0 0 0-2.6 1.5l-2.3-.9-2 3.4L4.6 10.5a7.6 7.6 0 0 0 0 3l-1.9 1.5 2 3.4 2.3-.9a7.6 7.6 0 0 0 2.6 1.5l.4 2.5h4l.4-2.5a7.6 7.6 0 0 0 2.6-1.5l2.3.9 2-3.4-1.9-1.5Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </header>

      {recentCount > 0 && (
        <button className="journey-strip journey-strip--tappable" onClick={() => navigate('/our-space')}>
          <span className="journey-strip__emoji">{stageEmoji}</span>
          <div className="journey-strip__text">
            <span className="journey-strip__label">{t('home.yourJourney')}</span>
            <span className="journey-strip__value">{t('home.recentCount', { count: recentCount })}</span>
          </div>
          <span className="journey-strip__chevron" aria-hidden="true">
            ›
          </span>
        </button>
      )}

      <div className="home-orb-area">
        <button className="home-orb" onClick={() => openChat()} aria-label={t('home.tapToChat')}>
          <span className="home-orb__face">🙂</span>
          <span className="home-orb__label">{t('home.tapToChat')}</span>
        </button>
      </div>


      <section className="desktop-progress-panel" aria-label="Your progress">
        <div className="desktop-progress-panel__heading">
          <span className="desktop-progress-panel__eyebrow">YOUR SPACE</span>
          <h2>Your progress</h2>
        </div>
        <div className="desktop-progress-stats">
          <div className="desktop-progress-stat">
            <strong>{streak}</strong>
            <span>Day streak</span>
          </div>
          <div className="desktop-progress-stat">
            <strong>{recentCount}</strong>
            <span>Journey moments</span>
          </div>
        </div>
        <div className="desktop-goals">
          <h3>Active goals</h3>
          {activeGoals.length > 0 ? (
            activeGoals.slice(0, 3).map((goal, index) => (
              <div className="desktop-goal-row" key={goal.id ?? goal.title ?? index}>
                <span className="desktop-goal-dot" aria-hidden="true" />
                <span>{goal.title}</span>
              </div>
            ))
          ) : (
            <p className="desktop-goals-empty">Your goals will appear here when you add them to your journey.</p>
          )}
        </div>
        <button className="desktop-progress-link" onClick={() => navigate('/our-space')}>
          Open your journey <span aria-hidden="true">→</span>
        </button>
      </section>

      <div className="quick-actions">
        {actions.map((action) => (
          <button
            key={action.key}
            className="quick-action-chip"
            onClick={() => (action.mode ? openChat(action.mode, action.label) : openChat())}
          >
            <span aria-hidden="true">{action.icon}</span>
            {action.label}
          </button>
        ))}
      </div>
    </div>
  );
}
