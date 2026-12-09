import { readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:net';
import path from 'node:path';
import { root, backend, python, run, waitFor, stop, ensureLocalSettings } from './local_runtime.js';

const releaseRoot = path.resolve(process.env.CAMPUSLINK_RELEASE_ROOT || path.join(root, '.releases'));
const latest = JSON.parse(await readFile(path.join(releaseRoot, 'latest.json'), 'utf8'));
const folder = path.resolve(releaseRoot, latest.directory);
if (path.dirname(folder) !== releaseRoot) throw new Error('Invalid release directory.');
execFileSync(python, [path.join(root, 'scripts/delivery_source.py'), '--verify-release', folder], {
  cwd: root, stdio: ['ignore', 'ignore', 'pipe'], windowsHide: true,
});
let port = Number(process.env.CAMPUSLINK_RELEASE_PORT || 8080);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid delivery port.');
for (let attempt = 0; ; attempt++) {
  try {
    await new Promise((resolve, reject) => {
      const check = createServer(); check.once('error', reject);
      check.listen(port, '127.0.0.1', () => check.close(resolve));
    });
    break;
  } catch (error) {
    if (error.code !== 'EADDRINUSE' || process.env.CAMPUSLINK_AUTO_PORT !== '1' || attempt >= 19 || port >= 65535) throw error;
    console.log(`Port ${port} is already occupied. Selecting a separate port for this version.`);
    port++;
  }
}
let version;
try { version = JSON.parse(await readFile(path.join(folder, 'site/version.json'), 'utf8')); }
catch { if (process.env.CAMPUSLINK_EXPECTED_VERSION) throw new Error('This build has no version identity. Rebuild the selected Sprint version.'); }
if (process.env.CAMPUSLINK_EXPECTED_VERSION && version?.version !== process.env.CAMPUSLINK_EXPECTED_VERSION) throw new Error('The selected build does not match the expected version: ' + process.env.CAMPUSLINK_EXPECTED_VERSION);
const database = process.env.CAMPUSLINK_DATABASE_URL || `sqlite:///${path.join(backend, 'data/campuslink.db').replaceAll('\\', '/')}`;
if (!database.startsWith('sqlite:')) throw new Error('Local delivery uses SQLite; use start:release for PostgreSQL.');
await ensureLocalSettings();
const env = {
  ...process.env, CAMPUSLINK_APP_ENV: 'development', CAMPUSLINK_DEBUG: 'false',
  CAMPUSLINK_DATABASE_URL: database, CAMPUSLINK_SEED_DEMO_DATA: 'false', CAMPUSLINK_AUTO_CREATE_TABLES: 'true',
  CAMPUSLINK_UPLOAD_STORAGE: 'local', CAMPUSLINK_UPLOAD_DIR: process.env.CAMPUSLINK_UPLOAD_DIR || path.join(backend, 'data/uploads'),
  CAMPUSLINK_FRONTEND_DIST: path.join(folder, 'site'),
};
const api = run(python, ['-m', 'uvicorn', 'src.main:app', '--host', '127.0.0.1', '--port', String(port)], { cwd: backend, env });
let stopping = false;
async function shutdown(code) { if (stopping) return; stopping = true; await stop(api); process.exit(code); }
process.once('SIGINT', () => void shutdown(0)); process.once('SIGTERM', () => void shutdown(0));
try {
  await waitFor(`http://127.0.0.1:${port}/api/health`, api);
  console.log(`${version?.name || 'Local compiled delivery + SQLite'}: http://127.0.0.1:${port}/${version?.version ? `?version=${encodeURIComponent(version.version)}` : ''} (Ctrl+C stops the service)`);
  api.once('exit', code => { if (!stopping) void shutdown(code || 1); });
} catch (error) { console.error(error.message); await shutdown(1); }
