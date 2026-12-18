// Laadt index.html in jsdom met testgegevens. Gebruikt door run.js.
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const path=require('path');
const FAM={v:1,savedAt:1,people:[
 {id:'pa',name:'Papa',type:'h',born:'1980-05-01',color:'#2f6fdb',pref:'normaal',known:[],hist:[{d:'2026-01-10',m:{lengte:192,borst:110,taille:99,heup:107,nek:43,binnenbeen:90,voet:30.5,gewicht:95}},{d:'2026-06-10',m:{borst:112,taille:100,heup:108,gewicht:97}}]},
 {id:'ma',name:'Mama',type:'d',born:'1982-03-02',color:'#c2410c',pref:'normaal',known:[],hist:[{d:'2026-06-10',m:{lengte:168,borst:96,onderborst:80,taille:78,heup:102,voet:25}}]},
 {id:'ki',name:'Kind',type:'m',born:'2014-01-20',color:'#7a5cc2',pref:'normaal',known:[],hist:[{d:'2026-02-01',m:{lengte:154,borst:78,taille:62,heup:82,voet:23.5}},{d:'2026-11-01',m:{lengte:158,borst:80,taille:64,heup:84,voet:24}}]}],
 notes:[],wish:[],fav:[],refs:[],closet:[]};
function load(opts={}){
  const file=opts.file||path.join(__dirname,'..','index.html');
  let html=fs.readFileSync(file,'utf8').replace("'__VERNAME__'","'1.0'").replace("'__BUILD__'","'1.0 (test)'");
  const data=opts.data===undefined?FAM:opts.data;
  if(data)html=html.replace(/<script id="data" type="application\/json">[\s\S]*?<\/script>/,()=>'<script id="data" type="application/json">'+JSON.stringify(data)+'</script>');
  const errs=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>{if(!/Not implemented/.test(e.message))errs.push(e.message);});
  const dom=new JSDOM(html,{runScripts:'dangerously',virtualConsole:vc,url:'https://localhost/',pretendToBeVisual:true,beforeParse(w){
    w.ResizeObserver=class{observe(){}disconnect(){}};w.URL.createObjectURL=()=>'blob:x';w.URL.revokeObjectURL=()=>{};w.scrollTo=()=>{};w.Element.prototype.scrollIntoView=()=>{};
    w.fetch=async()=>({ok:false,status:404,json:async()=>({}),blob:async()=>new w.Blob([])});
    w.addEventListener('error',e=>errs.push(e.message||String(e.error)));if(opts.before)opts.before(w);}});
  const w=dom.window,d=w.document;const $=s=>d.querySelector(s);const $$=s=>[...d.querySelectorAll(s)];
  const el=s=>{const e=typeof s==='string'?$(s):s;if(!e)throw new Error('niet gevonden: '+s);return e;};
  const click=s=>el(s).dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
  const set=(s,v,ev='change')=>{const e=el(s);e.value=v;e.dispatchEvent(new w.Event(ev,{bubbles:true}));};
  const submit=s=>el(s).dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
  const go=v=>{if(!d.querySelector(`[data-view="${v}"]`))click('#tabs [data-view="meer"]');click(`[data-view="${v}"]`);};const who=id=>click(`[data-pid="${id}"]`);
  const S=()=>JSON.parse(w.localStorage.getItem('maatkaart-v1')||'null');
  const text=()=>$('#app').textContent.replace(/\s+/g,' ');
  return {w,d,$,$$,click,set,submit,go,who,S,errs,text};}
module.exports={load,FAM};
