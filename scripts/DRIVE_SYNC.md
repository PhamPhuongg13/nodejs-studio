# Drive lesson sync

The lesson Markdown lives in `curriculum/articles/<module>/<lesson_id>.md`. The renderer uses the Drive manifest's lesson ID and module, while the JSON lesson remains the source for video, Code, Quiz, runtime metadata, and progress keys.

The sync script consumes a private Drive export and its current manifest. It copies only rows marked `complete`, refuses duplicate IDs, unsafe paths, missing files, and empty files, and leaves identical files untouched. It does not call Drive APIs, alter the manifest, or change JSON lesson data. Export/download with the user's authenticated Drive connection first; keep the export private and do not add credentials to the repository.

```sh
node scripts/sync-drive-lessons.mjs \
  --source-dir /path/to/private-drive-export \
  --manifest /path/to/private-drive-export/manifest.csv
```

The source export must preserve the manifest-relative layout, for example `00-js-backend-foundations/js-event-loop-promises.md`. The script performs a complete preflight before writing and uses per-file atomic replacement. Run `npm run build` after syncing to confirm Vite discovers the Markdown articles.
