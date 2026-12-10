import path from 'node:path';
import { root, backend, python, run, finished, ensureLocalSettings } from './local_runtime.js';

await finished(run(process.execPath, [path.join(root, 'scripts/setup_backend.js')]));
await ensureLocalSettings();
await finished(run(python, ['-m', 'tools.configure_admin', ...process.argv.slice(2)], { cwd: backend }));
