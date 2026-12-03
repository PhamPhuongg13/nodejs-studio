import { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Globe,
  Play,
  ShieldCheck,
  Subtitles,
  User,
  VideoOff,
} from 'lucide-react';
import type { LessonPublic } from '@nodejs-studio/shared';
import { useStudioStore } from '../../store/useStudioStore.ts';
import { formatDurationSeconds } from '../../lib/curriculumUtils.ts';

interface VideoTabProps {
  lesson: LessonPublic;
}

const LANGUAGE_LABELS: Record<string, string> = {
  vi: 'Tiếng Việt (VI)',
  en: 'English (EN)',
  hi: 'Hindi (HI)',
};

export function VideoTab({ lesson }: VideoTabProps) {
  const progress = useStudioStore((s) => s.progress?.lessons[lesson.id]);
  const toggleVideoWatched = useStudioStore((s) => s.toggleVideoWatched);

  const [seekSeconds, setSeekSeconds] = useState<number | undefined>(
    lesson.video?.startSeconds,
  );
  const [autoplay, setAutoplay] = useState(false);
  const [embedFallback, setEmbedFallback] = useState(false);

  const video = lesson.video;
  const watched = progress?.videoWatched ?? false;

  if (!video) {
    return (
      <div className="studio-scroll h-full overflow-y-auto p-4 sm:p-5">
        <div className="rounded-lg border p-4 space-y-2" style={{ backgroundColor: 'var(--bg-surface-subtle)', borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center gap-2 text-[var(--text-primary)]">
            <VideoOff className="h-4 w-4" />
            <h2 className="text-[15px] font-semibold">Video đang được cập nhật (VIDEO_PENDING)</h2>
          </div>
          <p className="text-[13px] leading-[1.6] text-[var(--text-secondary)]">{lesson.videoSelectionReason}</p>
        </div>
      </div>
    );
  }

  const embedParams = new URLSearchParams({
    rel: '0',
    modestbranding: '1',
  });
  if (seekSeconds !== undefined) {
    embedParams.set('start', String(seekSeconds));
  }
  if (video.endSeconds !== undefined) {
    embedParams.set('end', String(video.endSeconds));
  }
  if (autoplay) {
    embedParams.set('autoplay', '1');
  }

  const embedUrl = `https://www.youtube-nocookie.com/embed/${video.videoId}?${embedParams.toString()}`;
  const externalUrl =
    seekSeconds !== undefined
      ? `https://www.youtube.com/watch?v=${video.videoId}&t=${seekSeconds}s`
      : video.url;

  const subtitlesLabel = Array.isArray(video.subtitlesAvailable)
    ? `Phụ đề: ${video.subtitlesAvailable.join(', ').toUpperCase()}`
    : video.subtitlesAvailable
      ? 'Có phụ đề (CC)'
      : 'Không rõ phụ đề';

  return (
    <div className="studio-scroll h-full overflow-y-auto p-4 sm:p-5 space-y-4">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            VIDEO WALKTHROUGH
          </span>
          <h2 className="text-[15px] font-semibold text-[var(--text-primary)] mt-0.5">
            {video.title}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setEmbedFallback((v) => !v)}
            className="rounded-md border px-2.5 py-1 text-[12px] font-medium cursor-pointer hover:bg-[var(--bg-hover)]"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            {embedFallback ? 'Hiện Player' : 'Chế độ Fallback'}
          </button>
          <a
            href={externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[12px] font-medium hover:border-[var(--accent-nav)]"
            style={{
              backgroundColor: 'var(--bg-surface-subtle)',
              borderColor: 'var(--border-strong)',
              color: 'var(--accent-nav)',
            }}
          >
            <span>Open on YouTube</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

      {/* 16:9 YouTube Container */}
      <div
        className="relative aspect-video w-full overflow-hidden rounded-xl border"
        style={{
          backgroundColor: '#0b1120',
          borderColor: 'var(--border-subtle)',
        }}
      >
        {embedFallback ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-[#f1f5f9] space-y-3">
            <VideoOff className="h-8 w-8 text-[#94a3b8]" />
            <div className="max-w-md space-y-1">
              <p className="text-[14px] font-semibold">{video.title}</p>
              <p className="text-[12.5px] text-[#94a3b8]">
                Nếu mạng nội bộ chặn YouTube embed hoặc đang học offline, bạn có
                thể mở trực tiếp video trên YouTube ở tab mới.
              </p>
            </div>
            <a
              href={externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-[12.5px] font-semibold"
              style={{
                backgroundColor: '#047857',
                color: '#ffffff',
              }}
            >
              <span>Watch on YouTube</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        ) : (
          <iframe
            key={embedUrl}
            src={embedUrl}
            title={video.title}
            className="h-full w-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        )}
      </div>

      {/* Mark Watched Action Bar */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3"
        style={{
          backgroundColor: 'var(--bg-surface-subtle)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="text-[12.5px] text-[var(--text-secondary)]">
          {video.startSeconds !== undefined && (
            <span>
              Đoạn khuyến nghị:{' '}
              <strong className="font-mono text-[var(--text-primary)]">
                {formatDurationSeconds(video.startSeconds)}
                {video.endSeconds !== undefined
                  ? ` – ${formatDurationSeconds(video.endSeconds)}`
                  : ''}
              </strong>
            </span>
          )}
          {video.startSeconds === undefined && (
            <span>Đánh dấu đã xem video sau khi hoàn tất walkthrough.</span>
          )}
        </div>

        <button
          type="button"
          onClick={() => void toggleVideoWatched(lesson.id)}
          aria-pressed={watched}
          className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-[12.5px] font-semibold cursor-pointer transition-colors"
          style={{
            backgroundColor: watched
              ? 'var(--status-success-bg)'
              : 'var(--bg-canvas)',
            borderColor: watched
              ? 'var(--status-success-border)'
              : 'var(--border-strong)',
            color: watched
              ? 'var(--status-success-text)'
              : 'var(--text-primary)',
          }}
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>{watched ? 'Đã xem Video ✓' : 'Mark video watched'}</span>
        </button>
      </div>

      {/* Chapter Timestamp Chips */}
      {video.chapters && video.chapters.length > 0 && (
        <div className="space-y-2">
          <div className="text-[11.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Mốc thời gian trọng tâm (Chapters)
          </div>
          <div className="flex flex-wrap gap-1.5">
            {video.chapters.map((ch, idx) => {
              const isSelected = seekSeconds === ch.timestampSeconds;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setSeekSeconds(ch.timestampSeconds);
                    setAutoplay(true);
                    setEmbedFallback(false);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[12px] font-medium cursor-pointer hover:border-[var(--accent-nav)]"
                  style={{
                    backgroundColor: isSelected
                      ? 'var(--accent-nav-subtle)'
                      : 'var(--bg-surface-subtle)',
                    borderColor: isSelected
                      ? 'var(--accent-nav)'
                      : 'var(--border-subtle)',
                    color: isSelected
                      ? 'var(--accent-nav)'
                      : 'var(--text-primary)',
                  }}
                >
                  <Play className="h-3 w-3" />
                  <span className="font-mono">
                    {formatDurationSeconds(ch.timestampSeconds)}
                  </span>
                  <span>— {ch.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Metadata Grid */}
      <div
        className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 rounded-lg border p-3.5 text-[12.5px]"
        style={{
          backgroundColor: 'var(--bg-surface-subtle)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex items-center gap-2">
          <User className="h-3.5 w-3.5 text-[var(--text-muted)] shrink-0" />
          <div className="min-w-0">
            <div className="text-[10.5px] uppercase text-[var(--text-muted)]">
              Instructor
            </div>
            <div className="truncate font-medium text-[var(--text-primary)]">
              {video.instructor}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Clock className="h-3.5 w-3.5 text-[var(--text-muted)] shrink-0" />
          <div>
            <div className="text-[10.5px] uppercase text-[var(--text-muted)]">
              Duration
            </div>
            <div className="font-mono font-medium text-[var(--text-primary)]">
              {video.duration}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Calendar className="h-3.5 w-3.5 text-[var(--text-muted)] shrink-0" />
          <div>
            <div className="text-[10.5px] uppercase text-[var(--text-muted)]">
              Published
            </div>
            <div className="font-mono font-medium text-[var(--text-primary)]">
              {video.publishedAt}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Globe className="h-3.5 w-3.5 text-[var(--text-muted)] shrink-0" />
          <div>
            <div className="text-[10.5px] uppercase text-[var(--text-muted)]">
              Language
            </div>
            <div className="font-medium text-[var(--text-primary)]">
              {LANGUAGE_LABELS[video.language.toLowerCase()] ??
                video.language.toUpperCase()}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Subtitles className="h-3.5 w-3.5 text-[var(--text-muted)] shrink-0" />
          <div className="min-w-0">
            <div className="text-[10.5px] uppercase text-[var(--text-muted)]">
              Subtitles
            </div>
            <div className="truncate font-medium text-[var(--text-primary)]">
              {subtitlesLabel}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <ShieldCheck className="h-3.5 w-3.5 text-[var(--status-success-text)] shrink-0" />
          <div className="min-w-0">
            <div className="text-[10.5px] uppercase text-[var(--text-muted)]">
              Verification
            </div>
            <div className="truncate font-mono text-[11px] font-medium text-[var(--text-primary)]">
              {video.verificationLevel}
            </div>
          </div>
        </div>
      </div>

      {/* Video Selection Rationale */}
      <div
        className="rounded-lg border p-3.5 space-y-1.5"
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Lý do chọn video này (Selection Rationale)
        </div>
        <p className="text-[13px] leading-[1.6] text-[var(--text-secondary)]">
          {lesson.videoSelectionReason}
        </p>
        {video.selectionReason &&
          video.selectionReason !== lesson.videoSelectionReason && (
            <p className="text-[12.5px] leading-[1.55] text-[var(--text-muted)]">
              {video.selectionReason}
            </p>
          )}
      </div>
    </div>
  );
}
