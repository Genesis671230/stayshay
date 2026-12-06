// Traffic + lead funnel by source (ChatGPT, Google…) from the visit logs. Usage: node ai-traffic.js
const fs=require('fs'),D=process.env.STAYSHAY_DATA_DIR||'/home/ubuntu/workspace/stayshay-data';
const files=fs.readdirSync(D+'/visits').sort();
const S=new Map();
for(const f of files){for(const line of fs.readFileSync(D+'/visits/'+f,'utf8').split('\n')){if(!line)continue;let r;try{r=JSON.parse(line)}catch{continue}
 let s=S.get(r.sid); if(!s){s={sid:r.sid,day:f.slice(0,10),ref:r.ref||'direct',pages:[],active:0,wa:0,place:r.place,dev:r.device,ip:r.ip};S.set(r.sid,s)}
 if(r.path)s.pages.push(r.path); if(r.end){s.active=Math.max(s.active,r.active||0);s.wa=Math.max(s.wa,r.wa||0)} if(r.ref&&s.ref==='direct')s.ref=r.ref;}}
const norm=r=>/chatgpt|openai/.test(r)?'chatgpt':/perplexity/.test(r)?'perplexity':/gemini|bard/.test(r)?'gemini':/claude/.test(r)?'claude':/copilot|bing/.test(r)?'bing/copilot':/google/.test(r)?'google':/facebook|instagram|fb/.test(r)?'meta':r==='direct'?'direct':'other:'+r;
const by={};for(const s of S.values()){const k=norm(s.ref);(by[k]??={n:0,wa:0,act:0,bounce:0,dubai:0});const b=by[k];b.n++;b.wa+=s.wa>0;b.act+=s.active;b.bounce+=s.pages.length<=1;b.dubai+=/United Arab/.test(s.place||'')}
console.log('SOURCE sessions waTap% avgSecs 1page% UAE%');
for(const[k,b] of Object.entries(by).sort((a,b)=>b[1].n-a[1].n).slice(0,15))console.log(k.padEnd(28),b.n,(100*b.wa/b.n).toFixed(1)+'%',Math.round(b.act/b.n)+'s',(100*b.bounce/b.n).toFixed(0)+'%',(100*b.dubai/b.n).toFixed(0)+'%');
const days={};for(const s of S.values()){const d=days[s.day]??={all:0,gpt:0,gptwa:0};d.all++;if(norm(s.ref)==='chatgpt'){d.gpt++;d.gptwa+=s.wa>0}}
console.log('\nDAY all chatgpt chatgptWA');for(const[d,v] of Object.entries(days).slice(-14))console.log(d,v.all,v.gpt,v.gptwa);
const land={};for(const s of S.values())if(norm(s.ref)==='chatgpt'){const p=(s.pages[0]||'?').split('?')[0].replace(/\/listing\/.*/,'/listing/*');land[p]=(land[p]||0)+1}
console.log('\nCHATGPT LANDING');for(const[p,n] of Object.entries(land).sort((a,b)=>b[1]-a[1]).slice(0,25))console.log(n,p);
const L=JSON.parse(fs.readFileSync(D+'/leads.json'));const la=Array.isArray(L)?L:Object.values(L);
const ld={};for(const l of la){const d=l.createdAt.slice(0,10);ld[d]=(ld[d]||0)+1}
console.log('\nLEADS by day (last 14)');for(const d of Object.keys(ld).sort().slice(-14))console.log(d,ld[d]);
const lk={};for(const l of la){lk[l.kind+'/'+(l.source||'')]=(lk[l.kind+'/'+(l.source||'')]||0)+1}console.log(lk);
console.log('leads with email',la.filter(l=>l.email||l.data?.email).length);
const U=JSON.parse(fs.readFileSync(D+'/users.json'));const ua=Array.isArray(U)?U:Object.values(U);const ud={};for(const u of ua){const d=(u.createdAt||'').slice(0,10);ud[d]=(ud[d]||0)+1}console.log('\nUSERS by day',JSON.stringify(Object.fromEntries(Object.entries(ud).sort().slice(-14))));
