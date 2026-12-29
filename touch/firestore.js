// Indicar el ID del proyecto confirmado. Sin ID, la demo funciona localmente.
window.touchProject = '';
if(window.touchProject){
 const root='https://firestore.googleapis.com/v1/projects/'+encodeURIComponent(window.touchProject)+'/databases/(default)/documents/paralelTouch/';
 const request=async(url,body)=>{
  const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(6000)});
  if(!response.ok)throw Error(response.status);
  return response.json()
 };
 const failed=()=>TouchRank.status('Sin sincronizar · Datos locales');
 const load=async game=>{
  TouchRank.status('Consultando Firestore…');
  try{
   const data=await request(root+game+':runQuery',{structuredQuery:{from:[{collectionId:'partidas'}],orderBy:[{field:{fieldPath:'time'},direction:'DESCENDING'}],limit:10}});
   const rows=data.filter(x=>x.document).map(({document:d})=>({id:d.name.split('/').pop(),alias:d.fields.alias.stringValue,points:Number(d.fields.points.integerValue),time:Number(d.fields.time.integerValue)}));
   TouchRank.merge(game,rows);TouchRank.status('Historial local y de Firestore')
  }catch{failed()}
 };
 async function put(game,r){
  try{
   await request(root+game+'/partidas?documentId='+r.id,{fields:{alias:{stringValue:r.alias},points:{integerValue:String(r.points)},time:{integerValue:String(r.time)}}});
   await load(game)
  }catch{failed()}
 }
 TouchRank.connect({load,put})
}
