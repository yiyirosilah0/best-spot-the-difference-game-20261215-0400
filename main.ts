// Mirror Market hand-in program.
// Copies the finished game and its screenshots to the output directory
// (MAKEFUN_OUTPUT_DIR locally, /output in the grader) and writes the
// dossier the judge reads, using the kit's own buildDossier.

import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyInto(name: string): void {
  cpSync(join(repoRoot, name), join(outputDir, name), { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
copyInto('game');
copyInto('screenshots');

const dossier = buildDossier(outputDir, CAPS);
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log(`Mirror Market handed in: game/, screenshots/ and dossier.json (${dossier.length} bytes) in ${outputDir}`);
