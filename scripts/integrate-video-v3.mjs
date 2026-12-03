import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const mapping = JSON.parse(fs.readFileSync(path.join(root, 'research/video-selection-v3/VIDEO_MAPPING_V3.json'), 'utf8'));
const primary = JSON.parse(fs.readFileSync(path.join(root, 'research/video-selection-v3/PRIMARY_COURSES.json'), 'utf8'));
const courses = new Map(primary.courses.map((course) => [course.courseId, course]));
const moduleRoot = path.join(root, 'curriculum/modules');
const files = fs.readdirSync(moduleRoot).flatMap((moduleId) => {
  const dir = path.join(moduleRoot, moduleId);
  return fs.statSync(dir).isDirectory()
    ? fs.readdirSync(dir).filter((name) => name.endsWith('.json')).map((name) => path.join(dir, name))
    : [];
}).sort();
const lessons = files.map((file) => ({ file, lesson: JSON.parse(fs.readFileSync(file, 'utf8')) }));
const rows = new Map();
for (const row of mapping.lessons) {
  if (rows.has(row.lessonId)) throw new Error(`Duplicate mapping: ${row.lessonId}`);
  rows.set(row.lessonId, row);
}
if (lessons.length !== 218 || rows.size !== 218) throw new Error('Expected exactly 218 lesson files and mapping rows');

const duration = (seconds) => {
  const minutes = Math.ceil(seconds / 60);
  return minutes >= 60
    ? `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, '0')}m`
    : `${minutes}m`;
};
const versionNote = 'Lưu ý phiên bản: video quay trên phiên bản cũ hơn; đối chiếu cú pháp mới trong phần Learn.';
const audioNote = 'Verified English original audio (defaultAudio=en-US.4, audioIsDefault=true).';
const migrationNote = 'ace-sysdesign-2026 ch.20-21 covers adjacent DB scaling, read replicas & replication lag; this lesson expands on Expand-Migrate-Contract schema migrations.';

// Preflight every row before writing any file.
for (const { lesson, file } of lessons) {
  const row = rows.get(lesson.id);
  if (!row || row.moduleId !== lesson.moduleId || path.basename(file) !== `${lesson.id}.json`) {
    throw new Error(`Missing or mismatched mapping: ${lesson.id}`);
  }
  if (row.verificationStatus === 'VIDEO_PENDING') {
    if (row.videoId !== null || row.videoUrl !== null) throw new Error(`Pending row has video: ${lesson.id}`);
    continue;
  }
  const course = row.courseId ? courses.get(row.courseId) : null;
  if (row.verificationStatus !== 'VERIFIED' || (row.courseId && !course) ||
    !/^[A-Za-z0-9_-]{11}$/.test(row.videoId ?? '') ||
    new URL(row.videoUrl).searchParams.get('v') !== row.videoId ||
    !row.instructor || !row.spokenLanguage || !row.publicationDate || !row.selectionReason ||
    (course && course.videoId !== row.videoId) ||
    (row.startSeconds !== null && (!Number.isInteger(row.startSeconds) || row.startSeconds < 0)) ||
    (row.endSeconds !== null && (!Number.isInteger(row.endSeconds) || row.endSeconds <= (row.startSeconds ?? 0)))) {
    throw new Error(`Invalid verified mapping: ${lesson.id}`);
  }
}

let verified = 0;
let pending = 0;
for (const { file, lesson } of lessons) {
  const row = rows.get(lesson.id);
  if (row.verificationStatus === 'VIDEO_PENDING') {
    lesson.video = null;
    lesson.videoStatus = 'VIDEO_PENDING';
    lesson.videoSelectionReason = 'Chưa xác minh được video tiếng Anh hoặc tiếng Việt phù hợp cho bài học này. Video đang được cập nhật (VIDEO_PENDING).';
    pending++;
  } else {
    const course = row.courseId ? courses.get(row.courseId) : null;
    const sameVideo = lesson.video?.videoId === row.videoId;
    const title = course?.courseTitle ?? (sameVideo ? lesson.video.title : null) ??
      row.selectionReason.match(/\(([^()]*)\)\.?$/)?.[1] ?? row.lessonTitle;
    let reason = row.selectionReason;
    if (row.videoId === 'IWF_fXIX31A') reason += ` ${audioNote}`;
    if (lesson.id === 'prod-deploy-zero-downtime-migrations') reason += ` ${migrationNote}`;
    if (row.videoId === 'RebA5J-rlwg' || Number(row.publicationDate.slice(0, 4)) < 2024) reason += ` ${versionNote}`;
    const seconds = row.startSeconds !== null && row.endSeconds !== null
      ? row.endSeconds - row.startSeconds
      : course?.durationSeconds;
    lesson.video = {
      videoId: row.videoId,
      url: row.videoUrl,
      title,
      instructor: row.instructor,
      publishedAt: row.publicationDate,
      duration: seconds ? duration(seconds) : sameVideo ? lesson.video.duration : 'Chưa xác minh',
      language: row.spokenLanguage,
      subtitlesAvailable: true,
      ...(row.startSeconds !== null ? { startSeconds: row.startSeconds } : {}),
      ...(row.endSeconds !== null ? { endSeconds: row.endSeconds } : {}),
      verificationLevel: sameVideo && lesson.video.verificationLevel === 'TRANSCRIPT_VERIFIED'
        ? 'TRANSCRIPT_VERIFIED' : 'DESCRIPTION_VERIFIED',
      selectionReason: reason,
    };
    lesson.videoStatus = 'VERIFIED';
    lesson.videoSelectionReason = reason;
    verified++;
  }
  const output = `${JSON.stringify(lesson, null, 2)}\n`;
  if (fs.readFileSync(file, 'utf8') !== output) fs.writeFileSync(file, output);
}
console.log(`Integrated ${verified} VERIFIED and ${pending} VIDEO_PENDING lessons (${lessons.length} total).`);
