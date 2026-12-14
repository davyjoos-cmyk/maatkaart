module.exports=(test,ok,load,wait)=>{
const TXT=`KIND
Totale lengte :1m58
Schouderomtrek: 100
Borstomtrek: 80 cm
Buitenbeenlengte broek: (taille tot schoen) 95 cm

MAMA
Totale lengte: 1,68 m
Taille op buik: 90 cm
Omtrek onderbeen: 36 cm
Omtrek enkel: 22 cm

PAPA
Lengte 192
Schouderomtrek: 100 cm
Buitenbeenlengte broek: 112-110 cm

OPA
Taille: 100 cm
Schouderomtrek: 100`;
test('lijst importeren: namen, synoniemen, eenheden',async()=>{const A=load();const B=A.w.MK.parseImport(TXT);
  ok(B.length===4,'aantal blokken '+B.length);const g=(i,k)=>(B[i].rows.find(r=>r.k===k)||{}).v;
  ok(B[0].pid==='ki'&&B[1].pid==='ma'&&B[2].pid==='pa'&&B[3].pid==='new:d','personen niet herkend: '+B.map(b=>b.pid));
  ok(g(0,'lengte')===158&&g(1,'lengte')===168&&g(2,'lengte')===192,'lengte 1m58 / 1,68 m / 192');
  ok(g(0,'buitenbeen')===95&&g(2,'buitenbeen')===111,'buitenbeen of bereik fout');ok(g(0,'schouderomtrek')===100,'schouderomtrek');
  ok(g(1,'buik')===90&&g(1,'kuit')===36&&g(1,'enkel')===22,'buik/onderbeen/enkel niet herkend');
  ok(A.w.MK.impNum('5,5 mm','nek').v===0.6&&A.w.MK.impNum('40 inch','borst').v===101.6,'mm of inch fout');});
test('lijst importeren: voorbeeld, waarschuwingen, bewaren',async()=>{const A=load();A.go('meten');A.$('#imtxt').value=TXT;A.click('#imread');
  const t=A.$('#imres').textContent;ok(/Schouderomtrek is bij KIND, PAPA, OPA precies 100 cm/.test(t),'gekopieerde waarde niet gemeld');
  ok(/Afgeleid \(geschat/.test(t)&&/binnenbeen ±/.test(t),'afleiding binnenbeen niet getoond');
  A.set('[data-imp="3"]','new:h');A.set('[data-imf="2|0"]','');ok(/Importeer 12 maten/.test(A.$('#imgo').textContent),'teller: '+A.$('#imgo').textContent);
  A.set('#imdate','2026-12-14');A.click('#imgo');const S=A.S();
  const opa=S.people.find(q=>q.name==='OPA');ok(opa&&opa.type==='h'&&opa.hist[0].m.taille===100,'nieuw profiel niet gemaakt');
  const pa=S.people.find(q=>q.id==='pa');ok(pa.hist.find(h=>h.d==='2026-12-14').m.buitenbeen===111&&pa.hist.find(h=>h.d==='2026-12-14').m.lengte==null,'overslaan of bewaren fout');
  ok(/Geïmporteerd op 14\/12\/2026/.test(A.text()),'geen bevestiging');ok(A.errs.length===0,'fouten '+A.errs);});
test('afleidingen: kruishoogte en mouw vanaf nek',async()=>{const d=JSON.parse(JSON.stringify(require('./harness').FAM));
  d.people[0].hist.push({d:'2026-12-01',m:{buitenbeen:110,schouder:50,arm:66}});d.people[0].known=[{t:'broek',f:{w:'36',l:'34'}}];
  const A=load({data:d});A.who('pa');A.go('merken');A.click('[data-cat="extra"]');
  const B=load({data:(()=>{const x=JSON.parse(JSON.stringify(d));x.people[0].known=[];delete x.people[0].hist[0].m.binnenbeen;x.people[0].hist.push({d:'2025-01-01',m:{buitenbeen:108,binnenbeen:86}});return x;})()});
  B.who('pa');B.go('merken');ok(/binnenbeen ±88 cm \(nieuwere buitenbeen 110 − jouw eigen kruishoogte 22\)/.test(B.text()),'eigen kruishoogte niet gebruikt: '+(B.text().match(/binnenbeen ±[^)]*\)/)||[''])[0]);
  ok(/mouwlengte vanaf nek 91 cm \(halve schouder \+ arm\)/.test(B.text()),'mouw vanaf nek niet afgeleid');});
};
