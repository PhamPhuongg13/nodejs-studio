import { useState, type ReactNode } from 'react';
import { Check, Copy } from 'lucide-react';

interface CodeBlockProps {
  code: string;
  language?: string;
  title?: string;
  headerLabel?: string;
}

const JS_KEYWORDS = new Set([
  'import',
  'export',
  'from',
  'default',
  'const',
  'let',
  'var',
  'function',
  'async',
  'await',
  'return',
  'if',
  'else',
  'for',
  'of',
  'in',
  'while',
  'try',
  'catch',
  'finally',
  'throw',
  'new',
  'class',
  'extends',
  'switch',
  'case',
  'break',
  'continue',
  'typeof',
  'instanceof',
  'true',
  'false',
  'null',
  'undefined',
  'void',
  'SELECT',
  'INSERT',
  'UPDATE',
  'DELETE',
  'FROM',
  'WHERE',
  'INTO',
  'VALUES',
  'CREATE',
  'TABLE',
  'BEGIN',
  'COMMIT',
  'ROLLBACK',
  'PRAGMA',
]);

const SHELL_KEYWORDS = new Set(['cd', 'echo', 'export', 'if', 'then', 'else', 'fi', 'for', 'in', 'do', 'done', 'npm', 'node', 'npx']);
const SQL_KEYWORDS = new Set(['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'FROM', 'WHERE', 'INTO', 'VALUES', 'CREATE', 'TABLE', 'BEGIN', 'COMMIT', 'ROLLBACK', 'PRAGMA', 'JOIN', 'ON', 'AS', 'ORDER', 'BY', 'GROUP', 'LIMIT']);

function highlightLine(line: string, lineIdx: number, language: string): ReactNode {
  if (!/^(?:js|javascript|jsx|ts|typescript|tsx|bash|sh|shell|zsh|json|sql)$/.test(language)) return line || ' ';
  const tokens: ReactNode[] = [];
  const isShell = /^(?:bash|sh|shell|zsh)$/.test(language);
  const isSql = language === 'sql';
  const isJson = language === 'json';
  const tokenRegex = isShell
    ? /(#.*$|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|\b\d+(?:\.\d+)?\b|\b[A-Za-z_$][A-Za-z0-9_$]*\b)/g
    : isSql
      ? /(--.*$|'(?:''|[^'])*'|\b\d+(?:\.\d+)?\b|\b[A-Za-z_$][A-Za-z0-9_$]*\b)/g
      : /(\/\/.*$|\/\*.*?\*\/|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`|\b\d+(?:\.\d+)?\b|\b[A-Za-z_$][A-Za-z0-9_$]*\b)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let partIdx = 0;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(line.slice(lastIndex, match.index));
    }
    const token = match[0];
    const key = `${lineIdx}-${partIdx++}`;

    if (token.startsWith('//') || token.startsWith('/*') || (isShell && token.startsWith('#')) || (isSql && token.startsWith('--'))) {
      tokens.push(
        <span key={key} style={{ color: 'var(--syn-comment)' }} className="italic">
          {token}
        </span>,
      );
    } else if (
      token.startsWith("'") ||
      token.startsWith('"') ||
      token.startsWith('`')
    ) {
      tokens.push(
        <span key={key} style={{ color: 'var(--syn-string)' }}>
          {token}
        </span>,
      );
    } else if (/^\d/.test(token)) {
      tokens.push(
        <span key={key} style={{ color: 'var(--syn-number)' }}>
          {token}
        </span>,
      );
    } else if ((isSql && SQL_KEYWORDS.has(token.toUpperCase())) || (isShell && SHELL_KEYWORDS.has(token)) || (!isSql && !isShell && JS_KEYWORDS.has(token))) {
      tokens.push(
        <span key={key} style={{ color: 'var(--syn-keyword)' }} className="font-medium">
          {token}
        </span>,
      );
    } else if (!isJson && !isSql && !isShell && (
      line[match.index + token.length] === '(' ||
      token === 'console' ||
      token === 'Promise' ||
      token === 'process'
    )) {
      tokens.push(
        <span key={key} style={{ color: 'var(--syn-fn)' }}>
          {token}
        </span>,
      );
    } else {
      tokens.push(token);
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < line.length) {
    tokens.push(line.slice(lastIndex));
  }

  return tokens.length > 0 ? tokens : ' ';
}

export function CodeBlock({
  code,
  language = 'javascript',
  title,
  headerLabel = 'EXAMPLE',
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Fallback ignored
    }
  }

  const lines = code.replace(/\n$/, '').split('\n');
  const normalizedLanguage = language.toLowerCase();

  return (
    <div
      className="my-4 overflow-hidden rounded-lg border"
      style={{ borderColor: 'var(--border-subtle)' }}
    >
      <div
        className="flex items-center justify-between gap-2 border-b px-3.5 py-2"
        style={{
          backgroundColor: 'var(--bg-surface-subtle)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="font-mono text-[10.5px] font-semibold uppercase tracking-wider shrink-0"
            style={{ color: 'var(--text-muted)' }}
          >
            {headerLabel}
          </span>
          {title && (
            <>
              <span style={{ color: 'var(--border-strong)' }}>·</span>
              <span
                className="truncate text-[12.5px] font-medium"
                style={{ color: 'var(--text-primary)' }}
              >
                {title}
              </span>
            </>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span
            className="rounded px-1.5 py-0.5 font-mono text-[10.5px] uppercase"
            style={{
              backgroundColor: 'var(--bg-surface-muted)',
              color: 'var(--text-secondary)',
            }}
          >
            {language}
          </span>
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11.5px] font-medium transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-subtle)',
              color: copied
                ? 'var(--status-success-text)'
                : 'var(--text-secondary)',
            }}
          >
            {copied ? (
              <>
                <Check className="h-3 w-3" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      <pre
        className="studio-scroll overflow-x-auto whitespace-pre p-3.5 font-mono text-[13px] leading-[1.55] m-0"
        style={{
          backgroundColor: 'var(--bg-editor)',
          color: '#e2e8f0',
        }}
      >
        <code>
          {lines.map((line, i) => (
            <div key={i} className="min-h-[1.25em]">
              {highlightLine(line, i, normalizedLanguage)}
            </div>
          ))}
        </code>
      </pre>
    </div>
  );
}
