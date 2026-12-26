(()=>{
const base='https://paralelvr-agenda-default-rtdb.firebaseio.com/', el=id=>document.getElementById('ag-'+id)
const status=el('status'),list=el('list'),form=el('form'),fmt=new Intl.DateTimeFormat('es-PE',{timeZone:'America/Lima',dateStyle:'full',timeStyle:'short'})
let slot,busy=false
async function api(path,body){
 const r=await fetch(base+path+'.json'+(body?'?print=silent':''),{cache:'no-store',signal:AbortSignal.timeout(12000),...(body?{method:'PUT',body:JSON.stringify(body)}:{})})
 if(!r.ok)throw Error(String(r.status))
 if(!body)return r.json()
}
async function refresh(){
 form.hidden=true;list.replaceChildren();slot=null
 try{
 const slots=Object.entries(await api('horarios')||{}).filter(([id,t])=>/^s\d+$/.test(id)&&t>Date.now()).sort((a,b)=>a[1]-b[1])
 const states=await Promise.all(slots.map(([id])=>api('reservas/'+id+'/ocupado')))
 slots.forEach(([id,t],i)=>{
 if(states[i])return
 const b=document.createElement('button');b.type='button';b.textContent=fmt.format(t)
 b.onclick=()=>{if(busy)return;slot={id,t};for(const x of list.children)x.setAttribute('aria-pressed',String(x===b));form.hidden=false;status.textContent='Completa tus datos para reservar.';form.elements.nombre.focus()}
 list.append(b)
 })
 status.textContent=list.childElementCount?'Selecciona una de las horas disponibles.':'Por ahora no hay horarios abiertos. Escríbenos por WhatsApp para coordinar otra fecha.'
 }catch{status.textContent='No pudimos consultar los horarios. Recarga la página o escríbenos por WhatsApp.'}
}
form.onsubmit=async e=>{
 e.preventDefault();if(busy||!slot)return
 const {id,t}=slot,f=new FormData(form),nombre=f.get('nombre').trim(),tema=f.get('tema').trim()
 let telefono=f.get('telefono').replace(/[+ ()-]/g,'')
 if(!/^\d{9,15}$/.test(telefono)||nombre.length<2){status.textContent='Revisa tu nombre y tu número de WhatsApp.';status.scrollIntoView({block:'center'});return}
 if(telefono.length===9)telefono='51'+telefono
 busy=true;form.querySelector('button').disabled=true
 try{
 await api('reservas/'+id,{fecha:t,nombre,telefono,tema,ocupado:true})
 form.hidden=true;form.reset();list.replaceChildren();el('title').textContent='Reunión reservada'
 status.textContent=fmt.format(t)+'. Guarda la cita y coordina los detalles con Jesús por WhatsApp.'
 const stamp=n=>new Date(n).toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
 const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ParalelVR//Agenda//ES','BEGIN:VEVENT','UID:'+id+'@paralelvr.space','DTSTAMP:'+stamp(Date.now()),'DTSTART:'+stamp(t),'DTEND:'+stamp(t+1800000),'SUMMARY:Reunión con ParalelVR','END:VEVENT','END:VCALENDAR',''].join('\r\n')
 const a=el('cal');a.href=URL.createObjectURL(new Blob([ics],{type:'text/calendar'}));a.download='ParalelVR.ics';a.hidden=false
 el('chat').href='https://wa.me/51912576685?text='+encodeURIComponent('Hola Jesús, reservé una reunión para el '+fmt.format(t)+'. ¿Coordinamos los detalles?')
 }catch(err){
 await refresh();status.textContent=err.message==='401'||err.message==='403'?'El horario ya no está disponible. Elige otro o escríbenos.':'No pudimos verificar tu reserva. Antes de repetirla, consulta por WhatsApp.'
 }finally{busy=false;form.querySelector('button').disabled=false;status.scrollIntoView({block:'center'})}
}
refresh()
})()