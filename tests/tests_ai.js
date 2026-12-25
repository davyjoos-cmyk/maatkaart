module.exports=(test,ok,load,wait)=>{
test('Claude: sleutel, verzoek, foutmeldingen, tabel van foto',async()=>{const A=load();const w=A.w;A.who('ma');
  A.go('check');ok(!A.$('#ptai')&&/eigen Claude-sleutel/.test(A.text()),'zonder sleutel hoort er alleen een tip te staan');
  A.click('header [data-view="instellingen"]');ok(A.$('#aicard'),'instellingenkaart ontbreekt');
  A.$('#aikey').value='fout123';A.click('#aisave');ok(/sk-ant-/.test(A.$('#aimsg').textContent),'foute sleutel aanvaard');
  A.$('#aikey').value='sk-ant-test-abcd';A.click('#aisave');ok(JSON.parse(w.localStorage.getItem('maatkaart-ai')).key==='sk-ant-test-abcd','sleutel niet bewaard');
  ok(!JSON.stringify(JSON.parse(w.localStorage.getItem('maatkaart-v1')||'{}')).includes('sk-ant'),'sleutel lekt in de gegevens/back-up');
  let req=null;w.fetch=async(u,o)=>{req={u,o};return{ok:true,status:200,json:async()=>({content:[{type:'text',text:'{"kind":"body","unit":"cm","table":"Size\\tBust\\tWaist\\tHip\\nS\\t84-88\\t66-70\\t92-96\\nM\\t92-98\\t74-80\\t100-104\\nL\\t100-104\\t82-86\\t108-112"}'}]})};};
  const img=()=>{const b=new w.Blob(['x'],{type:'image/jpeg'});b._ready=true;return b;};
  A.go('check');ok(A.$('#ptai'),'fotoknop ontbreekt met sleutel');
  await w.MK.aiTable(img());await wait(20);
  const h=req.o.headers,body=JSON.parse(req.o.body);ok(req.u==='https://api.anthropic.com/v1/messages'&&h['x-api-key']==='sk-ant-test-abcd'&&h['anthropic-dangerous-direct-browser-access']==='true'&&h['anthropic-version'],'verkeerde aanvraag');
  ok(body.model==='claude-haiku-5-5'&&body.messages[0].content[0].type==='image','geen afbeelding of verkeerd model');
  ok(!/96|78|102/.test(JSON.stringify(body).replace(/"data":"[^"]*"/,'')),'maten van de persoon mogen niet meegestuurd worden');
  ok(/Bust/.test(A.$('#ptab').value)&&A.$('#ptm').value==='body'&&/Gelezen door Claude/.test(A.$('#pres').textContent)&&/Advies/.test(A.$("#pres").textContent),'tabel niet ingevuld of gelezen');
  w.fetch=async()=>({ok:false,status:401,json:async()=>({error:{type:'authentication_error'}})});await w.MK.aiTable(img());ok(/niet aanvaard/.test(A.$('#pres').textContent),'401 niet duidelijk');
  w.fetch=async()=>{throw new Error('net');};await w.MK.aiTable(img());ok(/internet/.test(A.$('#pres').textContent),'geen-internet niet duidelijk');
  A.click('header [data-view="instellingen"]');A.click('#aidel');ok(!w.localStorage.getItem('maatkaart-ai'),'sleutel niet gewist');});
};
