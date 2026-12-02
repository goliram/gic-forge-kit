// Stand-in for the starter's init script: records how it was called.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
const root = process.env.GFK_INIT_ROOT;
if (process.argv.includes('--fail')) process.exit(3);
writeFileSync(join(root, 'init-call.json'), JSON.stringify({ args: process.argv.slice(2), cwd: process.cwd(), root }));
