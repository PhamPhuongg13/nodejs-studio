import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
// @ts-expect-error The scripts tsconfig does not enable JSX for imported UI files.
import { SafeMarkdown } from '../apps/web/src/components/common/SafeMarkdown.tsx';

describe('Learn Markdown presentation', () => {
  it('separates examples, output, diagrams, tables, and summary from further reading', () => {
    const html = renderToStaticMarkup(createElement(SafeMarkdown, { text: [
      '## Ví dụ', '',
      '```js', "console.log('ok')", '```', '',
      '```text', 'ok', '```', '',
      '```diagram', 'A → B', '```', '',
      '| Khai báo | Kết quả |', '| --- | --- |', '| let | TDZ |', '',
      '> Ghi chú', '',
      '## Chốt kiến thức – Ghi vào vở', '', '- Một ý', '',
      '**Đọc thêm:** [MDN](https://developer.mozilla.org/)',
    ].join('\n') }));
    expect(html).toContain('EXAMPLE');
    expect(html).toContain('OUTPUT');
    expect(html).toContain('DIAGRAM');
    expect(html).toContain('<table');
    expect(html).toContain('<blockquote');
    expect(html).toContain('learn-summary');
    expect(html.indexOf('learn-summary')).toBeLessThan(html.indexOf('Đọc thêm'));
    expect(html).toContain('href="https://developer.mozilla.org/"');
  });
});
