import fs from 'node:fs';
import path from 'node:path';

export interface StandardsBlock {
  type: 'paragraph' | 'ul' | 'ol';
  text?: string;
  items?: string[];
}

export interface StandardsSection {
  id: string;
  heading: string;
  blocks: StandardsBlock[];
}

export interface EditorialStandardsDoc {
  title: string;
  intro: string[];
  sections: StandardsSection[];
  sourcePath: string;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function parseBlocks(lines: string[]): StandardsBlock[] {
  const blocks: StandardsBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) {
      i += 1;
      continue;
    }

    if (/^-\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length) {
        const cur = lines[i];
        if (/^-\s+/.test(cur.trim())) {
          items.push(cur.trim().replace(/^-\s+/, ''));
          i += 1;
        } else if (/^\s{2,}\S/.test(cur) && items.length > 0) {
          items[items.length - 1] = `${items[items.length - 1]} ${cur.trim()}`;
          i += 1;
        } else {
          break;
        }
      }
      blocks.push({ type: 'ul', items });
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length) {
        const cur = lines[i];
        if (/^\d+\.\s+/.test(cur.trim())) {
          items.push(cur.trim().replace(/^\d+\.\s+/, ''));
          i += 1;
        } else if (/^\s{2,}\S/.test(cur) && items.length > 0) {
          items[items.length - 1] = `${items[items.length - 1]} ${cur.trim()}`;
          i += 1;
        } else {
          break;
        }
      }
      blocks.push({ type: 'ol', items });
      continue;
    }

    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^-\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    if (paraLines.length > 0) {
      blocks.push({ type: 'paragraph', text: paraLines.join(' ') });
    }
  }

  return blocks;
}

/**
 * Loads and parses ../EDITORIAL-STANDARDS.md directly at build time
 * so /standards/ always stays strictly synchronized with the newsroom's binding charter.
 */
export function loadEditorialStandards(): EditorialStandardsDoc {
  const standardsPath = path.resolve(process.cwd(), '..', 'EDITORIAL-STANDARDS.md');
  const raw = fs.readFileSync(standardsPath, 'utf8').replace(/\r\n/g, '\n');
  const lines = raw.split('\n');

  let title = 'KCXU 92.7 FM News: Editorial Standards';
  const introLines: string[] = [];
  const sections: StandardsSection[] = [];

  let currentHeading: string | null = null;
  let currentLines: string[] = [];

  for (const line of lines) {
    if (line.startsWith('# ')) {
      title = line.slice(2).trim();
      continue;
    }
    if (line.startsWith('## ')) {
      if (currentHeading) {
        sections.push({
          id: slugify(currentHeading),
          heading: currentHeading,
          blocks: parseBlocks(currentLines),
        });
      }
      currentHeading = line.slice(3).trim();
      currentLines = [];
      continue;
    }
    if (!currentHeading) {
      introLines.push(line);
    } else {
      currentLines.push(line);
    }
  }

  if (currentHeading) {
    sections.push({
      id: slugify(currentHeading),
      heading: currentHeading,
      blocks: parseBlocks(currentLines),
    });
  }

  const intro = parseBlocks(introLines)
    .filter((b) => b.type === 'paragraph' && b.text)
    .map((b) => b.text as string);

  return {
    title,
    intro,
    sections,
    sourcePath: '../EDITORIAL-STANDARDS.md',
  };
}

/**
 * Escapes HTML and converts inline URLs, emails, and `code` spans to safe HTML links/code.
 */
export function renderStandardsInline(text: string): string {
  const escaped = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  return escaped
    .replace(
      /`([^`]+)`/g,
      '<code class="rounded-sm bg-subtle px-1.5 py-0.5 font-mono text-[0.85em] text-ink">$1</code>'
    )
    .replace(
      /(https:\/\/[^\s)]+)/g,
      '<a href="$1" target="_blank" rel="noopener noreferrer" class="underline decoration-signal underline-offset-2 text-ink hover:text-signal">$1 ↗</a>'
    )
    .replace(
      /\b([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})\b/g,
      '<a href="mailto:$1" class="underline decoration-signal underline-offset-2 text-ink hover:text-signal">$1</a>'
    );
}
