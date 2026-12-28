import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {execFileSync,spawnSync} from 'node:child_process';
import YAML from 'yaml';
for(const agent of ['hermes','openclaw']) test(agent+' preserves config and never writes the key',t=>{
 const home=mkdtempSync(tmpdir()+'/spectrae-');
 t.after(()=>rmSync(home,{recursive:true,force:true}));
 mkdirSync(home+'/.'+agent);
 const path=home+'/.'+agent+(agent==='hermes'?'/config.yaml':'/openclaw.json');
 writeFileSync(path,'{"keep":42}');
 const run=()=>execFileSync(process.execPath,['cli.mjs','setup',agent],{env:{HOME:home,SPECTRAE_API_KEY:'never-write-this'}});
 run();run();
 const raw=readFileSync(path,'utf8');
 assert.ok(!raw.includes('never-write-this'));
 const cfg=agent==='hermes'?YAML.parse(raw):JSON.parse(raw);
 assert.equal(cfg.keep,42);
 assert.equal((cfg.mcp_servers??cfg.mcp.servers).spectrae.headers.Authorization,'Bearer ${SPECTRAE_API_KEY}');
 assert.equal(readFileSync(path+'.before-spectrae','utf8'),'{"keep":42}');
});

test('missing key gives signup and dashboard paths without echoing input', () => {
  const result = spawnSync(process.execPath, ['cli.mjs','check','https://example.com/private-target','private-text'], {
    env: { SPECTRAE_API_KEY: '' }, encoding: 'utf8', timeout: 5000,
  });
  assert.equal(result.status, 1);
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /register.*utm_campaign=first_check.*utm_content=missing_key/);
  assert.match(result.stderr, /dashboard\/keys/);
  assert.doesNotMatch(result.stderr, /private-target|private-text|cli.mjs:/);
});
