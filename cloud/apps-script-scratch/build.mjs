import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const destination = process.argv[2];
if (!destination) throw new Error('provide a local destination directory');
const root = fileURLToPath(new URL('.', import.meta.url));
const output = resolve(destination);
mkdirSync(output,{recursive:true});
const esbuild = process.env.ESBUILD_BIN || 'esbuild';
// The emitted functions must be declarations, not exported modules, so
// deployment can discover doGet and the private editor entry point.
execFileSync(esbuild, [
  resolve(root,'entry.js'), '--bundle', '--format=iife', '--global-name=TVScratch_',
  '--platform=neutral', '--target=es2020', '--legal-comments=none',
  '--footer:js=function doGet(e) { return TVScratch_.view(e); } function runTorecaScratchReport_() { return TVScratch_.runOne(); } function runTorecaScratchWindow_() { return TVScratch_.runBatch(); }',
  '--outfile=' + resolve(output,'Code.gs')
],{stdio:'inherit'});
copyFileSync(resolve(root,'appsscript.json'), resolve(output,'appsscript.json'));
