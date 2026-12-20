// SENJA RUNWAY AGUNG — program penyerahan entry make.fun.
//
// Game-nya sendiri adalah folder game/ di samping file ini: file
// statis murni (index.html + modul ES + CSS) yang dimainkan offline
// di Chrome desktop, tanpa network, tanpa build step. Tugas program
// ini hanya menyerahkan game itu ke penilai:
//
//   1. kosongkan folder output (isinya saja, bukan foldernya),
//   2. salin game/ dan screenshots/ dari samping file ini,
//   3. tulis dossier.json dengan buildDossier dari vendor kit.
//
// Di luar container penilai, MAKEFUN_OUTPUT_DIR menggantikan /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Semua path dihitung relatif terhadap file ini lewat import.meta.url,
// jadi program jalan dari cwd mana pun dan sebagai user read-only.

import {
  cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Batas yang sama dengan gate penilai: 4 screenshot maks 256 KiB,
// game/ maks 993 entri dan 48 MiB, path maks 1000 byte, teks
// dossier maks 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function clearOutputContents(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
}

clearOutputContents(outputDir);
copyTree(join(repoDir, 'game'), join(outputDir, 'game'));
if (existsSync(join(repoDir, 'screenshots'))) {
  copyTree(join(repoDir, 'screenshots'), join(outputDir, 'screenshots'));
} else {
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
}

const dossier = buildDossier(outputDir, caps);
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log('SENJA RUNWAY AGUNG: game + screenshots disalin, dossier.json '
  + Buffer.byteLength(dossier) + ' byte ditulis ke ' + outputDir);
