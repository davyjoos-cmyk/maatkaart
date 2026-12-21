module.exports=(test,ok,load,wait)=>{
test('nieuwe merken: C&A (en sublabels), Paprika, Kiabi, HEMA, s.Oliver, New Balance',async()=>{const A=load();
  const card=(name)=>A.$$('.brand').find(b=>(b.querySelector('h3')||{}).textContent&&b.querySelector('h3').textContent.startsWith(name));
  A.who('pa');A.go('merken');let c=card('C&A (Angelo Litrico');ok(c&&/^(S|M|L|XL|XXL)/.test(c.querySelector('.size').textContent),'C&A heren geeft geen maat');
  ok(card('Kiabi')&&card('HEMA')&&card('New Balance'),'Kiabi/HEMA/New Balance heren ontbreken');
  A.set('#bq','angelo','input');ok(card('C&A (Angelo Litrico')&&!card('Kiabi'),'zoeken op Angelo Litrico werkt niet');A.set('#bq','','input');
  A.who('ma');A.go('merken');c=card('Paprika');ok(c&&/^4[2-9]|^5[0-4]/.test(c.querySelector('.size').textContent),'Paprika geeft geen maat: '+(c&&c.textContent.slice(0,80)));
  ok(card('C&A (Yessica')&&card('s.Oliver'),'C&A dames of s.Oliver ontbreken');
  A.who('ki');A.go('merken');ok(card('C&A meisjes')&&card('Kiabi meisjes (plus)')&&card('HEMA meisjes'),'meisjestabellen ontbreken');
  A.who('pa');A.go('winkel');A.set('#wq','Angelo Litrico','input');ok(A.$('#wq').value==='C&A'&&A.$$('.stile').length>0,'winkel herkent Angelo Litrico niet');
  const d=JSON.parse(JSON.stringify(require('./harness').FAM));d.notes=[{id:'n1',p:'pa',d:'2026-01-01',brand:'Canda',cat:'boven',size:'L',fit:'klein'},{id:'n2',p:'ma',d:'2026-01-02',brand:'Yessica',cat:'boven',size:'M',fit:'klein'}];
  const B=load({data:d});B.who('ma');B.go('merken');const cc=B.$$('.brand').find(b=>/^C&A \(Yessica/.test((b.querySelector('h3')||{}).textContent||''));ok(cc&&/(valt|viel) klein/i.test(cc.textContent),'aankopen bij Canda/Yessica tellen niet mee voor C&A');
  ok(A.errs.length===0&&B.errs.length===0,'fouten');});
};
