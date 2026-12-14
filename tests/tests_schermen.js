module.exports=(test,ok,load,wait)=>{
test('header: updateknop en instellingen',async()=>{const A=load({before:w=>{w.Capacitor={isNativePlatform:()=>true,Plugins:{AppUpdate:{install:async()=>({})}}};w.fetch=async()=>({ok:true,json:async()=>({name:'Maatkaart 9.1',assets:[{name:'maatkaart.apk',browser_download_url:'https://x/maatkaart.apk'}]})});}});
  ok(A.$('header [data-upd="check"]'),'updateknop niet in de header');A.click('header [data-upd="check"]');await wait(30);
  const box=A.$('header .updbox');ok(box&&!box.hidden&&/Nieuwe versie/.test(box.textContent)&&/9\.1/.test(box.textContent),'header toont geen nieuwe versie: '+(box&&box.textContent));
  ok(box.querySelector('[data-upd="go"]'),'knop Nu installeren ontbreekt');
  A.click('header [data-view="instellingen"]');ok(/Instellingen/.test(A.$('#app h2').textContent)&&A.$('#pname')&&A.$('#bkcard')&&/Meldingen/.test(A.text())&&/App bijwerken/.test(A.text()),'instellingen onvolledig');
  A.go('overzicht');ok(!A.$('#bkcard')&&!A.$('#pname'),'beheer staat nog in het overzicht');A.go('meten');ok(!A.$('#sheetgo')&&!A.$('#pname')&&A.$('#impbox'),'meten bevat nog afdrukken of profiel');
  A.go('afdrukken');ok(A.$('#sheetgo')&&A.$('.sheetprev svg'),'afdrukscherm zonder knoppen of voorbeeld');});
};
