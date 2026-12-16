import { existsSync } from 'fs';
import { readdir, readFile } from 'fs/promises';
import { basename, dirname, join } from 'path';
import { parse } from 'yaml';

interface SkillFrontmatter {
  name?: unknown;
  description?: unknown;
}

const COMMON_REQUIRED_SECTIONS = ['## When to use'];

const REQUIRED_SECTIONS_BY_SKILL: Record<string, string[]> = {
  'orderly-onboarding': [
    '## Setup mode (start here)',
    '## When to use',
    '## Key Links',
    '## Related Skills',
  ],
  'orderly-sdk': ['## When to use', '## Install', '## Packages and imports', '## Reference'],
};

interface ValidationResult {
  skill: string;
  valid: boolean;
  errors: string[];
}

const SKILLS_DIR = join(import.meta.dirname, '..', 'skills');

async function findSkillFiles(dir: string): Promise<string[]> {
  const files: string[] = [];
  const entries = await readdir(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      const subFiles = await findSkillFiles(fullPath);
      files.push(...subFiles);
    } else if (entry.name === 'SKILL.md') {
      files.push(fullPath);
    }
  }

  return files;
}

function extractFrontmatter(content: string): { frontmatter: string; body: string } | null {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    return null;
  }
  return { frontmatter: match[1], body: match[2] };
}

function extractHeadings(body: string): string[] {
  const headings: string[] = [];
  let inFence = false;

  for (const line of body.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (/^(```|~~~)/.test(trimmed)) {
      inFence = !inFence;
      continue;
    }
    if (!inFence && /^#{1,6}\s+/.test(trimmed)) {
      headings.push(trimmed);
    }
  }

  return headings;
}

function validateLocalReferences(skillPath: string, body: string): string[] {
  const errors: string[] = [];
  const skillDir = dirname(skillPath);
  const refs = new Set<string>();

  const linkPattern = /!?\[[^\]]*\]\(([^)\s]+)(?:\s+["'][^"']*["'])?\)/g;
  for (const match of body.matchAll(linkPattern)) {
    const href = match[1].trim();
    if (
      !href ||
      href.startsWith('#') ||
      href.startsWith('/') ||
      href.startsWith('//') ||
      /^[a-z][a-z0-9+.-]*:/i.test(href)
    ) {
      continue;
    }
    const pathPart = href.split(/[?#]/, 1)[0];
    if (pathPart) {
      refs.add(decodeURIComponent(pathPart));
    }
  }

  const codePattern = /`([^`\n]+)`/g;
  for (const match of body.matchAll(codePattern)) {
    const value = match[1].trim();
    if (
      !value.includes(' ') &&
      (/^(?:\.{1,2}\/)/.test(value) || /^(?:references|assets|scripts)\//.test(value))
    ) {
      refs.add(value);
    }
  }

  for (const ref of refs) {
    if (!existsSync(join(skillDir, ref))) {
      errors.push(`Referenced local file does not exist: ${ref}`);
    }
  }

  return errors;
}

function validateFrontmatter(skillPath: string, content: string): ValidationResult {
  const errors: string[] = [];
  const relativePath = skillPath.replace(SKILLS_DIR, 'skills');
  const directoryName = basename(dirname(skillPath));

  const extracted = extractFrontmatter(content);
  if (!extracted) {
    return {
      skill: relativePath,
      valid: false,
      errors: ['Missing or invalid YAML frontmatter (must be between --- lines)'],
    };
  }

  let parsed: unknown;
  try {
    parsed = parse(extracted.frontmatter);
  } catch (error) {
    return {
      skill: relativePath,
      valid: false,
      errors: [`Invalid YAML in frontmatter: ${(error as Error).message}`],
    };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {
      skill: relativePath,
      valid: false,
      errors: ['Frontmatter must be a YAML mapping with name and description'],
    };
  }

  const frontmatter = parsed as SkillFrontmatter;
  let skillName = '';

  if (!frontmatter.name) {
    errors.push('Missing required field: name');
  } else if (typeof frontmatter.name !== 'string') {
    errors.push('Field "name" must be a string');
  } else if (!/^[a-z0-9-]+$/.test(frontmatter.name)) {
    errors.push('Field "name" must be lowercase with hyphens only (e.g., "my-skill-name")');
  } else {
    skillName = frontmatter.name;
    if (frontmatter.name !== directoryName) {
      errors.push(
        `Field "name" ("${frontmatter.name}") must match its directory name ("${directoryName}")`
      );
    }
  }

  if (frontmatter.description === undefined) {
    errors.push('Missing required field: description');
  } else if (typeof frontmatter.description !== 'string') {
    errors.push('Field "description" must be a string');
  } else if (!frontmatter.description.trim()) {
    errors.push('Field "description" must not be empty');
  } else if (frontmatter.description.length < 10) {
    errors.push('Field "description" should be at least 10 characters');
  } else if (frontmatter.description.length > 200) {
    errors.push('Field "description" should be at most 200 characters');
  }

  if (!extracted.body.trim()) {
    errors.push('Skill has no content after frontmatter');
  } else {
    const headings = extractHeadings(extracted.body);
    if (!headings.some((heading) => /^#\s+/.test(heading))) {
      errors.push('Missing top-level # title in skill body');
    }

    const requiredSections = new Set([
      ...COMMON_REQUIRED_SECTIONS,
      ...(REQUIRED_SECTIONS_BY_SKILL[skillName] ?? []),
    ]);
    for (const section of requiredSections) {
      if (!headings.includes(section)) {
        errors.push(`Missing required section: ${section}`);
      }
    }

    errors.push(...validateLocalReferences(skillPath, extracted.body));
  }

  return {
    skill: relativePath,
    valid: errors.length === 0,
    errors,
  };
}

async function main(): Promise<void> {
  console.log('🔍 Validating Orderly Network Skills...\n');

  const skillFiles = await findSkillFiles(SKILLS_DIR);

  if (skillFiles.length === 0) {
    console.error('❌ No SKILL.md files found in skills directory');
    process.exit(1);
  }

  console.log(`Found ${skillFiles.length} skill(s) to validate\n`);

  const results: ValidationResult[] = [];

  for (const skillFile of skillFiles) {
    const content = await readFile(skillFile, 'utf-8');
    const result = validateFrontmatter(skillFile, content);
    results.push(result);
  }

  let validCount = 0;
  let invalidCount = 0;

  for (const result of results) {
    if (result.valid) {
      console.log(`✅ ${result.skill}`);
      validCount++;
    } else {
      console.log(`❌ ${result.skill}`);
      for (const error of result.errors) {
        console.log(`   - ${error}`);
      }
      invalidCount++;
    }
  }

  console.log(`\n${'='.repeat(50)}`);
  console.log(`\n📊 Results: ${validCount} valid, ${invalidCount} invalid\n`);

  if (invalidCount > 0) {
    process.exit(1);
  }
}

main().catch((error) => {
  console.error('Error during validation:', error);
  process.exit(1);
});
