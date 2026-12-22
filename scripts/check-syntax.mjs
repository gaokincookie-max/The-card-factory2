import { existsSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
function collect(directory) {
    return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
        const path = join(directory, entry.name);
        if (entry.isDirectory()) return collect(path);
        return /\.(?:js|mjs|cjs)$/.test(entry.name) ? [path] : [];
    });
}
const files = [
    ...['src', 'server', 'scripts', 'tests'].map(directory => join(root, directory))
        .filter(existsSync).flatMap(collect),
    ...readdirSync(root).filter(name => /^test.*\.mjs$/.test(name)).map(name => join(root, name))
].sort();
let failed = 0;
for (const file of files) {
    const result = spawnSync(process.execPath, ['--check', file], { stdio: 'inherit' });
    if (result.status !== 0) failed++;
}
console.log(`Syntax: ${files.length - failed}/${files.length} passed`);
process.exitCode = failed ? 1 : 0;
