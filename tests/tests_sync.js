module.exports=(test,ok,load,wait)=>{
const H=require('./harness');const clone=x=>JSON.parse(JSON.stringify(x));
const dev=(drive,data)=>load({data,before(w){w.Capacitor={isNativePlatform:()=>true,Plugins:{DriveSync:{
  pick:async()=>({uri:'content://drive/x',name:'maatkaart-gedeeld.json'}),
  read:async()=>{if(drive.noaccess){const e=new Error('geen toegang meer');e.code='NOACCESS';throw e;}return{text:drive.text};},
  write:async({text})=>{drive.text=text;drive.writes=(drive.writes||0)+1;}}}};}});
const inst=A=>A.click('header [data-view="instellingen"]');
test('gedeeld bestand: koppelen, samenvoegen, verwijderen, fouten',async()=>{const drive={text:''};
  const P=dev(drive);await wait(30);inst(P);ok(P.$('#synccreate')&&P.$('#syncopen'),'koppelknoppen ontbreken');
  P.click('#synccreate');await wait(30);ok(JSON.parse(drive.text).people.length===3&&!('set' in JSON.parse(drive.text)),'eerste toestel schreef het bestand niet (of met instellingen)');
  const td=clone(H.FAM);td.people=[clone(H.FAM.people[0])];td.people[0].hist.push({d:'2026-12-20',m:{borst:111}});td.people.push({id:'pt1',name:'Oma',type:'d',born:'',color:'#123456',known:[],hist:[{d:'2026-12-21',m:{lengte:160}}]});td.savedAt=Date.now()-1000;
  const T=dev(drive,td);await wait(30);inst(T);T.click('#syncopen');await wait(40);
  const ts=T.S();ok(ts&&ts.people.map(p=>p.name).sort().join()==='Kind,Mama,Oma,Papa','tablet niet samengevoegd: '+(ts&&ts.people.map(p=>p.name)));
  ok(ts.people.find(p=>p.name==='Papa').hist.some(h=>h.d==='2026-12-20'),'nieuwe meting van tablet kwijt');ok(JSON.parse(drive.text).people.length===4,'gedeeld bestand niet bijgewerkt');
  P.d.dispatchEvent(new P.w.Event('visibilitychange'));await wait(500);ok(P.S()&&P.S().people.some(p=>p.name==='Oma'),'gsm haalt wijzigingen niet op bij terugkeren');
  T.who('pt1');inst(T);T.click('#pdel');T.click('#pdel');await wait(4200);ok(!JSON.parse(drive.text).people.some(p=>p.name==='Oma'),'verwijderen niet naar gedeeld bestand');
  inst(P);P.click('#syncnow');await wait(40);ok(!P.S().people.some(p=>p.name==='Oma'),'verwijderen niet doorgekomen op gsm');
  const w0=drive.writes;inst(P);P.click('#syncnow');await wait(40);ok(drive.writes===w0&&/Alles is gelijk/.test(P.$('#syncmsg').textContent),'schrijft onnodig of meldt niet dat alles gelijk is');
  drive.noaccess=true;P.click('#syncnow');await wait(40);ok(/geen toegang meer/.test(P.$('#syncmsg').textContent),'toegangsfout niet duidelijk');drive.noaccess=false;
  drive.text='hallo';P.click('#syncnow');await wait(40);ok(/geen Maatkaart-bestand/.test(P.$('#syncmsg').textContent)&&P.S().people.length===3,'fout bestand niet geweigerd');
  P.click('#syncoff');ok(!P.w.localStorage.getItem('maatkaart-sync')&&P.$('#synccreate'),'ontkoppelen werkt niet');});
test('gedeeld bestand: zonder app geen knoppen',async()=>{const A=load();inst(A);ok(/Alleen beschikbaar in de Android-app/.test(A.$('#synccard').textContent)&&!A.$('#synccreate'),'webversie toont koppelknoppen');});
};
