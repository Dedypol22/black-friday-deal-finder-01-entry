import { cp, mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repositoryRoot = dirname(fileURLToPath(import.meta.url));
const outputDirectory = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const appSource = join(repositoryRoot, 'app');
const screenshotsSource = join(repositoryRoot, 'screenshots');
const appOutput = join(outputDirectory, 'app');
const screenshotsOutput = join(outputDirectory, 'screenshots');

await mkdir(outputDirectory, { recursive: true });
if (existsSync(appSource)) await cp(appSource, appOutput, { recursive: true });
if (existsSync(screenshotsSource)) await cp(screenshotsSource, screenshotsOutput, { recursive: true });

const dossier = await buildDossier(outputDirectory, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216
});
await writeFile(join(outputDirectory, 'dossier.json'), dossier);
