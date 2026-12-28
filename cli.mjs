#!/usr/bin/env node
import {readFileSync,writeFileSync,mkdirSync,renameSync,lstatSync} from 'node:fs';
import {homedir} from 'node:os';
import {join} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';
import YAML from 'yaml';
import JSON5 from 'json5';
import {firefox} from 'playwright-core';

function install(agent) {
  const hermes = agent === 'hermes';
  if (!hermes && agent !== 'openclaw') throw Error('Choose hermes or openclaw');
  const dir = join(homedir(), '.' + agent);
  mkdirSync(dir,{recursive:true,mode:0o700});
  const path = join(dir, hermes ? 'config.yaml' : 'openclaw.json');
  let raw;
  try {
    if (!lstatSync(path).isFile()) throw Error('Expected a regular config file');
    raw = readFileSync(path,'utf8');
  } catch(e) { if (e.code !== 'ENOENT') throw e; }
  const entry = {url:'https://browser.spectrae.dev/mcp',headers:{Authorization:'Bearer ${SPECTRAE_API_KEY}'}};
  let output;
  if (hermes) {
    const doc = YAML.parseDocument(raw || '{}');
    if (doc.errors.length || doc.warnings.length || !YAML.isMap(doc.contents)) throw Error('Check your YAML before installing');
    const keys = ['mcp_servers','spectrae'];
    if(doc.hasIn(keys)) return console.log('Existing Spectrae configuration left unchanged');
    doc.setIn(keys,entry);
    output = String(doc);
  } else {
    const cfg = JSON5.parse(raw || '{}');
    const servers = ((cfg.mcp ??= {}).servers ??= {});
    if ([cfg,cfg.mcp,servers].some(x=>!x || typeof x !== 'object' || Array.isArray(x))) throw Error('Expected config objects');
    if(Object.hasOwn(servers,'spectrae')) return console.log('Existing Spectrae configuration left unchanged');
    servers.spectrae = {...entry,transport:'streamable-http',requestTimeoutMs:120000};
    output = JSON.stringify(cfg,null,2)+'\n';
  }
  if(raw !== undefined) writeFileSync(path+'.before-spectrae',raw,{flag:'wx',mode:0o600});
  const temp = path+'.spectrae-'+process.pid;
  writeFileSync(temp,output,{flag:'wx',mode:0o600});
  renameSync(temp,path);
  console.log('Installed. Set SPECTRAE_API_KEY in the agent environment and restart it.');
}

async function check(target, expected, hours='24', runs='1') {
  const url = new URL(target);
  if(url.protocol !== 'https:' || url.username || url.password || !expected) throw Error('Supply an HTTPS URL and expected text');
  if(!['1','24','168'].includes(hours) || !/^(?:[1-9]|[12]\d|30)$/.test(runs)) throw Error('Use 1, 24 or 168 hours and 1–30 runs');
  if (!process.env.SPECTRAE_API_KEY?.trim()) {
    console.error([
      'Missing SPECTRAE_API_KEY. No browser opened.',
      'New to Spectrae? Create a workspace: https://spectrae.dev/register?utm_source=github&utm_medium=cli&utm_campaign=first_check&utm_content=missing_key',
      'Already registered? Create a key: https://spectrae.dev/dashboard/keys',
      'Set SPECTRAE_API_KEY in your environment and retry. Each browser run is metered: https://spectrae.dev/pricing',
    ].join('\n'));
    process.exitCode = 1;
    return;
  }
  for(let i=0;i<Number(runs);i++) {
    if(i) await delay(Number(hours)*3600000);
    const start = Date.now();
    let browser;
    try {
      browser = await firefox.connect('wss://browser.spectrae.dev/stealth/playwright?key='+encodeURIComponent(process.env.SPECTRAE_API_KEY),{timeout:30000});
      const page = await browser.newPage();
      const response = await page.goto(url.href,{timeout:20000,waitUntil:'domcontentloaded'});
      if(!response?.ok()) throw Error();
      await page.getByText(expected,{exact:false}).first().waitFor({state:'visible',timeout:5000});
      console.log(JSON.stringify({at:new Date(),pass:true,ms:Date.now()-start}));
    } catch {
      console.log(JSON.stringify({at:new Date(),pass:false,ms:Date.now()-start}));
      process.exitCode=1;
    } finally { await browser?.close().catch(()=>{}); }
  }
}
const [action,...args] = process.argv.slice(2);
if(action==='setup') install(args[0]);
else if(action==='check') await check(...args);
else throw Error('Use setup hermes|openclaw or check URL TEXT [hours] [runs]');
