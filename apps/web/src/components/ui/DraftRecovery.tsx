import { useId, useState } from 'react';
import { downloadBlob } from '@/lib/download';
import styles from './DraftRecovery.module.css';

interface Props {
  name: string;
  label: string;
  includes: string;
  value: unknown;
  onDiscard: () => void;
}

/** A copy of the current record only. Never serialize recovery bytes or undo history. */
export function DraftRecovery({ name, label, includes, value, onDiscard }: Props) {
  const scope = useId();
  const [failed, fail] = useState(false);

  function saveCopy() {
    try {
      const text = JSON.stringify(value, null, 2);
      if (!text) throw Error('No data');
      downloadBlob(new Blob([text], { type: 'application/json' }), name + '-draft.json');
      fail(false);
    } catch {
      fail(true);
    }
  }

  return (
    <div
      className={styles.recovery}
      role="group"
      aria-label={label}
      data-testid="draft-recovery"
      data-record={name}
    >
      <div role="status" id={scope} data-testid="draft-status">
        Changes to {label} are only in this tab. JSON includes {includes}.
      </div>
      <div className={styles.actions}>
        <button
          type="button"
          data-testid="draft-export"
          aria-describedby={scope}
          onClick={saveCopy}
        >
          Export JSON
        </button>
        <button
          type="button"
          data-testid="draft-discard"
          onClick={() => {
            if (window.confirm('Discard changes to ' + label + ' and reload the stored version?'))
              onDiscard();
          }}
        >
          Discard draft
        </button>
      </div>
      {failed && (
        <div role="alert" data-testid="draft-error">
          Export failed. Keep this tab open and retry.
        </div>
      )}
    </div>
  );
}
