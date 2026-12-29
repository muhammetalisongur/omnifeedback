import React, { useState, useCallback } from 'react';

type Tab = 'usage' | 'setup';

interface SimpleCodeExportProps {
  usageCode: string;
  setupCode: string;
}

/**
 * Code export component that displays usage and setup code with copy functionality.
 * Styled to match the reference project with dark code background, monospace font,
 * and segmented tab controls.
 */
export function SimpleCodeExport({
  usageCode,
  setupCode,
}: SimpleCodeExportProps): React.ReactElement {
  const [activeTab, setActiveTab] = useState<Tab>('usage');
  const [copied, setCopied] = useState(false);

  const currentCode = activeTab === 'usage' ? usageCode : setupCode;

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(currentCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const textarea = document.createElement('textarea');
      textarea.value = currentCode;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [currentCode]);

  return (
    <div className="border rounded-xl bg-card overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 px-5 py-3 border-b">
        <h2 className="text-sm font-medium">Code</h2>
        <div className="ml-auto flex gap-1 bg-muted p-0.5 rounded-md">
          <button
            className={`px-3 py-1 text-xs font-medium rounded transition-all duration-150 ${
              activeTab === 'usage'
                ? 'bg-card text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
            aria-pressed={activeTab === 'usage'}
            onClick={() => setActiveTab('usage')}
          >
            Usage
          </button>
          <button
            className={`px-3 py-1 text-xs font-medium rounded transition-all duration-150 ${
              activeTab === 'setup'
                ? 'bg-card text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
            aria-pressed={activeTab === 'setup'}
            onClick={() => setActiveTab('setup')}
          >
            Setup
          </button>
        </div>
        <button
          className="min-w-16 px-3 py-1 text-xs font-medium rounded border hover:bg-muted transition-colors"
          aria-live="polite"
          onClick={() => void handleCopy()}
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>

      {/* Code Block */}
      <div style={{ background: 'var(--code-bg)' }}>
        <pre
          tabIndex={0}
          className="p-5 overflow-auto"
          style={{
            maxHeight: '400px',
            fontFamily: 'var(--code-font)',
            fontSize: '13px',
            lineHeight: '1.7',
            color: 'hsl(var(--foreground))',
          }}
        >
          <code>{currentCode}</code>
        </pre>
      </div>
    </div>
  );
}
