// Automatische tests van de Maatkaart. Gebruik: node tests/run.js
const {load,FAM}=require('./harness');
let fails=0,n=0;const groups=[];
function test(name,fn){groups.push([name,fn]);}
const ok=(c,msg)=>{n++;if(!c){fails++;console.log('   ✗ '+msg);}};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
require('./tests_kopen')(test,ok,load,wait);
require('./tests_aankopen')(test,ok,load,wait);
require('./tests_meten')(test,ok,load,wait);
require('./tests_delen')(test,ok,load,wait);
require('./tests_maten')(test,ok,load,wait);
require('./tests_import')(test,ok,load,wait);
require('./tests_schermen')(test,ok,load,wait);
require('./tests_merken')(test,ok,load,wait);
require('./tests_controle')(test,ok,load,wait);
require('./tests_nieuw')(test,ok,load,wait);
require('./tests_ai')(test,ok,load,wait);
require('./tests_sync')(test,ok,load,wait);
(async()=>{for(const [name,fn] of groups){console.log('• '+name);try{await fn();}catch(e){fails++;console.log('   ✗ fout: '+(e.stack||e).toString().split('\n').slice(0,3).join(' | '));}}
  console.log(fails?`\n${fails} van ${n} controles mislukt`:`\nALLES OK (${n} controles)`);process.exit(fails?1:0);})();
