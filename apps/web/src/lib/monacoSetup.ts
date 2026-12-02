import * as monaco from 'monaco-editor';
import { loader } from '@monaco-editor/react';
import editorWorker from 'monaco-editor/editor/editor.worker.js?worker';
import jsonWorker from 'monaco-editor/language/json/json.worker.js?worker';
import tsWorker from 'monaco-editor/language/typescript/ts.worker.js?worker';

let initialized = false;

export const MONACO_THEME_LIGHT_SHELL = 'nodejs-studio-slate';
export const MONACO_THEME_DARK_SHELL = 'nodejs-studio-obsidian';

export function ensureMonacoSetup(): typeof monaco {
  if (initialized) return monaco;
  initialized = true;

  const globalObj = globalThis as typeof globalThis & {
    MonacoEnvironment?: {
      getWorker: (_moduleId: string, label: string) => Worker;
    };
  };

  globalObj.MonacoEnvironment = {
    getWorker(_moduleId: string, label: string) {
      if (label === 'json') {
        return new jsonWorker();
      }
      if (label === 'typescript' || label === 'javascript') {
        return new tsWorker();
      }
      return new editorWorker();
    },
  };

  loader.config({ monaco });

  // Configure JS/TS defaults cleanly for Node 24 ESM snippets without noisy missing node:* module squiggles
  monaco.typescript.javascriptDefaults.setCompilerOptions({
    target: monaco.typescript.ScriptTarget.ESNext,
    module: monaco.typescript.ModuleKind.ESNext,
    allowNonTsExtensions: true,
    allowJs: true,
    checkJs: false,
  });

  monaco.typescript.javascriptDefaults.setDiagnosticsOptions({
    noSemanticValidation: true,
    noSyntaxValidation: false,
  });

  monaco.typescript.typescriptDefaults.setDiagnosticsOptions({
    noSemanticValidation: true,
    noSyntaxValidation: false,
  });

  // Handcrafted Slate Dark Editor theme matching Light Shell (--bg-editor: #0b1120)
  monaco.editor.defineTheme(MONACO_THEME_LIGHT_SHELL, {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'comment', foreground: '64748b', fontStyle: 'italic' },
      { token: 'keyword', foreground: '93c5fd' },
      { token: 'string', foreground: '86efac' },
      { token: 'number', foreground: 'fdba74' },
      { token: 'type', foreground: '7dd3fc' },
    ],
    colors: {
      'editor.background': '#0b1120',
      'editor.foreground': '#e2e8f0',
      'editorGutter.background': '#0b1120',
      'editorLineNumber.foreground': '#475569',
      'editorLineNumber.activeForeground': '#94a3b8',
      'editor.lineHighlightBackground': '#111c33',
      'editor.selectionBackground': '#1e3a8a88',
      'editorCursor.foreground': '#34d399',
      'editorIndentGuide.background1': '#1e293b',
      'editorIndentGuide.activeBackground1': '#334155',
    },
  });

  // Handcrafted Obsidian Dark Editor theme matching Dark Shell (--bg-editor: #090e1a)
  monaco.editor.defineTheme(MONACO_THEME_DARK_SHELL, {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'comment', foreground: '64748b', fontStyle: 'italic' },
      { token: 'keyword', foreground: '93c5fd' },
      { token: 'string', foreground: '86efac' },
      { token: 'number', foreground: 'fdba74' },
      { token: 'type', foreground: '7dd3fc' },
    ],
    colors: {
      'editor.background': '#090e1a',
      'editor.foreground': '#f1f5f9',
      'editorGutter.background': '#090e1a',
      'editorLineNumber.foreground': '#475569',
      'editorLineNumber.activeForeground': '#94a3b8',
      'editor.lineHighlightBackground': '#131c2e',
      'editor.selectionBackground': '#1d4ed866',
      'editorCursor.foreground': '#34d399',
      'editorIndentGuide.background1': '#1e293b',
      'editorIndentGuide.activeBackground1': '#334155',
    },
  });

  return monaco;
}

export function detectMonacoLanguage(fileName: string): string {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.ts') || lower.endsWith('.mts') || lower.endsWith('.cts')) {
    return 'typescript';
  }
  if (lower.endsWith('.json')) return 'json';
  if (lower.endsWith('.sql')) return 'sql';
  if (lower.endsWith('.md')) return 'markdown';
  if (lower.endsWith('.html')) return 'html';
  if (lower.endsWith('.css')) return 'css';
  return 'javascript';
}
