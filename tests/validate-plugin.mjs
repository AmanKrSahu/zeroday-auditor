#!/usr/bin/env node
/**
 * ZeroDay Auditor — plugin structure & manifest validator.
 *
 * Cheap, dependency-free smoke test that catches the failure modes that stop a
 * plugin from loading: malformed manifests, skills missing name/description
 * frontmatter, a skill whose `name` doesn't match its directory, referenced
 * resource files that don't exist, and commands/agents without frontmatter.
 *
 * Run:  node tests/validate-plugin.mjs
 * Exits non-zero if any check fails.
 */
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
let failures = 0;
const fail = (msg) => { console.error(`  ✗ ${msg}`); failures++; };
const ok = (msg) => console.log(`  ✓ ${msg}`);

/** Extract the leading `---` YAML frontmatter block (naive line parser — no deps). */
function frontmatter(md) {
  const lines = md.split(/\r?\n/);
  if (lines[0]?.trim() !== '---') return null;
  const end = lines.indexOf('---', 1);
  if (end === -1) return null;
  const obj = {};
  for (const line of lines.slice(1, end)) {
    const m = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (m) obj[m[1]] = m[2].replace(/^["']|["']$/g, '').trim();
  }
  return obj;
}

function checkJson(rel) {
  const p = join(ROOT, rel);
  if (!existsSync(p)) return fail(`${rel} missing`);
  try { JSON.parse(readFileSync(p, 'utf8')); ok(`${rel} is valid JSON`); return JSON.parse(readFileSync(p, 'utf8')); }
  catch (e) { fail(`${rel} is invalid JSON: ${e.message}`); }
}

console.log('== Manifests ==');
const plugin = checkJson('.claude-plugin/plugin.json');
const market = checkJson('.claude-plugin/marketplace.json');
if (plugin && !plugin.name) fail('plugin.json has no "name"');
if (plugin && !plugin.description) fail('plugin.json has no "description"');
if (market && !Array.isArray(market.plugins)) fail('marketplace.json has no "plugins" array');

console.log('\n== Skills ==');
const skillsDir = join(ROOT, 'skills');
const expected = ['zeroday-auditor', 'security-audit', 'performance-audit', 'architecture-review', 'code-quality-review', 'modernization-audit'];
const present = existsSync(skillsDir) ? readdirSync(skillsDir).filter(d => statSync(join(skillsDir, d)).isDirectory()) : [];
for (const name of expected) {
  if (!present.includes(name)) { fail(`expected skill directory "${name}" missing`); continue; }
  const skillMd = join(skillsDir, name, 'SKILL.md');
  if (!existsSync(skillMd)) { fail(`skills/${name}/SKILL.md missing`); continue; }
  const fm = frontmatter(readFileSync(skillMd, 'utf8'));
  if (!fm) { fail(`skills/${name}/SKILL.md has no frontmatter`); continue; }
  if (!fm.name) fail(`skills/${name}: frontmatter missing "name"`);
  else if (fm.name !== name) fail(`skills/${name}: frontmatter name "${fm.name}" != directory "${name}"`);
  if (!fm.description) fail(`skills/${name}: frontmatter missing "description"`);
  else if (fm.description.length < 60) fail(`skills/${name}: description suspiciously short`);
  else ok(`skills/${name}: valid frontmatter (${fm.description.length}-char description)`);
}

console.log('\n== Orchestrator references ==');
for (const ref of ['finding-format.md', 'file-specs.md', 'agent-dispatch.md']) {
  const p = join(skillsDir, 'zeroday-auditor', 'references', ref);
  existsSync(p) ? ok(`references/${ref} present`) : fail(`references/${ref} missing`);
}

console.log('\n== Commands & agents ==');
for (const [dir, kind] of [['commands', 'command'], ['agents', 'agent']]) {
  const d = join(ROOT, dir);
  if (!existsSync(d)) { fail(`${dir}/ missing`); continue; }
  for (const f of readdirSync(d).filter(f => f.endsWith('.md'))) {
    const fm = frontmatter(readFileSync(join(d, f), 'utf8'));
    if (!fm) fail(`${dir}/${f} has no frontmatter`);
    else if (kind === 'agent' && !fm.name) fail(`${dir}/${f} agent missing "name"`);
    else if (!fm.description) fail(`${dir}/${f} missing "description"`);
    else ok(`${dir}/${f} valid`);
  }
}

console.log(`\n${failures === 0 ? 'PASS' : 'FAIL'} — ${failures} problem(s).`);
process.exit(failures === 0 ? 0 : 1);
