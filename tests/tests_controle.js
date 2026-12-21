module.exports=(test,ok,load,wait)=>{
test('controle: lange maat, datum, nieuwe persoon, verwijderen, meetlint',async()=>{
  let A=load();A.go('overzicht');ok(/Lange maat\s*110/.test(A.text()),'lange maat heren moet 2×56−2 = 110 zijn');
  const d=new A.w.Date();const loc=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;A.who('pa');A.go('meten');ok(A.$('#mdate,[type=date]').value===loc,'datum van vandaag is niet de lokale datum');
  const cnt=()=>A.$$('#people [data-pid]').length;const n=cnt();A.click('[data-add]');ok(A.$('#nwdlg')&&cnt()===n,'+ maakt meteen een persoon aan i.p.v. te vragen');
  A.click('[data-addok]');ok(A.$('#nwdlg')&&/naam/i.test(A.$('#nwmsg').textContent),'lege naam wordt aanvaard');
  A.$('#nwname').value='Oma';A.$('#nwtype').value='d';A.click('[data-addok]');const q=A.S().people.find(x=>x.name==='Oma');ok(q&&q.type==='d'&&!A.$('#nwdlg')&&/Afmetingen van Oma/.test(A.text()),'nieuwe persoon niet goed aangemaakt');
  A.click('[data-add]');A.click('[data-addno]');ok(!A.$('#nwdlg')&&cnt()===n+1,'annuleren werkt niet');
  const data=JSON.parse(JSON.stringify(require('./harness').FAM));data.closet=[{id:'k1',p:'ki',item:'jas'}];data.wish=[{id:'w1',p:'ki',item:'muts'}];data.refs=[{id:'r1',p:'ki'}];
  A=load({data});A.who('ki');A.click('header [data-view="instellingen"]');A.click('#pdel');A.click('#pdel');ok(!A.S().closet.length&&!A.S().wish.length&&!A.S().refs.length,'gegevens van verwijderde persoon blijven achter');
  const d2=JSON.parse(JSON.stringify(require('./harness').FAM));d2.people[2].hist.push({d:'2026-12-01',m:{lengte:168}});d2.people[1].hist[0].m.lengte=168;
  A=load({data:d2});A.go('overzicht');await wait(20);const tx=[...A.$$('#tape text')].map(t=>t.textContent).join('|');ok(/Mama & Kind 168|Kind & Mama 168/.test(tx),'gelijke lengtes overlappen op het meetlint: '+tx);});
};
