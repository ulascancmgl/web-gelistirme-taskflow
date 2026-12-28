#!/usr/bin/env node
// Stack-detecting quality gate. Gates: 1 basic, 2 architecture, 3 security, 4 tests, 5 release readiness.
// Usage: node gate.mjs [--gates 1,2,3] [--root DIR] [--strict]
// --strict turns a missing tool (SKIP) into a failure. Full output of every check is written to the log dir.
import { spawnSync } from 'node:child_process';
import {
  existsSync,
  lstatSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, relative, resolve } from 'node:path';

const argv = process.argv.slice(2);
const option = (name, fallback) => {
  const i = argv.indexOf(name);
  return i >= 0 ? argv[i + 1] : fallback;
};
const root = resolve(option('--root', process.cwd()));
const gates = new Set(option('--gates', '1,2,3,4').split(',').map(Number));
const strict = argv.includes('--strict');
const logDir = mkdtempSync(join(tmpdir(), `quality-gate-${basename(root)}-`));

const IGNORED = new Set([
  'node_modules',
  'vendor',
  'Pods',
  'build',
  'lib',
  'dist',
  'coverage',
  'target',
  '.git',
]);
const has = (dir, ...names) => names.some(n => existsSync(join(dir, n)));
const MANIFESTS = [
  'package.json',
  'pyproject.toml',
  'requirements.txt',
  'pom.xml',
  'build.gradle',
  'build.gradle.kts',
  'pubspec.yaml',
];

function projectDirs(dir, depth = 0) {
  const found = has(dir, ...MANIFESTS) ? [dir] : [];
  if (depth >= 2) return found;
  // android/ and ios/ belong to a React Native or Flutter parent.
  const mobileParent = has(dir, 'package.json', 'pubspec.yaml');
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const native = mobileParent && ['android', 'ios'].includes(entry.name);
    if (
      entry.isDirectory() &&
      !native &&
      !IGNORED.has(entry.name) &&
      !entry.name.startsWith('.')
    ) {
      found.push(...projectDirs(join(dir, entry.name), depth + 1));
    }
  }
  return found;
}

const results = [];
function record(gate, name, status, detail = '', informational = false) {
  results.push({ gate, name, status, informational });
  console.log(`[G${gate}] ${status.padEnd(4)} ${name}`);
  if (detail && status !== 'PASS')
    console.log(detail.replace(/^/gm, '       '));
}

/** advisory: a failure is reported as WARN and does not fail the gate. */
function run(
  gate,
  name,
  command,
  args,
  { cwd = root, advisory = false, judge, input, redact = false } = {},
) {
  const out = spawnSync(command, args, {
    cwd,
    input,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env, CI: 'true' },
  });
  if (out.error?.code === 'ENOENT')
    return record(gate, name, 'SKIP', `${command} is not installed`);
  const log = join(logDir, `g${gate}-${name.replace(/[^\w.-]+/g, '_')}.log`);
  const text = `${out.stdout ?? ''}${out.stderr ?? ''}${out.error ?? ''}`;
  writeFileSync(log, redact ? '' : text);
  const { ok, summary } = judge ? judge(out) : { ok: out.status === 0 };
  const tail = summary ?? text.trim().split('\n').slice(-12).join('\n');
  record(
    gate,
    name,
    ok ? 'PASS' : advisory ? 'WARN' : 'FAIL',
    `${tail}\nfull log: ${log}`,
  );
}

const dirs = projectDirs(root);
const label = (dir, check) => `${relative(root, dir) || '.'}: ${check}`;
const pkg = dir =>
  has(dir, 'package.json')
    ? JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'))
    : null;
/** Local node binary only: never download a tool in the middle of a check. */
const localBin = (dir, name) =>
  [
    join(dir, 'node_modules/.bin', name),
    join(root, 'node_modules/.bin', name),
  ].find(existsSync);

function nodeTool(gate, dir, bin, check, args, opts) {
  const path = localBin(dir, bin);
  if (path) run(gate, label(dir, check), path, args, { cwd: dir, ...opts });
  else
    record(
      gate,
      label(dir, check),
      'SKIP',
      `${bin} is not installed (run the package install)`,
    );
}

function changedFiles() {
  const list = args =>
    spawnSync('git', ['-C', root, ...args], { encoding: 'utf8' })
      .stdout?.split('\n')
      .filter(Boolean) ?? [];
  return [
    ...list([
      'diff',
      '--name-only',
      '--diff-filter=ACMR',
      '--relative',
      'HEAD',
    ]),
    ...list(['ls-files', '--others', '--exclude-standard']),
  ];
}

function basic(dir) {
  const p = pkg(dir);
  if (p && has(dir, 'tsconfig.json'))
    nodeTool(
      1,
      dir,
      'tsc',
      'typecheck',
      p.scripts?.typecheck ? ['-p', '.', '--noEmit'] : ['--noEmit'],
    );
  if (
    p &&
    has(
      dir,
      '.eslintrc.js',
      '.eslintrc.cjs',
      '.eslintrc.json',
      'eslint.config.js',
      'eslint.config.mjs',
    )
  )
    nodeTool(1, dir, 'eslint', 'eslint', ['.']);
  if (has(dir, 'pyproject.toml', 'requirements.txt')) {
    run(1, label(dir, 'ruff'), 'ruff', ['check', '.'], { cwd: dir });
    run(1, label(dir, 'mypy'), 'mypy', ['.'], { cwd: dir });
  }
  if (has(dir, 'pubspec.yaml'))
    run(1, label(dir, 'flutter analyze'), 'flutter', ['analyze'], { cwd: dir });
}

function architecture(dir) {
  if (!pkg(dir)) return;
  const config = ['.dependency-cruiser.cjs', '.dependency-cruiser.js'].find(c =>
    has(dir, c),
  );
  if (config) {
    const known = has(dir, '.dependency-cruiser-known-violations.json')
      ? ['--ignore-known']
      : [];
    const targets = ['src', 'functions/src'].filter(t => has(dir, t));
    nodeTool(2, dir, 'depcruise', 'dependency rules', [
      ...targets,
      '--config',
      config,
      ...known,
    ]);
  } else if (
    has(dir, 'src') &&
    !has(root, '.dependency-cruiser.cjs', '.dependency-cruiser.js')
  ) {
    record(
      2,
      label(dir, 'dependency rules'),
      'SKIP',
      'no dependency-cruiser config',
    );
  }
  if (dir === root && localBin(dir, 'knip'))
    nodeTool(2, dir, 'knip', 'unused code (knip)', ['--no-progress'], {
      advisory: true,
    });
}

function highSeverity(out) {
  if (out.status !== 0 && out.status !== 1)
    return {
      ok: false,
      summary: `scanner exit ${out.status}: ${out.stderr.trim().slice(-400)}`,
    };
  const found = [];
  for (const result of JSON.parse(out.stdout || '{}').results ?? []) {
    for (const item of result.packages ?? []) {
      for (const group of item.groups ?? []) {
        // Malware advisories carry no score and must never pass.
        const malware = group.ids.some(id => id.startsWith('MAL-'));
        const score = Number.parseFloat(group.max_severity);
        // An advisory without a score is unknown risk, so it blocks as well.
        if (malware || !Number.isFinite(score) || score >= 7)
          found.push(
            `${relative(root, result.source.path)}: ${item.package.name}@${
              item.package.version
            } ${group.ids[0]} (${group.max_severity || 'unscored'})`,
          );
      }
    }
  }
  return {
    // Exit 1 means advisories exist: an empty report then means it was not read.
    ok: found.length === 0 && (out.status === 0 || Boolean(out.stdout)),
    summary: `${found.length} high/critical\n${found.slice(0, 15).join('\n')}`,
  };
}

/** Report rule and location only: the matched source line could be a secret. */
function semgrepFindings(out) {
  let report;
  try {
    report = JSON.parse(out.stdout);
  } catch {
    return { ok: false, summary: `semgrep exit ${out.status}: no report` };
  }
  const found = report.results.map(
    r => `${r.path}:${r.start.line} ${r.check_id}`,
  );
  return {
    ok: out.status === 0 && found.length === 0,
    summary: `${found.length} finding(s), exit ${out.status}\n${found
      .slice(0, 15)
      .join('\n')}`,
  };
}

function untrackedContent() {
  const out = spawnSync(
    'git',
    ['-C', root, 'ls-files', '--others', '--exclude-standard', '-z'],
    { encoding: 'utf8' },
  );
  return (out.stdout ?? '')
    .split('\0')
    .map(name => join(root, name))
    .filter(
      path =>
        existsSync(path) &&
        lstatSync(path).isFile() &&
        lstatSync(path).size <= 1_000_000,
    )
    .map(path => readFileSync(path, 'utf8'))
    .join('\n');
}

function security() {
  if (has(root, '.git')) {
    run(3, 'secrets: history', 'gitleaks', [
      'git',
      '--redact',
      '--no-banner',
      '.',
    ]);
    run(3, 'secrets: uncommitted', 'gitleaks', [
      'git',
      '--pre-commit',
      '--redact',
      '--no-banner',
      '.',
    ]);
    run(3, 'secrets: staged', 'gitleaks', [
      'git',
      '--pre-commit',
      '--staged',
      '--redact',
      '--no-banner',
      '.',
    ]);
    // gitleaks' git modes only read tracked diffs, so new files are piped in separately.
    run(
      3,
      'secrets: untracked',
      'gitleaks',
      ['stdin', '--redact', '--no-banner'],
      { input: untrackedContent() },
    );
  } else {
    run(3, 'secrets: files', 'gitleaks', [
      'dir',
      '--redact',
      '--no-banner',
      '.',
    ]);
  }
  run(
    3,
    'static analysis (semgrep)',
    'semgrep',
    [
      'scan',
      '--config',
      'p/default',
      '--severity',
      'ERROR',
      '--error',
      '--metrics=off',
      '--quiet',
      '--json',
      '--exclude',
      'node_modules',
      '--exclude',
      'vendor',
      '.',
    ],
    { judge: semgrepFindings, redact: true },
  );
  const lockNames = [
    'package-lock.json',
    'yarn.lock',
    'pnpm-lock.yaml',
    'Gemfile.lock',
    'poetry.lock',
    'uv.lock',
    'requirements.txt',
    'pubspec.lock',
    'pom.xml',
  ];
  const locks = dirs.flatMap(d =>
    lockNames.filter(n => has(d, n)).map(n => join(d, n)),
  );
  if (locks.length)
    run(
      3,
      'dependencies (osv, CVSS >= 7)',
      'osv-scanner',
      ['scan', 'source', '--format', 'json', ...locks.flatMap(l => ['-L', l])],
      { judge: highSeverity },
    );
}

function tests(dir) {
  const p = pkg(dir);
  const script = p?.scripts?.test;
  // Suites under tests/ need an emulator; projects run them through their own script.
  if (
    script &&
    !script.includes('no test specified') &&
    !relative(root, dir).startsWith('tests')
  )
    run(4, label(dir, 'tests'), 'npm', ['test', '--silent'], { cwd: dir });
  if (has(dir, 'pyproject.toml', 'requirements.txt'))
    run(4, label(dir, 'pytest'), 'pytest', ['-q'], { cwd: dir });
  if (has(dir, 'pubspec.yaml'))
    run(4, label(dir, 'flutter test'), 'flutter', ['test'], { cwd: dir });
  if (has(dir, 'pom.xml'))
    run(
      4,
      label(dir, 'maven verify'),
      has(dir, 'mvnw') ? './mvnw' : 'mvn',
      ['-q', 'verify'],
      { cwd: dir },
    );
  else if (!p && has(dir, 'build.gradle', 'build.gradle.kts'))
    run(
      4,
      label(dir, 'gradle test'),
      has(dir, 'gradlew') ? './gradlew' : 'gradle',
      ['test'],
      { cwd: dir },
    );
}

function release(dir) {
  const scripts = pkg(dir)?.scripts ?? {};
  if (scripts['release:check'])
    run(5, label(dir, 'release:check'), 'npm', ['run', 'release:check'], {
      cwd: dir,
    });
  if (scripts.build)
    run(5, label(dir, 'build'), 'npm', ['run', 'build'], { cwd: dir });
}

console.log(
  `quality gate: ${root}\nprojects: ${
    dirs.map(d => relative(root, d) || '.').join(', ') || 'none'
  }`,
);
if (gates.has(1)) {
  dirs.forEach(basic);
  const prettier = localBin(root, 'prettier');
  const files = changedFiles().filter(
    f => /\.(ts|tsx|js|jsx|mjs|cjs|json)$/.test(f) && existsSync(join(root, f)),
  );
  if (prettier && files.length)
    run(1, 'prettier (changed files)', prettier, ['--check', ...files], {
      advisory: true,
    });
}
if (gates.has(2)) dirs.forEach(architecture);
if (gates.has(3)) security();
if (gates.has(4)) dirs.forEach(tests);
if (gates.has(5)) {
  dirs.forEach(release);
  record(
    5,
    'native builds, E2E, mutation and performance checks',
    'SKIP',
    'run manually; see the project instructions',
    true,
  );
}

const count = status => results.filter(r => r.status === status).length;
const missing = results.filter(
  r => r.status === 'SKIP' && !r.informational,
).length;
console.log(
  `\nsummary: ${count('PASS')} pass, ${count('FAIL')} fail, ${count(
    'WARN',
  )} warn, ${count('SKIP')} skip. logs: ${logDir}`,
);
// Running nothing is never a pass.
process.exit(
  count('FAIL') || (strict && missing) || results.length === 0 ? 1 : 0,
);
