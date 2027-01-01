import { DraftRecovery } from '@/components/ui/DraftRecovery';
import { downloadBlob } from '@/lib/download';
import { useStoredState } from '@/hooks/useStoredState';
import { ArrowUpRight, BarChart3, BookOpen, Home, UserRound } from 'lucide-react';
import { useState } from 'react';
import { HomeScreen } from './screens/HomeScreen';
import { LearnScreen } from './screens/LearnScreen';
import { ProgressScreen } from './screens/ProgressScreen';
import styles from './WellnessApp.module.css';
import { initialWellness, isWellnessState } from './wellnessState';
export type Tab = 'home' | 'progress' | 'learn' | 'profile';
const tabs = [
  { id: 'home', label: 'Today', Icon: Home },
  { id: 'progress', label: 'Progress', Icon: BarChart3 },
  { id: 'learn', label: 'Read', Icon: BookOpen },
  { id: 'profile', label: 'You', Icon: UserRound },
] as const;
export function WellnessApp() {
  const [exportError, failExport] = useState(false);
  const [active, setActive] = useState<Tab>('home');
  const [state, setState, persisted, recovery] = useStoredState(
    'browser-designs-reset-v1',
    initialWellness,
    isWellnessState,
  );
  return (
    <main data-testid="wellness-app" className={styles.appWrapper}>
      <div className={styles.intro}>
        <span>A LITTLE RESET</span>
        <h1>
          A small moment.
          <br />
          All your own.
        </h1>
        <p>
          A gentle daily ritual. Choose a beginning, check in with yourself, and make space for a
          little reflection.
        </p>
        <span className={styles.localNote}>
          {persisted
            ? 'Your entries stay in this browser.'
            : 'Storage is unavailable. Entries last for this visit.'}
        </span>
        <ArrowUpRight size={26} />
      </div>
      <div className={styles.deviceFrame}>
        <div className={styles.screenContent} key={active}>
          {recovery.dirty && (
            <DraftRecovery
              name="wellness"
              label="Wellness journal"
              includes="your profile and all private entries"
              value={state}
              onDiscard={recovery.discard}
            />
          )}
          {active === 'home' && <HomeScreen state={state} onChange={setState} />}{' '}
          {active === 'progress' && <ProgressScreen state={state} />}{' '}
          {active === 'learn' && <LearnScreen />}{' '}
          {active === 'profile' && (
            <section className={styles.profile}>
              <UserRound size={30} />
              <h2>A space for you.</h2>
              <p>Make this little ritual your own.</p>
              <label>
                Your name
                <input
                  data-testid="wellness-name"
                  value={state.name}
                  onChange={(e) => setState({ ...state, name: e.target.value })}
                  maxLength={40}
                  placeholder="What should we call you?"
                  autoComplete="given-name"
                />
              </label>
              <label>
                Your beginning
                <input
                  data-testid="wellness-start"
                  type="date"
                  value={state.startDate}
                  onChange={(e) => {
                    if (e.target.value) setState({ ...state, startDate: e.target.value });
                  }}
                />
              </label>
              <p id="journal-scope">
                Journal JSON includes your name, start date and all private check-ins.
              </p>
              <button
                type="button"
                aria-describedby="journal-scope"
                data-testid="wellness-app-download-blob"
                className={styles.export}
                onClick={() => {
                  try {
                    downloadBlob(
                      new Blob([JSON.stringify({ schema: 'little-reset-v1', ...state }, null, 2)], {
                        type: 'application/json',
                      }),
                      'my-reset-journal.json',
                    );
                    failExport(false);
                  } catch {
                    failExport(true);
                  }
                }}
              >
                Export my journal
              </button>
              {exportError && (
                <p role="alert" data-testid="journal-export-error">
                  Export failed. Your entries are still here. Try again.
                </p>
              )}
              <details>
                <summary data-testid="wellness-details">Reset this journal</summary>
                <p>This removes your check-ins from this browser.</p>
                <button
                  data-testid="wellness-app-set-state"
                  onClick={() => setState({ ...initialWellness })}
                >
                  Clear my check-ins
                </button>
              </details>
            </section>
          )}
        </div>
        <nav className={styles.bottomNav} aria-label="Wellness app">
          {tabs.map(({ id, label, Icon }) => (
            <button
              data-testid="wellness-app-set-active"
              key={id}
              aria-current={active === id ? 'page' : undefined}
              onClick={() => setActive(id)}
            >
              <Icon size={20} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </div>
    </main>
  );
}
