import {readdir, readFile, stat} from 'node:fs/promises';
import {dirname, extname, relative, resolve, sep} from 'node:path';

const rootFlagIndex = process.argv.indexOf('--root');
if (rootFlagIndex !== -1 && process.argv[rootFlagIndex + 1] === undefined) {
  process.stderr.write('BOUNDARY_USAGE: --root requires a directory\n');
  process.exit(2);
}
const sourceRootArgument =
  rootFlagIndex === -1 ? 'src' : process.argv[rootFlagIndex + 1];
const sourceRoot = resolve(sourceRootArgument);
const sourceExtensions = new Set(['.ts', '.tsx']);
const findings = [];
const graph = new Map();
const contents = new Map();

// AD-1: a layer may only reach the bare packages listed here. `domain`,
// `use-cases`, `protocol` and `policy` stay browser- and framework-independent,
// so React, Zustand, Dexie, Chrome and the DOM are unreachable from them.
const allowedBareImports = new Map([
  ['domain', new Set()],
  ['use-cases', new Set(['zod'])],
  ['protocol', new Set(['zod'])],
  ['policy', new Set()],
  ['infrastructure', new Set(['dexie', 'zod'])],
  ['ui', new Set(['react', 'react-dom', 'lucide-react', 'zustand'])],
  [
    'app',
    new Set([
      'react',
      'react-dom',
      'react-dom/client',
      'lucide-react',
      'zustand',
      'zod',
    ]),
  ],
]);

// Layers that must never touch a browser or extension global.
const browserFreeLayers = new Set([
  'domain',
  'use-cases',
  'protocol',
  'policy',
]);
const browserGlobals = [
  ['chrome', /\bchrome\s*\./u],
  ['document', /\bdocument\s*\./u],
  ['window', /\bwindow\s*\./u],
  ['navigator', /\bnavigator\s*\./u],
  ['localStorage', /\blocalStorage\s*\./u],
  ['indexedDB', /\bindexedDB\s*\./u],
];

async function collectFiles(directory) {
  let entries;
  try {
    entries = await readdir(directory, {withFileTypes: true});
  } catch (error) {
    if (error.code === 'ENOENT') {
      process.stderr.write(
        `BOUNDARY_ROOT_MISSING: ${relative(process.cwd(), directory)}\n`,
      );
      process.exit(2);
    }
    throw error;
  }
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const path = resolve(directory, entry.name);
      if (entry.isDirectory()) return collectFiles(path);
      return sourceExtensions.has(extname(entry.name)) ? [path] : [];
    }),
  );
  return nested.flat();
}

function segments(path) {
  return relative(sourceRoot, path).split(sep);
}

function isInsideRoot(path) {
  return !relative(sourceRoot, path).startsWith('..');
}

function addFinding(code, file, detail, line) {
  const location = line === undefined ? '' : `:${line}`;
  findings.push(
    `${code}: ${relative(process.cwd(), file)}${location}: ${detail}`,
  );
}

function lineOf(source, index) {
  let line = 1;
  for (let position = 0; position < index; position += 1) {
    if (source[position] === '\n') line += 1;
  }
  return line;
}

/**
 * Replace comment and string-literal bodies with spaces so the forbidden-code
 * patterns below only ever see executable text. Offsets are preserved, which
 * keeps reported line numbers accurate.
 */
function stripCommentsAndStrings(source) {
  const out = source.split('');
  let index = 0;
  const blank = (from, to) => {
    for (
      let position = from;
      position < to && position < out.length;
      position += 1
    ) {
      if (out[position] !== '\n') out[position] = ' ';
    }
  };
  while (index < source.length) {
    const two = source.slice(index, index + 2);
    if (two === '//') {
      const end = source.indexOf('\n', index);
      const stop = end === -1 ? source.length : end;
      blank(index, stop);
      index = stop;
      continue;
    }
    if (two === '/*') {
      const end = source.indexOf('*/', index + 2);
      const stop = end === -1 ? source.length : end + 2;
      blank(index, stop);
      index = stop;
      continue;
    }
    const quote = source[index];
    if (quote === "'" || quote === '"' || quote === '`') {
      let position = index + 1;
      while (position < source.length) {
        if (source[position] === '\\') {
          position += 2;
          continue;
        }
        if (source[position] === quote) break;
        position += 1;
      }
      blank(index + 1, position);
      index = position + 1;
      continue;
    }
    index += 1;
  }
  return out.join('');
}

function inspectForbiddenCode(file, source) {
  const executable = stripCommentsAndStrings(source);
  const checks = [
    [/(?<![\w$])any(?![\w$])/gu, 'the any type'],
    [/\beval\s*\(/gu, 'eval'],
    [/\b(?:new\s+)?Function\s*\(/gu, 'Function construction'],
    [/\.prototype\s*[.=]/gu, 'prototype mutation'],
    [/@ts-(?:ignore|nocheck)/gu, 'unjustified TypeScript suppression'],
    [/eslint-disable(?![^\n]*--\s*\S)/gu, 'unjustified ESLint suppression'],
    [/catch\s*(?:\([^)]*\))?\s*\{\s*\}/gu, 'swallowed error'],
    [/\bas\s+(?!const\b)[A-Za-z_$]/gu, 'unchecked type assertion'],
  ];
  for (const [pattern, description] of checks) {
    for (const match of executable.matchAll(pattern)) {
      addFinding(
        'FORBIDDEN_CODE',
        file,
        description,
        lineOf(source, match.index),
      );
    }
  }
}

function inspectGlobals(file, source) {
  const layer = segments(file)[0];
  if (!browserFreeLayers.has(layer)) return;
  const executable = stripCommentsAndStrings(source);
  for (const [name, pattern] of browserGlobals) {
    const match = pattern.exec(executable);
    if (match !== null) {
      addFinding(
        'LAYER_GLOBAL_BOUNDARY',
        file,
        `${layer} references the ${name} global`,
        lineOf(source, match.index),
      );
    }
  }
}

function inspectBareImport(importer, specifier, line) {
  const layer = segments(importer)[0];
  const allowed = allowedBareImports.get(layer);
  if (allowed === undefined) return;
  if (specifier.startsWith('node:')) {
    addFinding(
      'LAYER_IMPORT_BOUNDARY',
      importer,
      `${layer} imports the Node builtin ${specifier}`,
      line,
    );
    return;
  }
  const packageName = specifier.startsWith('@')
    ? specifier.split('/').slice(0, 2).join('/')
    : specifier.split('/')[0];
  if (!allowed.has(specifier) && !allowed.has(packageName)) {
    addFinding(
      'LAYER_IMPORT_BOUNDARY',
      importer,
      `${layer} imports ${specifier}`,
      line,
    );
  }
}

function inspectLayer(importer, dependency, line) {
  if (!isInsideRoot(dependency)) {
    addFinding(
      'LAYER_ESCAPE_BOUNDARY',
      importer,
      `imports outside the scanned root: ${relative(process.cwd(), dependency)}`,
      line,
    );
    return;
  }
  const importerParts = segments(importer);
  const dependencyParts = segments(dependency);
  const importerLayer = importerParts[0];
  const dependencyLayer = dependencyParts[0];

  if (importerLayer === 'domain' && dependencyLayer !== 'domain') {
    addFinding('DOMAIN_BOUNDARY', importer, `imports ${dependencyLayer}`, line);
  }
  if (
    importerLayer === 'use-cases' &&
    dependencyLayer !== 'domain' &&
    dependencyLayer !== 'protocol' &&
    dependencyLayer !== 'use-cases'
  ) {
    addFinding(
      'USE_CASE_BOUNDARY',
      importer,
      `imports ${dependencyLayer}`,
      line,
    );
  }
  if (
    importerLayer === 'infrastructure' &&
    (dependencyLayer === 'app' || dependencyLayer === 'ui')
  ) {
    addFinding(
      'INFRASTRUCTURE_BOUNDARY',
      importer,
      `imports ${dependencyLayer}`,
      line,
    );
  }
  if (
    importerLayer === 'app' &&
    dependencyLayer === 'app' &&
    importerParts[1] !== dependencyParts[1]
  ) {
    addFinding(
      'SIBLING_SURFACE_BOUNDARY',
      importer,
      `imports app/${dependencyParts[1] ?? 'unknown'}`,
      line,
    );
  }
}

async function resolveImport(importer, specifier) {
  if (!specifier.startsWith('.')) return undefined;
  const candidate = resolve(dirname(importer), specifier);
  for (const suffix of ['', '.ts', '.tsx', '/index.ts', '/index.tsx']) {
    const path = `${candidate}${suffix}`;
    try {
      if ((await stat(path)).isFile()) return path;
    } catch {
      // Candidate does not exist; the compiler reports unresolved imports.
    }
  }
  return undefined;
}

function inspectViewerIsolation(files) {
  const viewerEntries = files.filter((file) => {
    const parts = segments(file);
    return parts[0] === 'app' && parts[1] === 'viewer';
  });
  const visited = new Set();
  const pending = [...viewerEntries];
  while (pending.length > 0) {
    const file = pending.pop();
    if (file === undefined || visited.has(file)) continue;
    visited.add(file);
    const source = stripCommentsAndStrings(contents.get(file) ?? '');
    const parts = segments(file);
    if (/\bchrome\s*\./u.test(source)) {
      addFinding('VIEWER_CHROME_BOUNDARY', file, 'references Chrome API');
    }
    if (parts[0] === 'infrastructure' && parts[1] === 'chrome') {
      addFinding('VIEWER_CHROME_BOUNDARY', file, 'reaches Chrome adapter');
    }
    pending.push(...(graph.get(file) ?? []));
  }
}

const files = await collectFiles(sourceRoot);
for (const file of files) {
  const filename = segments(file).at(-1) ?? '';
  if (!/^[a-z0-9]+(?:_[a-z0-9]+)*\.tsx?$/u.test(filename)) {
    addFinding('FILENAME_STYLE', file, 'must use snake_case.ts(x)');
  }

  const source = await readFile(file, 'utf8');
  contents.set(file, source);
  inspectForbiddenCode(file, source);
  inspectGlobals(file, source);
  const dependencies = [];
  const importPattern = /(?:from\s+|import\s*(?:\(\s*)?)(['"])([^'"]+)\1/gu;
  for (const match of source.matchAll(importPattern)) {
    const specifier = match[2] ?? '';
    const line = lineOf(source, match.index);
    if (/^https?:\/\//u.test(specifier)) {
      addFinding('REMOTE_IMPORT', file, specifier, line);
      continue;
    }
    if (!specifier.startsWith('.')) {
      inspectBareImport(file, specifier, line);
      continue;
    }
    const dependency = await resolveImport(file, specifier);
    if (dependency !== undefined) {
      if (isInsideRoot(dependency)) dependencies.push(dependency);
      inspectLayer(file, dependency, line);
    }
  }
  graph.set(file, dependencies);
}

inspectViewerIsolation(files);

if (findings.length > 0) {
  process.stderr.write(`${findings.sort().join('\n')}\n`);
  process.exitCode = 1;
}
