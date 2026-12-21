import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('public artifact privacy', () => {
  it('contains no learner answers or notes in the public search index', () => {
    const index = readFileSync('public/search-index.json', 'utf8');
    expect(index).not.toContain('answer_markdown');
    expect(index).not.toContain('private_answer');
    expect(index).not.toContain('note_markdown');
  });

  it('keeps guest learning state out of browser persistence', () => {
    const studyFlow = readFileSync('src/components/StudyFlow.tsx', 'utf8');
    expect(studyFlow).not.toMatch(/localStorage|sessionStorage|indexedDB/);
  });

  it('does not publish live Cloudflare binding IDs or OAuth secrets', () => {
    const config = readFileSync('cloudflare.config.ts', 'utf8');
    const ids = config.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g) ?? [];
    expect(ids).toEqual(['00000000-0000-4000-8000-000000000000']);
    expect(config).not.toMatch(/secret\((?!\))/);
  });
});
