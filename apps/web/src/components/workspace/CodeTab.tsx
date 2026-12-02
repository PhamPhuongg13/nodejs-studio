import { useEffect, useRef, useState } from 'react';
import Editor, { type OnMount } from '@monaco-editor/react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  FileCode2,
  FlaskConical,
  Lightbulb,
  Loader2,
  Play,
  RotateCcw,
  ShieldAlert,
  Terminal,
  Trash2,
  XCircle,
} from 'lucide-react';
import type { LessonPublic } from '@nodejs-studio/shared';
import {
  makeDraftKey,
  useStudioStore,
} from '../../store/useStudioStore.ts';
import {
  detectMonacoLanguage,
  ensureMonacoSetup,
  MONACO_THEME_DARK_SHELL,
  MONACO_THEME_LIGHT_SHELL,
} from '../../lib/monacoSetup.ts';
import { CodeBlock } from '../common/CodeBlock.tsx';

interface CodeTabProps {
  lesson: LessonPublic;
}

ensureMonacoSetup();

export function CodeTab({ lesson }: CodeTabProps) {
  const theme = useStudioStore((s) => s.theme);
  const progress = useStudioStore((s) => s.progress?.lessons[lesson.id]);
  const activeExerciseId = useStudioStore(
    (s) => s.activeExerciseByLesson[lesson.id],
  );
  const setActiveExercise = useStudioStore((s) => s.setActiveExercise);
  const draftsByKey = useStudioStore((s) => s.draftsByKey);
  const activeFileByKey = useStudioStore((s) => s.activeFileByKey);
  const draftSaveStatusByKey = useStudioStore((s) => s.draftSaveStatusByKey);
  const executionResultByKey = useStudioStore((s) => s.executionResultByKey);
  const executingByKey = useStudioStore((s) => s.executingByKey);
  const outputOpenByKey = useStudioStore((s) => s.outputOpenByKey);
  const outputTabByKey = useStudioStore((s) => s.outputTabByKey);
  const hintsRevealedByKey = useStudioStore((s) => s.hintsRevealedByKey);
  const solutionRevealedByKey = useStudioStore((s) => s.solutionRevealedByKey);

  const setActiveFile = useStudioStore((s) => s.setActiveFile);
  const updateFileContent = useStudioStore((s) => s.updateFileContent);
  const flushDraftSave = useStudioStore((s) => s.flushDraftSave);
  const resetExerciseDraft = useStudioStore((s) => s.resetExerciseDraft);
  const applyReferenceSolution = useStudioStore(
    (s) => s.applyReferenceSolution,
  );
  const runExecution = useStudioStore((s) => s.runExecution);
  const clearOutput = useStudioStore((s) => s.clearOutput);
  const setOutputOpen = useStudioStore((s) => s.setOutputOpen);
  const setOutputTab = useStudioStore((s) => s.setOutputTab);
  const revealNextHint = useStudioStore((s) => s.revealNextHint);
  const hideHints = useStudioStore((s) => s.hideHints);
  const setSolutionRevealed = useStudioStore((s) => s.setSolutionRevealed);
  const markStudiedAndNext = useStudioStore((s) => s.markStudiedAndNext);

  const [confirmSolution, setConfirmSolution] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [showInstructions, setShowInstructions] = useState(true);
  const [cursorPos, setCursorPos] = useState({ line: 1, column: 1 });
  const [solutionFileTab, setSolutionFileTab] = useState<string>('');

  const exercise =
    lesson.codeExercises.find((ex) => ex.id === activeExerciseId) ??
    lesson.codeExercises[0];

  // Keep latest callbacks in refs for Monaco keybinding without stale closures
  const runRefs = useRef<{
    runCode: () => void;
    runTests: () => void;
  }>({
    runCode: () => {},
    runTests: () => {},
  });

  useEffect(() => {
    if (!exercise) return;
    runRefs.current = {
      runCode: () => void runExecution(lesson, exercise, 'run'),
      runTests: () => void runExecution(lesson, exercise, 'test'),
    };
  }, [exercise, lesson, runExecution]);

  if (!exercise) {
    return (
      <div className="p-6 text-[13px] text-[var(--text-muted)]">
        Bài học này chưa có bài tập code.
      </div>
    );
  }

  const key = makeDraftKey(lesson.id, exercise.id);
  const files = draftsByKey[key] ?? exercise.starterFiles;
  const fileNames = Object.keys(files);
  const activeFile =
    activeFileByKey[key] && activeFileByKey[key] in files
      ? activeFileByKey[key]
      : exercise.entryFile;
  const activeCode = files[activeFile] ?? '';
  const draftStatus = draftSaveStatusByKey[key] ?? 'starter';
  const execResult = executionResultByKey[key] ?? null;
  const isExecuting = Boolean(executingByKey[key]);
  const outputOpen = outputOpenByKey[key] ?? true;
  const outputTab = outputTabByKey[key] ?? 'console';
  const hintsCount = hintsRevealedByKey[key] ?? 0;
  const solutionRevealed = Boolean(solutionRevealedByKey[key]);

  const solutionFiles = Object.keys(exercise.referenceSolution);
  const activeSolutionFile =
    solutionFileTab && solutionFileTab in exercise.referenceSolution
      ? solutionFileTab
      : exercise.entryFile;

  const handleEditorMount: OnMount = (editor, monacoInstance) => {
    editor.addCommand(
      monacoInstance.KeyMod.CtrlCmd | monacoInstance.KeyCode.Enter,
      () => {
        runRefs.current.runCode();
      },
    );
    editor.addCommand(
      monacoInstance.KeyMod.CtrlCmd |
        monacoInstance.KeyMod.Shift |
        monacoInstance.KeyCode.Enter,
      () => {
        runRefs.current.runTests();
      },
    );
    editor.onDidChangeCursorPosition((ev) => {
      setCursorPos({
        line: ev.position.lineNumber,
        column: ev.position.column,
      });
    });
  };

  function handleSolutionButtonClick() {
    if (!exercise) return;
    if (solutionRevealed) {
      setSolutionRevealed(lesson.id, exercise.id, false);
      setConfirmSolution(false);
      return;
    }
    if (progress?.mandatoryTestsPassed) {
      setSolutionRevealed(lesson.id, exercise.id, true);
      return;
    }
    setConfirmSolution((v) => !v);
  }

  return (
    <div className="h-full flex flex-col min-h-0 overflow-hidden">
      {/* Exercise Selector + Collapsible Instructions */}
      <div
        className="shrink-0 border-b px-3.5 py-2 space-y-2"
        style={{
          backgroundColor: 'var(--bg-surface-subtle)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {lesson.codeExercises.length > 1 && (
              <div className="flex items-center gap-1">
                {lesson.codeExercises.map((ex, i) => (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => setActiveExercise(lesson.id, ex.id)}
                    className="rounded border px-2 py-0.5 text-[11.5px] font-medium cursor-pointer"
                    style={{
                      backgroundColor:
                        ex.id === exercise.id
                          ? 'var(--accent-nav-subtle)'
                          : 'var(--bg-canvas)',
                      borderColor:
                        ex.id === exercise.id
                          ? 'var(--accent-nav)'
                          : 'var(--border-subtle)',
                      color:
                        ex.id === exercise.id
                          ? 'var(--accent-nav)'
                          : 'var(--text-secondary)',
                    }}
                  >
                    Bài {i + 1}
                  </button>
                ))}
              </div>
            )}
            <span className="truncate text-[13px] font-semibold text-[var(--text-primary)]">
              {exercise.title}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowInstructions((v) => !v)}
            className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[var(--accent-nav)] cursor-pointer shrink-0"
          >
            <span>{showInstructions ? 'Ẩn đề bài' : 'Xem đề bài'}</span>
            {showInstructions ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>

        {showInstructions && (
          <p className="max-h-36 overflow-y-auto text-[12.5px] leading-[1.55] text-[var(--text-secondary)] sm:max-h-44">
            {exercise.instructions}
          </p>
        )}
      </div>

      {/* Editor File Tabs & Toolbar */}
      <div
        className="h-9 shrink-0 flex items-center justify-between gap-2 border-b px-2 select-none"
        style={{
          backgroundColor: 'var(--bg-editor-chrome)',
          borderColor: 'var(--border-editor)',
          color: 'var(--text-editor-muted)',
        }}
      >
        <div className="studio-scroll min-w-0 flex-1 flex items-center gap-0.5 overflow-x-auto h-full">
          {fileNames.map((fileName) => {
            const isActive = fileName === activeFile;
            return (
              <button
                key={fileName}
                type="button"
                onClick={() => setActiveFile(lesson.id, exercise.id, fileName)}
                className="inline-flex items-center gap-1.5 h-full px-3 font-mono text-[12px] border-r cursor-pointer transition-colors shrink-0"
                style={{
                  backgroundColor: isActive
                    ? 'var(--bg-editor-tab-active)'
                    : 'transparent',
                  borderColor: 'var(--border-editor)',
                  borderTop: isActive
                    ? '2px solid #2563eb'
                    : '2px solid transparent',
                  color: isActive ? '#f8fafc' : 'var(--text-editor-muted)',
                }}
              >
                <FileCode2 className="h-3.5 w-3.5 opacity-80" />
                <span>{fileName}</span>
              </button>
            );
          })}
        </div>

        {/* Editor Actions: Hints, Solution, Reset */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              if (hintsCount > 0) {
                hideHints(lesson.id, exercise.id);
              } else {
                revealNextHint(
                  lesson.id,
                  exercise.id,
                  exercise.hints.length,
                );
              }
            }}
            className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11.5px] font-medium cursor-pointer transition-colors hover:bg-[#1e293b]"
            style={{
              color: hintsCount > 0 ? '#fbbf24' : '#cbd5e1',
            }}
          >
            <Lightbulb className="h-3.5 w-3.5" />
            <span>Hints ({exercise.hints.length})</span>
          </button>

          <button
            type="button"
            onClick={handleSolutionButtonClick}
            className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11.5px] font-medium cursor-pointer transition-colors hover:bg-[#1e293b]"
            style={{
              color: solutionRevealed ? '#60a5fa' : '#cbd5e1',
            }}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>{solutionRevealed ? 'Ẩn Solution' : 'Solution'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (draftStatus === 'starter') {
                void resetExerciseDraft(lesson.id, exercise);
              } else {
                setConfirmReset((v) => !v);
              }
            }}
            className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11.5px] font-medium cursor-pointer transition-colors hover:bg-[#1e293b] text-[#cbd5e1]"
            title="Khôi phục code ban đầu"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* Confirm Reset Banner */}
      {confirmReset && (
        <div
          className="shrink-0 flex flex-wrap items-center justify-between gap-2 border-b px-3.5 py-2 text-[12px]"
          style={{
            backgroundColor: 'var(--status-warning-bg)',
            borderColor: 'var(--status-warning-border)',
            color: 'var(--text-primary)',
          }}
        >
          <span>Khôi phục về starter code? Các chỉnh sửa nháp hiện tại sẽ bị xóa.</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setConfirmReset(false);
                void resetExerciseDraft(lesson.id, exercise);
              }}
              className="rounded px-2.5 py-1 text-[11.5px] font-semibold cursor-pointer"
              style={{
                backgroundColor: 'var(--status-error-text)',
                color: '#ffffff',
              }}
            >
              Reset code
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded border px-2.5 py-1 text-[11.5px] font-medium cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-strong)',
              }}
            >
              Hủy
            </button>
          </div>
        </div>
      )}

      {/* Safe Solution Reveal Confirmation */}
      {confirmSolution && !solutionRevealed && (
        <div
          className="shrink-0 flex flex-wrap items-center justify-between gap-2 border-b px-3.5 py-2 text-[12px]"
          style={{
            backgroundColor: 'var(--accent-nav-subtle)',
            borderColor: 'var(--accent-nav-border)',
            color: 'var(--text-primary)',
          }}
        >
          <span>
            Bạn chưa pass hết mandatory tests. Hãy thử Hints trước hoặc xác nhận
            mở lời giải mẫu?
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setConfirmSolution(false);
                setSolutionRevealed(lesson.id, exercise.id, true);
              }}
              className="rounded px-2.5 py-1 text-[11.5px] font-semibold cursor-pointer"
              style={{
                backgroundColor: 'var(--accent-nav)',
                color: '#ffffff',
              }}
            >
              Reveal Solution
            </button>
            <button
              type="button"
              onClick={() => setConfirmSolution(false)}
              className="rounded border px-2.5 py-1 text-[11.5px] font-medium cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-strong)',
              }}
            >
              Thử tiếp
            </button>
          </div>
        </div>
      )}

      {/* Collapsible Progressive Hints Drawer */}
      {hintsCount > 0 && (
        <div
          className="shrink-0 border-b p-3 space-y-2 max-h-44 overflow-y-auto studio-scroll"
          style={{
            backgroundColor: 'var(--status-warning-bg)',
            borderColor: 'var(--status-warning-border)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11.5px] font-semibold uppercase tracking-wider text-[var(--status-warning-text)]">
              Gợi ý ({hintsCount}/{exercise.hints.length})
            </span>
            <div className="flex items-center gap-2">
              {hintsCount < exercise.hints.length && (
                <button
                  type="button"
                  onClick={() =>
                    revealNextHint(
                      lesson.id,
                      exercise.id,
                      exercise.hints.length,
                    )
                  }
                  className="rounded border px-2 py-0.5 text-[11px] font-medium cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-primary)',
                  }}
                >
                  + Gợi ý tiếp theo
                </button>
              )}
              <button
                type="button"
                onClick={() => hideHints(lesson.id, exercise.id)}
                className="text-[11px] font-medium text-[var(--text-secondary)] underline cursor-pointer"
              >
                Ẩn Hints
              </button>
            </div>
          </div>
          <ol className="list-decimal pl-4 space-y-1 text-[12.5px] text-[var(--text-primary)]">
            {exercise.hints.slice(0, hintsCount).map((hint, idx) => (
              <li key={idx}>{hint}</li>
            ))}
          </ol>
        </div>
      )}

      {/* Collapsible Reference Solution Drawer */}
      {solutionRevealed && (
        <div
          className="shrink-0 border-b p-3 space-y-2.5 max-h-48 overflow-y-auto studio-scroll"
          style={{
            backgroundColor: 'var(--bg-surface-subtle)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className="text-[11.5px] font-semibold uppercase tracking-wider text-[var(--accent-nav)]">
                Reference Solution
              </span>
              {solutionFiles.length > 1 && (
                <div className="flex items-center gap-1 ml-2">
                  {solutionFiles.map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setSolutionFileTab(f)}
                      className="rounded border px-1.5 py-0.5 font-mono text-[11px] cursor-pointer"
                      style={{
                        backgroundColor:
                          f === activeSolutionFile
                            ? 'var(--accent-nav-subtle)'
                            : 'var(--bg-canvas)',
                        borderColor:
                          f === activeSolutionFile
                            ? 'var(--accent-nav)'
                            : 'var(--border-subtle)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => applyReferenceSolution(lesson.id, exercise)}
                className="rounded border px-2.5 py-0.5 text-[11.5px] font-medium cursor-pointer hover:border-[var(--accent-nav)]"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--accent-nav)',
                }}
              >
                Apply to Editor
              </button>
              <button
                type="button"
                onClick={() =>
                  setSolutionRevealed(lesson.id, exercise.id, false)
                }
                className="text-[11.5px] text-[var(--text-muted)] underline cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>

          <CodeBlock
            headerLabel="SOLUTION"
            title={activeSolutionFile}
            language={detectMonacoLanguage(activeSolutionFile)}
            code={exercise.referenceSolution[activeSolutionFile] ?? ''}
          />
        </div>
      )}

      {/* Main Editor + Output/Tests Area */}
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
        {/* Monaco Editor Pane */}
        <div
          className="flex-1 min-h-[120px] relative overflow-hidden"
          style={{ backgroundColor: 'var(--bg-editor)' }}
        >
          <Editor
              height="100%"
              path={`${lesson.id}/${exercise.id}/${activeFile}`}
              language={detectMonacoLanguage(activeFile)}
              value={activeCode}
              theme={
                theme === 'dark'
                  ? MONACO_THEME_DARK_SHELL
                  : MONACO_THEME_LIGHT_SHELL
              }
              onMount={handleEditorMount}
              onChange={(val) => {
                updateFileContent(lesson.id, exercise, activeFile, val ?? '');
              }}
              loading={
                <div className="h-full flex items-center justify-center text-[12.5px] font-mono text-[#94a3b8]">
                  Loading Monaco Editor...
                </div>
              }
              options={{
                fontSize: 13.5,
                lineHeight: 21,
                fontFamily:
                  "'JetBrains Mono', 'SF Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                tabSize: 2,
                automaticLayout: true,
                padding: { top: 12, bottom: 12 },
                renderLineHighlight: 'line',
                wordWrap: 'on',
              }}
            />
        </div>

        {/* Editor Status Strip (26px) */}
        <div
          className="h-[26px] shrink-0 flex items-center justify-between gap-2 border-t border-b px-3 font-mono text-[11px] select-none"
          style={{
            backgroundColor: 'var(--bg-editor-chrome)',
            borderColor: 'var(--border-editor)',
            color: 'var(--text-editor-muted)',
          }}
        >
          <span className="truncate">
            UTF-8 · {detectMonacoLanguage(activeFile).toUpperCase()} · Node 24
          </span>
          <span className="tabular-nums shrink-0">
            Ln {cursorPos.line}, Col {cursorPos.column} · ⌘/Ctrl+Enter to run
          </span>
        </div>

        {/* Output & Tests Drawer */}
        <div
          className="shrink-0 flex flex-col"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            maxHeight: outputOpen ? '44%' : '36px',
            minHeight: outputOpen ? '160px' : '36px',
          }}
        >
          {/* Output Header */}
          <div
            className="h-9 shrink-0 flex items-center justify-between gap-2 border-b px-3 select-none"
            style={{
              backgroundColor: 'var(--bg-surface-subtle)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[12px] font-semibold text-[var(--text-primary)]">
                Output
              </span>

              {execResult && (
                <span
                  className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[10.5px] font-semibold tabular-nums"
                  style={{
                    backgroundColor: execResult.timedOut
                      ? 'var(--status-error-bg)'
                      : execResult.success
                        ? 'var(--status-success-bg)'
                        : 'var(--status-error-bg)',
                    color: execResult.timedOut
                      ? 'var(--status-error-text)'
                      : execResult.success
                        ? 'var(--status-success-text)'
                        : 'var(--status-error-text)',
                  }}
                >
                  {execResult.timedOut
                    ? `TIMEOUT · ${execResult.durationMs}ms`
                    : execResult.mode === 'test'
                      ? `${execResult.summary.allMandatoryPassed && execResult.summary.passedTests === execResult.summary.totalTests ? 'PASS' : 'FAIL'} ${execResult.summary.passedTests}/${execResult.summary.totalTests} · ${execResult.durationMs}ms`
                      : execResult.success
                        ? `EXIT 0 · ${execResult.durationMs}ms`
                        : `EXIT ${execResult.exitCode ?? 1} · ${execResult.durationMs}ms`}
                </span>
              )}

              {/* Sub-tabs: Console | Tests */}
              <div className="flex items-center gap-1 ml-1">
                <button
                  type="button"
                  onClick={() => {
                    setOutputTab(lesson.id, exercise.id, 'console');
                    setOutputOpen(lesson.id, exercise.id, true);
                  }}
                  className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11.5px] font-medium cursor-pointer"
                  style={{
                    backgroundColor:
                      outputTab === 'console'
                        ? 'var(--accent-nav-subtle)'
                        : 'transparent',
                    color:
                      outputTab === 'console'
                        ? 'var(--accent-nav)'
                        : 'var(--text-secondary)',
                  }}
                >
                  <Terminal className="h-3 w-3" />
                  <span>Console</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOutputTab(lesson.id, exercise.id, 'tests');
                    setOutputOpen(lesson.id, exercise.id, true);
                  }}
                  className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11.5px] font-medium cursor-pointer"
                  style={{
                    backgroundColor:
                      outputTab === 'tests'
                        ? 'var(--accent-nav-subtle)'
                        : 'transparent',
                    color:
                      outputTab === 'tests'
                        ? 'var(--accent-nav)'
                        : 'var(--text-secondary)',
                  }}
                >
                  <FlaskConical className="h-3 w-3" />
                  <span>
                    Tests (
                    {execResult?.mode === 'test'
                      ? `${execResult.summary.passedTests}/${execResult.summary.totalTests}`
                      : exercise.visibleTests.length +
                        exercise.mandatoryTests.length}
                    )
                  </span>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {execResult && (
                <button
                  type="button"
                  onClick={() => clearOutput(lesson.id, exercise.id)}
                  aria-label="Xóa output"
                  className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11.5px] text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" />
                  <span className="hidden sm:inline">Clear</span>
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  setOutputOpen(lesson.id, exercise.id, !outputOpen)
                }
                className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11.5px] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] cursor-pointer"
              >
                <span>{outputOpen ? 'Hide' : 'Show'}</span>
                {outputOpen ? (
                  <ChevronDown className="h-3.5 w-3.5" />
                ) : (
                  <ChevronUp className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>

          {/* Output Body */}
          {outputOpen && (
            <div className="studio-scroll flex-1 overflow-y-auto p-3 space-y-2.5 text-[12.5px]">
              {isExecuting ? (
                <div className="flex items-center gap-2 font-mono text-[var(--text-secondary)]">
                  <Loader2 className="h-4 w-4 animate-spin text-[var(--accent-run-brand)]" />
                  <span>
                    Executing in isolated Node 24 sandbox ({exercise.executionProfile})...
                  </span>
                </div>
              ) : !execResult ? (
                outputTab === 'console' ? (
                  <div className="font-mono text-[12px] text-[var(--text-muted)]">
                    › Run your code (⌘/Ctrl + Enter) or Run Tests to inspect output.
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="text-[12px] text-[var(--text-muted)]">
                      Nhấn <strong>Run Tests</strong> để kiểm chứng đồng thời{' '}
                      {exercise.visibleTests.length} visible tests và{' '}
                      {exercise.mandatoryTests.length} mandatory tests:
                    </p>
                    {exercise.visibleTests.map((t) => (
                      <div
                        key={t.id}
                        className="rounded-md border px-3 py-2 flex items-center justify-between gap-2"
                        style={{
                          backgroundColor: 'var(--bg-surface-subtle)',
                          borderColor: 'var(--border-subtle)',
                        }}
                      >
                        <span className="font-medium text-[var(--text-primary)]">
                          {t.name}
                        </span>
                        <span className="font-mono text-[10.5px] uppercase text-[var(--text-muted)]">
                          Visible · Pending
                        </span>
                      </div>
                    ))}
                  </div>
                )
              ) : outputTab === 'console' ? (
                <div className="space-y-2.5">
                  {execResult.timedOut && (
                    <div
                      className="flex items-start gap-2 rounded-md border p-2.5"
                      style={{
                        backgroundColor: 'var(--status-error-bg)',
                        borderColor: 'var(--status-error-border)',
                        color: 'var(--status-error-text)',
                      }}
                    >
                      <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-semibold">
                          Execution timed out ({execResult.durationMs}ms)
                        </div>
                        <div className="text-[12px]">
                          Sandbox tự động dừng tiến trình để bảo vệ khỏi vòng lặp vô hạn hoặc tác vụ treo.
                        </div>
                      </div>
                    </div>
                  )}

                  {execResult.stdout && (
                    <div>
                      <div className="font-mono text-[10.5px] uppercase text-[var(--text-muted)] mb-1">
                        stdout
                      </div>
                      <pre
                        className="studio-scroll overflow-x-auto rounded-md border p-2.5 font-mono text-[12px] leading-[1.5] m-0"
                        style={{
                          backgroundColor: 'var(--bg-surface-subtle)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        {execResult.stdout}
                      </pre>
                    </div>
                  )}

                  {execResult.stderr && (
                    <div>
                      <div className="font-mono text-[10.5px] uppercase text-[var(--status-error-text)] mb-1">
                        stderr
                      </div>
                      <pre
                        className="studio-scroll overflow-x-auto rounded-md border p-2.5 font-mono text-[12px] leading-[1.5] m-0"
                        style={{
                          backgroundColor: 'var(--status-error-bg)',
                          borderColor: 'var(--status-error-border)',
                          color: 'var(--status-error-text)',
                        }}
                      >
                        {execResult.stderr}
                      </pre>
                    </div>
                  )}

                  {!execResult.stdout &&
                    !execResult.stderr &&
                    !execResult.timedOut && (
                      <div className="font-mono text-[12px] text-[var(--text-muted)]">
                        (Tiến trình kết thúc với exit code {execResult.exitCode ?? 0}, không có output ra console)
                      </div>
                    )}

                  {execResult.truncated && (
                    <div className="flex items-center gap-1.5 text-[11.5px] text-[var(--status-warning-text)]">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      <span>Output đã bị cắt gọn tại giới hạn 64KB của sandbox.</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {execResult.mode !== 'test' ? (
                    <p className="text-[12px] text-[var(--text-muted)]">
                      Lần chạy gần nhất là chế độ <code>run</code>. Nhấn{' '}
                      <strong>Run Tests</strong> để chấm điểm các test cases.
                    </p>
                  ) : (
                    <>
                      {/* Visible Tests */}
                      <div className="space-y-1.5">
                        <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                          Visible Tests ({execResult.summary.visiblePassed}/
                          {execResult.summary.visibleTotal})
                        </div>
                        {execResult.visibleResults.map((tc) => (
                          <div
                            key={tc.id}
                            className="rounded-md border p-2.5 space-y-1"
                            style={{
                              backgroundColor: tc.passed
                                ? 'var(--status-success-bg)'
                                : 'var(--status-error-bg)',
                              borderColor: tc.passed
                                ? 'var(--status-success-border)'
                                : 'var(--status-error-border)',
                            }}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 font-medium">
                                {tc.passed ? (
                                  <CheckCircle2 className="h-4 w-4 text-[var(--status-success-text)] shrink-0" />
                                ) : (
                                  <XCircle className="h-4 w-4 text-[var(--status-error-text)] shrink-0" />
                                )}
                                <span className="text-[var(--text-primary)]">
                                  {tc.name}
                                </span>
                              </div>
                              <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                                {tc.durationMs}ms
                              </span>
                            </div>
                            {tc.error && (
                              <pre className="font-mono text-[11.5px] text-[var(--status-error-text)] whitespace-pre-wrap pl-6 m-0">
                                {tc.error}
                              </pre>
                            )}
                          </div>
                        ))}
                      </div>

                      {/* Mandatory Tests */}
                      <div className="space-y-1.5">
                        <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                          Mandatory Tests ({execResult.summary.mandatoryPassed}/
                          {execResult.summary.mandatoryTotal})
                        </div>
                        {execResult.mandatoryResults.map((tc) => (
                          <div
                            key={tc.id}
                            className="rounded-md border p-2.5 space-y-1"
                            style={{
                              backgroundColor: tc.passed
                                ? 'var(--status-success-bg)'
                                : 'var(--status-error-bg)',
                              borderColor: tc.passed
                                ? 'var(--status-success-border)'
                                : 'var(--status-error-border)',
                            }}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 font-medium">
                                {tc.passed ? (
                                  <CheckCircle2 className="h-4 w-4 text-[var(--status-success-text)] shrink-0" />
                                ) : (
                                  <XCircle className="h-4 w-4 text-[var(--status-error-text)] shrink-0" />
                                )}
                                <span className="text-[var(--text-primary)]">
                                  {tc.name}
                                </span>
                              </div>
                              <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                                {tc.durationMs}ms
                              </span>
                            </div>
                            {tc.error && (
                              <pre className="font-mono text-[11.5px] text-[var(--status-error-text)] whitespace-pre-wrap pl-6 m-0">
                                {tc.error}
                              </pre>
                            )}
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Sticky Bottom Action Bar (52px) */}
      <footer
        className="h-[52px] shrink-0 relative z-20 flex items-center justify-between gap-2 border-t px-3 sm:px-4 select-none"
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex items-center gap-1.5 font-mono text-[11.5px] min-w-0">
          {draftStatus === 'saving' && (
            <span className="truncate text-[var(--text-muted)]">
              Saving draft...
            </span>
          )}
          {draftStatus === 'saved' && (
            <span className="truncate text-[var(--status-success-text)]">
              ● Draft saved in SQLite
            </span>
          )}
          {draftStatus === 'dirty' && (
            <span className="truncate text-[var(--accent-nav)]">
              ● Unsaved edits...
            </span>
          )}
          {draftStatus === 'starter' && (
            <span className="truncate text-[var(--text-muted)]">
              Starter code
            </span>
          )}
          {draftStatus === 'error' && (
            <button
              type="button"
              onClick={() => void flushDraftSave(lesson.id, exercise.id)}
              className="truncate text-[var(--status-error-text)] underline cursor-pointer"
            >
              Save error — Retry
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={isExecuting}
            onClick={() => void runExecution(lesson, exercise, 'test')}
            className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-[12.5px] font-medium cursor-pointer transition-colors disabled:opacity-50 hover:bg-[var(--bg-hover)]"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            <FlaskConical className="h-3.5 w-3.5 text-[var(--accent-nav)]" />
            <span>Run Tests</span>
          </button>

          <button
            type="button"
            disabled={isExecuting}
            onClick={() => void runExecution(lesson, exercise, 'run')}
            className="inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-[12.5px] font-semibold cursor-pointer transition-colors disabled:opacity-60"
            style={{
              backgroundColor: 'var(--accent-run-bg)',
              color: 'var(--accent-run-text)',
            }}
          >
            {isExecuting ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Running...</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Run Code</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => void markStudiedAndNext()}
            className="hidden sm:inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-[12px] font-medium cursor-pointer hover:bg-[var(--bg-hover)]"
            style={{
              borderColor: 'var(--border-strong)',
              color: 'var(--text-secondary)',
            }}
            title="Đánh dấu đã học và chuyển bài tiếp theo"
          >
            <span>Mark Studied &amp; Next</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </footer>
    </div>
  );
}
