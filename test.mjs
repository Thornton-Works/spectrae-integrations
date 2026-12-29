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

test('n8n starter is inactive and limits tools, with no embedded credentials',()=>{
  const workflow=JSON.parse(readFileSync('examples/n8n.json'));
  assert.equal(workflow.active,false);
  assert.equal(workflow.nodes.length,1);
  const [node]=workflow.nodes;
  assert.equal(node.credentials,undefined);
  assert.equal(node.parameters.endpointUrl,'https://browser.spectrae.dev/mcp');
  assert.equal(node.parameters.authentication,'bearerAuth');
  assert.deepEqual(node.parameters.includeTools,['open_page','read_page','close']);
});

for(const [name,placeholder] of [['dify','YOUR_KEY'],['flowise','{{$vars.SPECTRAE_API_KEY}}']]) {
  test(name+' example resolves a bearer header and discovers tools on loopback',async t=>{
    const {createServer}=await import('node:http');
    const config=JSON.parse(readFileSync('examples/'+name+'.json','utf8').replace(placeholder,'dummy'));
    assert.equal(config.url,'https://browser.spectrae.dev/mcp');
    const server=createServer(async (req,res)=>{
      if(req.headers.authorization!=='Bearer dummy')return res.writeHead(401).end();
      let text='';
      for await (const chunk of req) text+=chunk;
      const {method,id}=JSON.parse(text);
      if(method!=='tools/list')return res.writeHead(400).end();
      res.setHeader('Content-Type','application/json');
      res.end(JSON.stringify({jsonrpc:'2.0',id,result:{tools:[{name:'read_page'}]}}));
    });
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    t.after(()=>server.close());
    const response=await fetch('http://127.0.0.1:'+server.address().port+'/mcp',{
      method:'POST',headers:{...config.headers,'Content-Type':'application/json'},
      body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/list'})
    });
    assert.equal((await response.json()).result.tools[0].name,'read_page');
  });
}
