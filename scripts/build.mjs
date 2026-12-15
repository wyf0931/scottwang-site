// Runs `next build` with NODE_ENV forced to "production".
//
// `next build` must run with NODE_ENV=production. If a developer's shell carries
// a non-standard value (commonly NODE_ENV=development), Next.js initializes the
// React dispatcher in a mismatched mode and static prerendering crashes with a
// misleading "Cannot read properties of null (reading 'useOptimistic')" TypeError
// on arbitrary routes. CI and Vercel inject NODE_ENV=production themselves, so
// this only guards local builds, but it makes `npm run build` immune to the
// ambient shell value.
//
// This is a wrapper (not a prebuild env tweak) on purpose: a script can only set
// NODE_ENV inside its own process, which never reaches the `next build` child.
// Spawning next from here with an explicit env is what actually reaches it.
// Kept dependency-free and cross-platform (process.execPath + next's bin entry,
// no cross-env and no reliance on shell .bin resolution).
import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const REQUIRED = "production";

if (process.env.NODE_ENV !== REQUIRED) {
  const previous = process.env.NODE_ENV === undefined ? "<unset>" : process.env.NODE_ENV;
  console.log(`[build] NODE_ENV ${previous} -> ${REQUIRED} (next build requires production)`);
}

const require = createRequire(import.meta.url);
const nextBin = require.resolve("next/dist/bin/next");

const child = spawn(process.execPath, [nextBin, "build", ...process.argv.slice(2)], {
  stdio: "inherit",
  env: { ...process.env, NODE_ENV: REQUIRED },
});

child.on("close", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});
