// TagCheck hand-in program (Node 22, standard library only).
//
// The site itself is the static app/ folder beside this file: plain HTML,
// CSS and JavaScript with the checked deals held in app/deals.js. Nothing
// the site loads comes from the network; store links are plain anchors.
//
// This program copies app/ and screenshots/ into the output directory and
// writes dossier.json there with the vendored make.fun library, exactly as
// the bounty requires. Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// In the grader, the output directory is /output when the env var is unset.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoDir = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoDir, "app"), join(outputDir, "app"), { recursive: true });

const shotsTarget = join(outputDir, "screenshots");
mkdirSync(shotsTarget, { recursive: true });
const shotsSource = join(repoDir, "screenshots");
if (existsSync(shotsSource)) {
  cpSync(shotsSource, shotsTarget, { recursive: true });
}

const dossierText = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outputDir, "dossier.json"), dossierText);
