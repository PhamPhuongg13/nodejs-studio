import {
  AlertCircle,
  Award,
  CheckCircle2,
  Loader2,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {
  getRequiredQuizScore,
  type LessonPublic,
  type QuizAnswerValue,
  type QuizQuestionType,
} from '@nodejs-studio/shared';
import { useStudioStore } from '../../store/useStudioStore.ts';
import { CodeBlock } from '../common/CodeBlock.tsx';

const EMPTY_ANSWERS: Record<string, QuizAnswerValue> = {};

interface QuizTabProps {
  lesson: LessonPublic;
}

const QUESTION_TYPE_LABELS: Record<QuizQuestionType, string> = {
  'multiple-choice': 'Single Choice',
  'multiple-answer': 'Multiple Answers',
  'predict-output': 'Predict Output',
  debugging: 'Debugging',
  scenario: 'Backend Scenario',
};

export function QuizTab({ lesson }: QuizTabProps) {
  const progress = useStudioStore((s) => s.progress?.lessons[lesson.id]);
  const answers =
    useStudioStore((s) => s.quizAnswersByLesson[lesson.id]) ?? EMPTY_ANSWERS;
  const result = useStudioStore(
    (s) => s.quizResultByLesson[lesson.id] ?? null,
  );
  const submitting = useStudioStore((s) =>
    Boolean(s.quizSubmittingByLesson[lesson.id]),
  );
  const setQuizAnswer = useStudioStore((s) => s.setQuizAnswer);
  const submitQuiz = useStudioStore((s) => s.submitQuiz);
  const retryQuiz = useStudioStore((s) => s.retryQuiz);

  const requiredScore = getRequiredQuizScore(lesson.importance);
  const thresholdLabel =
    requiredScore !== null
      ? `${lesson.importance} Mastery yêu cầu Quiz ≥ ${requiredScore}% + Pass Mandatory Tests`
      : `${lesson.importance} khuyến nghị đạt Quiz ≥ 60%`;

  const answeredCount = lesson.quiz.filter((q) => {
    const val = answers[q.id];
    if (Array.isArray(val)) return val.length > 0;
    return typeof val === 'string' && val.length > 0;
  }).length;

  const allAnswered = answeredCount === lesson.quiz.length;
  const resultMap = new Map(
    result?.results.map((r) => [r.questionId, r]) ?? [],
  );

  function toggleMultiOption(questionId: string, optionId: string) {
    const prev = answers[questionId];
    const current = Array.isArray(prev) ? prev : [];
    const exists = current.includes(optionId);
    const next = exists
      ? current.filter((id) => id !== optionId)
      : [...current, optionId];
    setQuizAnswer(lesson.id, questionId, next);
  }

  return (
    <div className="h-full flex flex-col min-h-0">
      <div className="studio-scroll flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
        {/* Top Mastery Rule Bar */}
        <div
          className="rounded-lg border p-3.5 flex flex-wrap items-center justify-between gap-2"
          style={{
            backgroundColor: 'var(--bg-surface-subtle)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-center gap-2 text-[12.5px]">
            <ShieldCheck className="h-4 w-4 text-[var(--accent-nav)] shrink-0" />
            <span className="font-medium text-[var(--text-primary)]">
              {thresholdLabel}
            </span>
          </div>

          <div className="flex items-center gap-2 font-mono text-[11.5px]">
            {progress?.bestQuizScore !== null &&
            progress?.bestQuizScore !== undefined ? (
              <span
                className="rounded px-2 py-0.5 font-semibold"
                style={{
                  backgroundColor: progress.quizPassed
                    ? 'var(--status-success-bg)'
                    : 'var(--status-warning-bg)',
                  color: progress.quizPassed
                    ? 'var(--status-success-text)'
                    : 'var(--status-warning-text)',
                }}
              >
                Best: {progress.bestQuizScore}%
              </span>
            ) : (
              <span className="text-[var(--text-muted)]">
                {lesson.quiz.length} câu hỏi
              </span>
            )}
          </div>
        </div>

        {/* Quiz Result Summary Banner */}
        {result && (
          <div
            className="rounded-xl border p-4 space-y-2.5"
            style={{
              backgroundColor: result.passed
                ? 'var(--status-success-bg)'
                : 'var(--status-error-bg)',
              borderColor: result.passed
                ? 'var(--status-success-border)'
                : 'var(--status-error-border)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {result.passed ? (
                  <Award className="h-5 w-5 text-[var(--status-success-text)]" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-[var(--status-error-text)]" />
                )}
                <span className="text-[15px] font-bold text-[var(--text-primary)]">
                  Kết quả: {result.score}% ({result.correctCount}/
                  {result.totalQuestions} câu đúng)
                </span>
              </div>

              <span
                className="rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: result.mastered
                    ? 'var(--status-success-border)'
                    : 'var(--border-strong)',
                  color: result.mastered
                    ? 'var(--status-success-text)'
                    : 'var(--text-primary)',
                }}
              >
                {result.mastered
                  ? 'MASTERED ✓'
                  : result.passed
                    ? result.mandatoryTestsPassed
                      ? 'QUIZ PASSED'
                      : 'QUIZ PASSED (CẦN PASS CODE TESTS)'
                    : `CHƯA ĐẠT (CẦN ≥ ${result.requiredScore ?? 60}%)`}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 text-[12.5px] text-[var(--text-secondary)]">
              <span>
                Trạng thái bài học:{' '}
                <strong className="font-mono text-[var(--text-primary)]">
                  {result.status}
                </strong>{' '}
                · Điểm cao nhất:{' '}
                <strong className="font-mono text-[var(--text-primary)]">
                  {result.bestQuizScore}%
                </strong>
              </span>

              <button
                type="button"
                onClick={() => retryQuiz(lesson.id)}
                className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[12px] font-semibold cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Retry Quiz</span>
              </button>
            </div>
          </div>
        )}

        {/* Questions List */}
        <div className="space-y-4">
          {lesson.quiz.map((q, idx) => {
            const qRes = resultMap.get(q.id);
            const userVal = answers[q.id];
            const isMulti = q.type === 'multiple-answer';
            const selectedSet = new Set(
              Array.isArray(userVal)
                ? userVal
                : typeof userVal === 'string'
                  ? [userVal]
                  : [],
            );
            const correctSet = new Set(
              qRes
                ? Array.isArray(qRes.correctAnswer)
                  ? qRes.correctAnswer
                  : [qRes.correctAnswer]
                : [],
            );

            return (
              <fieldset
                key={q.id}
                disabled={Boolean(result)}
                className="rounded-lg border p-4 space-y-3"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: qRes
                    ? qRes.isCorrect
                      ? 'var(--status-success-border)'
                      : 'var(--status-error-border)'
                    : 'var(--border-subtle)',
                }}
              >
                {/* Question Header */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-semibold text-[var(--accent-nav)]">
                      CÂU {idx + 1}
                    </span>
                    <span
                      className="rounded px-1.5 py-0.5 font-mono text-[10.5px]"
                      style={{
                        backgroundColor: 'var(--bg-surface-muted)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {QUESTION_TYPE_LABELS[q.type]}
                    </span>
                    <span className="font-mono text-[10.5px] uppercase text-[var(--text-muted)]">
                      · {q.difficulty}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-[var(--text-muted)]">
                    {q.testedConcept}
                  </span>
                </div>

                <legend className="text-[14.5px] font-semibold leading-[1.5] text-[var(--text-primary)]">
                  {q.question}
                </legend>

                {isMulti && !result && (
                  <p className="text-[12px] text-[var(--accent-nav)]">
                    Chọn tất cả các đáp án đúng (Multiple Answer).
                  </p>
                )}

                {q.codeSnippet && (
                  <CodeBlock
                    headerLabel="SNIPPET"
                    language="javascript"
                    code={q.codeSnippet}
                  />
                )}

                {/* Options */}
                <div className="space-y-2">
                  {q.options.map((opt) => {
                    const checked = selectedSet.has(opt.id);
                    const isCorrectOpt = qRes ? correctSet.has(opt.id) : false;

                    let borderColor = checked
                      ? 'var(--accent-nav)'
                      : 'var(--border-subtle)';
                    let bgColor = checked
                      ? 'var(--accent-nav-subtle)'
                      : 'var(--bg-surface-subtle)';

                    if (qRes) {
                      if (isCorrectOpt) {
                        borderColor = 'var(--status-success-border)';
                        bgColor = 'var(--status-success-bg)';
                      } else if (checked && !isCorrectOpt) {
                        borderColor = 'var(--status-error-border)';
                        bgColor = 'var(--status-error-bg)';
                      }
                    }

                    return (
                      <label
                        key={opt.id}
                        className={`flex items-start gap-2.5 rounded-lg border p-3 text-[13.5px] transition-colors ${
                          result ? 'cursor-default' : 'cursor-pointer'
                        }`}
                        style={{
                          backgroundColor: bgColor,
                          borderColor,
                        }}
                      >
                        <input
                          type={isMulti ? 'checkbox' : 'radio'}
                          name={`quiz-${lesson.id}-${q.id}`}
                          value={opt.id}
                          checked={checked}
                          disabled={Boolean(result)}
                          onChange={() => {
                            if (isMulti) {
                              toggleMultiOption(q.id, opt.id);
                            } else {
                              setQuizAnswer(lesson.id, q.id, opt.id);
                            }
                          }}
                          className="mt-1 shrink-0 accent-[#2563eb]"
                        />
                        <span className="flex-1 leading-[1.5] text-[var(--text-primary)]">
                          <strong className="font-mono uppercase mr-1.5 text-[12px] text-[var(--text-muted)]">
                            {opt.id}.
                          </strong>
                          {opt.text}
                        </span>
                        {qRes && isCorrectOpt && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--status-success-text)] mt-0.5" />
                        )}
                        {qRes && checked && !isCorrectOpt && (
                          <XCircle className="h-4 w-4 shrink-0 text-[var(--status-error-text)] mt-0.5" />
                        )}
                      </label>
                    );
                  })}
                </div>

                {/* Explanation & Misconception Feedback */}
                {qRes && (
                  <div
                    className="rounded-md border p-3 space-y-1.5 text-[12.5px]"
                    style={{
                      backgroundColor: 'var(--bg-surface-subtle)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <div
                      className="font-semibold"
                      style={{
                        color: qRes.isCorrect
                          ? 'var(--status-success-text)'
                          : 'var(--status-error-text)',
                      }}
                    >
                      {qRes.isCorrect ? 'Chính xác ✓' : 'Chưa chính xác ✗'}
                    </div>
                    <p className="leading-[1.6] text-[var(--text-primary)]">
                      {qRes.explanation}
                    </p>
                    {qRes.misconceptionNote && (
                      <p className="leading-[1.55] text-[var(--status-warning-text)]">
                        <strong>Lưu ý hiểu nhầm thường gặp:</strong>{' '}
                        {qRes.misconceptionNote}
                      </p>
                    )}
                  </div>
                )}
              </fieldset>
            );
          })}
        </div>
      </div>

      {/* Sticky Quiz Submit Footer */}
      <footer
        className="h-[52px] shrink-0 flex items-center justify-between gap-2 border-t px-4 select-none"
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <span className="font-mono text-[12px] tabular-nums text-[var(--text-muted)]">
          Đã trả lời {answeredCount}/{lesson.quiz.length} câu
        </span>

        {result ? (
          <button
            type="button"
            onClick={() => retryQuiz(lesson.id)}
            className="inline-flex items-center gap-1.5 rounded-md border px-3.5 py-1.5 text-[12.5px] font-semibold cursor-pointer hover:bg-[var(--bg-hover)]"
            style={{
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Retry Quiz</span>
          </button>
        ) : (
          <button
            type="button"
            disabled={!allAnswered || submitting}
            onClick={() => void submitQuiz(lesson.id)}
            className="inline-flex items-center gap-1.5 rounded-md px-4 py-1.5 text-[12.5px] font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              backgroundColor: 'var(--accent-run-bg)',
              color: 'var(--accent-run-text)',
            }}
          >
            {submitting ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Đang chấm điểm...</span>
              </>
            ) : (
              <span>Submit Quiz</span>
            )}
          </button>
        )}
      </footer>
    </div>
  );
}
