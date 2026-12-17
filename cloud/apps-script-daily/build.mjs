import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const client=readFileSync('client.js','utf8');
const cmd=process.env.ESBUILD_BIN||'esbuild';
const base=['--bundle','--platform=neutral','--target=es2020','--charset=utf8','--legal-comments=none'];
const js=execFileSync(cmd,['entry.js',...base,'--format=iife','--global-name=Vault_','--alias:node:crypto=./crypto.js','--inject:./bytes.js',
  '--define:TV_CLIENT='+JSON.stringify(client),'--minify-whitespace','--minify-identifiers','--line-limit=180'],{encoding:'utf8'});
writeFileSync('Code.gs',js+'\nfunction doGet(){return Vault_.home()}\nfunction vaultRequest(data){return Vault_.request(data)}\n');
