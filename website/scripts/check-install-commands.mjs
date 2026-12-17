// Runs before every site build (package.json "prebuild"); exits 1 to stop the build.
//
// Every command that starts the installer (`docker run … --name olympus-setup …`) must pass
// DOCKER_USERNAME and DOCKER_TOKEN. Olympus's own images are private on Docker Hub: an
// installer started without them pulls every public image and then fails the deploy on all
// eight olympusmobile/* images ("pull access denied"). The home page showed exactly such a
// command until 2026-12-05.
//
// It must also pass --restart unless-stopped, or App Updates stops working after a reboot.
//
// Also checks that SETUP.md, README.md and the site carry ONE token value, so a rotation that
// misses a copy fails here instead of on a customer's machine. The token is never printed.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const site = fileURLToPath(new URL('..', import.meta.url));
const repo = join(site, '..');

const files = [join(repo, 'SETUP.md'), join(repo, 'README.md')].filter(existsSync);
for (const dir of ['docs', 'src']) {
  for (const entry of readdirSync(join(site, dir), { recursive: true })) {
    if (/\.(md|mdx|ts|tsx|js|jsx)$/.test(entry)) files.push(join(site, dir, entry));
  }
}

const problems = [];
const tokens = new Map(); // value -> files holding it
let launches = 0;

for (const file of files) {
  const text = readFileSync(file, 'utf8');
  const where = (index) => `${relative(repo, file)}:${text.slice(0, index).split('\n').length}`;

  for (const m of text.matchAll(/--name olympus-setup/g)) {
    const start = text.lastIndexOf('docker run', m.index);
    const imageAt = text.indexOf('olympusmobile/olympus-master-setup:', m.index);
    if (start === -1 || imageAt === -1) {
      problems.push(`${where(m.index)}: cannot find the whole installer command around --name olympus-setup`);
      continue;
    }
    launches += 1;
    const command = text.slice(start, imageAt);
    for (const name of ['DOCKER_USERNAME=', 'DOCKER_TOKEN=']) {
      if (!command.includes(name)) {
        problems.push(`${where(start)}: this installer command has no ${name.slice(0, -1)} — ` +
          'the installer could not pull Olympus\'s own images');
      }
    }
    // Without a restart policy the installer stays stopped after a reboot, and the
    // platform's App Updates page answers "Setup app is not reachable" (STG-21).
    if (!command.includes('--restart unless-stopped')) {
      problems.push(`${where(start)}: this installer command has no --restart unless-stopped — ` +
        'the installer would stay stopped after a reboot');
    }
  }

  for (const m of text.matchAll(/dckr_pat_[A-Za-z0-9_-]+/g)) {
    if (!tokens.has(m[0])) tokens.set(m[0], new Set());
    tokens.get(m[0]).add(relative(repo, file));
  }
}

if (launches === 0) problems.push('no installer command found at all — the check would be meaningless');
if (tokens.size > 1) {
  const groups = [...tokens.values()].map((set) => [...set].join(', '));
  problems.push(`${tokens.size} different Docker Hub tokens in use (rotate them together): ${groups.join(' | ')}`);
}

if (problems.length) {
  console.error('Installer command check FAILED:\n- ' + problems.join('\n- '));
  process.exit(1);
}
console.log(`Installer command check: ${launches} installer commands carry the Docker Hub sign-in and --restart unless-stopped; one token in use.`);
