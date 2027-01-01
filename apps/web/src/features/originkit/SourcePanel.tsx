import { useState } from 'react';
import { Copy, Download } from 'lucide-react';
import { downloadBlob } from '@/lib/download';
import css from './SourcePanel.module.css';
export function SourcePanel({ code, name }: { code: string; name: string }) {
  const [message, set] = useState('');
  return (
    <div className={css.source} data-testid="source-panel">
      <div>
        <strong>{name}</strong>
        <button
          data-testid="source-copy"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(code);
              set('Copied');
            } catch {
              set('Select the text or download the file.');
            }
          }}
        >
          <Copy size={16} /> Copy
        </button>
        <button
          data-testid="source-download"
          onClick={() => {
            try {
              downloadBlob(new Blob([code], { type: 'text/plain;charset=utf-8' }), name);
            } catch {
              set('Download failed. Select the code below.');
            }
          }}
        >
          <Download size={16} /> Download
        </button>
      </div>
      <span role="status">{message}</span>
      <pre tabIndex={0} aria-label={name}>
        <code>{code}</code>
      </pre>
    </div>
  );
}
