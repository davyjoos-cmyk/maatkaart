module.exports=(test,ok,load,wait)=>{
const ocrStub=text=>w=>{w.Image=class{set src(v){setTimeout(()=>this.onerror&&this.onerror(),0);}};w.URL.createObjectURL=()=>'blob:x';w.URL.revokeObjectURL=()=>{};
  w.Capacitor={isNativePlatform:()=>true,Plugins:{Ocr:{recognize:async o=>{w.__ocr=o;return{text};}}}};};
async function scan(A,which){A.click(`[data-scan="${which}"]`);const i=A.$('#scanin');Object.defineProperty(i,'files',{value:[new A.w.File(['x'],'label.jpg',{type:'image/jpeg'})],configurable:true});i.dispatchEvent(new A.w.Event('change',{bubbles:true}));await wait(80);}
test('maatlabel scannen vult merk en maat in',async()=>{
  let A=load({before:ocrStub('ZARA\nMADE IN TURKEY\nEUR 38\nM\n100% COTTON')});A.who('ma');A.go('notities');await scan(A,'n');
  ok(A.$('#nb').value==='Zara','merk niet ingevuld: '+A.$('#nb').value);ok(A.$('#ns').value==='M (38)','maat niet ingevuld: '+A.$('#ns').value);ok(A.w.__ocr&&A.w.__ocr.data,'foto niet naar OCR gestuurd');
  A=load({before:ocrStub("LEVI'S\nW32 L34\n501")});A.who('pa');A.go('notities');await scan(A,'n');
  ok(A.$('#nc').value==='jeans'&&A.$('#ns').value==='32'&&A.$('#nsl').value==='34','jeans W/L niet herkend: '+A.$('#ns').value+'/'+A.$('#nsl').value);
  A=load({before:ocrStub('name it\n152 cm\n11-12 Y')});A.who('ki');A.go('kast');await scan(A,'k');ok(A.$('#ks').value==='152','kindermaat niet herkend in kleerkast: '+A.$('#ks').value);
  A=load({before:ocrStub('blabla')});A.who('ki');A.go('notities');await scan(A,'n');ok(/Geen maat herkend/.test(A.$('#nscanmsg').textContent),'geen melding bij mislukte scan');});
test('retourlijst met deadline en reden',async()=>{const A=load();A.who('pa');A.go('notities');
  A.set('#nb','Zalando','input');A.set('#ni','jas','input');A.set('#ns','XL','input');A.set('#nf','klein');A.set('#nrs','open');
  ok(!A.$('.retf').hidden,'retourvelden blijven verborgen');ok(A.$('#nrr').value==='te klein','reden volgt pasvorm niet');
  A.set('#nrd',new Date(Date.now()+3*864e5).toISOString().slice(0,10),'input');A.submit('#nform');
  const n=A.S().notes[0];ok(n&&n.rs==='open'&&n.ret==='te klein'&&n.rd,'retour niet bewaard: '+JSON.stringify(n));
  ok(/Retours/.test(A.text())&&/nog [23] dagen/.test(A.text()),'retourkaart toont geen deadline');
  A.go('overzicht');ok(/Nog terug te sturen/.test(A.text()),'geen herinnering op Overzicht');
  A.go('notities');A.click('[data-nret]');ok(A.S().notes[0].rs==='terug','teruggestuurd niet bewaard');A.go('overzicht');ok(!/Nog terug te sturen/.test(A.text()),'herinnering blijft staan');
  A.go('notities');ok(/Zalando: 1× \(1× te klein\)/.test(A.text()),'statistiek per merk ontbreekt');});
};
