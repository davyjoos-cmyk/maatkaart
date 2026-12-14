module.exports=(test,ok,load,wait)=>{
test('nieuwe maten: lage taille, ruglengte, bovenarm, pols, torso',async()=>{const A=load();
  A.who('pa');A.go('meten');A.click('[data-mmode="sil"]');for(const k of ['lagetaille','ruglengte','bovenarm','pols'])ok(A.$(`[data-sv="${k}"]`),k+' ontbreekt op het silhouet (man)');ok(!A.$('[data-sv="torso"]'),'torso hoort niet bij heren');
  A.who('ma');A.go('meten');ok(A.$('[data-sv="torso"]'),'torso ontbreekt (vrouw)');
  const tops=A.$$('.sil .sb').map(b=>[b.style.left?'L':'R',parseFloat(b.style.top)]);for(const side of ['L','R']){const ys=tops.filter(x=>x[0]===side).map(x=>x[1]).sort((a,b)=>a-b);const H=+(A.$('#sil').style.aspectRatio||'360/660').split('/')[1];ok(ys.every((y,i)=>!i||(y-ys[i-1])/100*H>=59),'vakjes overlappen in kolom '+side);}
  A.who('pa');A.go('meten');for(const [k,v] of Object.entries({lagetaille:104,ruglengte:50,bovenarm:36,pols:19}))A.$(`[data-sv="${k}"]`).value=v;A.click('#silsave');ok(!A.$('#chk'),'onterechte waarschuwing: '+(A.$('#chk')&&A.$('#chk').textContent));
  A.go('merken');A.click('[data-cat="jeans"]');ok(/Jeans met lage of normale stand/.test(A.text())&&/W40/.test(A.text()),'jeans lage taille ontbreekt');
  A.click('[data-cat="acc"]');ok(/horlogeband ±20,5 cm/.test(A.text()),'polsadvies ontbreekt');
  A.click('[data-cat="extra"]');ok(/Slim fit/.test(A.text())&&/Romplengte/.test(A.text()),'bovenarm/ruglengte-advies ontbreekt');
  A.go('overzicht');ok(/Jeans lage stand/.test(A.text()),'lage stand niet in overzicht');
  A.go('meten');A.$('[data-sv="pols"]').value=40;A.click('#silsave');ok(A.$('#chk')&&/Pols/.test(A.$('#chk').textContent),'pols 40 cm niet gemeld');A.click('[data-chkfix=""]');});
test('maattabel met biceps en torso',async()=>{const A=load();A.who('ma');A.go('meten');A.$('[data-sv="torso"]').value=150;A.$('[data-sv="bovenarm"]').value=29;A.click('#silsave');A.go('notities');
  A.$('#ptab').value='Size\tBust\tWaist\tHip\tTorso\nS\t84-88\t66-70\t92-96\t140-146\nM\t92-96\t74-78\t100-104\t146-152\nL\t100-104\t82-86\t108-112\t152-158';A.click('#ptgo');ok(/torso/.test(A.$('#pres').textContent),'torso niet gelezen');
  A.$('#ptab').value='Size Chest Biceps Length\nS 50 16 66\nM 53 17 68\nL 56 18.5 70';A.set('#ptm','garment');A.click('#ptgo');ok(/bovenarm/.test(A.$('#pres').textContent)&&/plat gemeten/.test(A.$('#pres').textContent),'biceps niet gelezen: '+A.$('#pres').textContent.slice(0,200));});
test('meetblad: één pagina met genummerde vakjes en uitleg',async()=>{const A=load();const h=A.w.MK.printSheet('d',null);
  ok((h.match(/class="pg"/g)||[]).length===1,'meer dan één pagina');ok(/<circle[^>]*fill="#f5c518"/.test(h),'geen genummerde bolletjes');
  const n=(h.match(/<li><span class="nr">\d+<\/span>/g)||[]).length;const exp=A.w.document.querySelectorAll('x').length||27;ok(n===exp,'uitleg voor '+n+' maten in plaats van '+exp);ok(/Torso-omtrek/.test(h)&&/Lage taille/.test(h),'nieuwe maten niet op het meetblad');
  const z=A.w.MK.printSheet('h',null,'zonder');ok((z.match(/class="pg"/g)||[]).length===1&&!/<li>/.test(z),'zonder uitleg bevat toch uitleg');
  const ap=A.w.MK.printSheet('m',null,'apart');ok((ap.match(/class="pg"/g)||[]).length===2&&/Zo meet je/.test(ap)&&/class="how lg"/.test(ap),'apart: geen tweede blad met uitleg');
  const big=+((z.match(/scale\(([\d.]+)\)/)||[])[1]);const small=+((h.match(/scale\(([\d.]+)\)/)||[])[1]);ok(big>small*1.3,'silhouet zonder uitleg niet groter ('+big+' / '+small+')');
  let html=null;A.w.open=()=>{const o={document:{open(){},write(x){html=x;},close(){}},focus(){},print(){}};return o;};
  A.who('pa');A.go('afdrukken');ok(A.$$('[data-smode]').length===3,'drie keuzes ontbreken');A.click('[data-smode="apart"]');A.click('#sheetgo');ok(html&&(html.match(/class="pg"/g)||[]).length===2&&/Papa/.test(html),'keuze apart opent niet het juiste blad');});
};
