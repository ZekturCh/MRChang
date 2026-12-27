'use strict';
document.body.classList.add('js');
const menuButton = document.querySelector('.menu-toggle');
const siteNav = document.getElementById('site-nav');
function closeMenu() { if (!menuButton || !siteNav) return; siteNav.classList.remove('is-open'); menuButton.setAttribute('aria-expanded', 'false'); }
if (menuButton && siteNav) {
  menuButton.addEventListener('click', () => { const open = menuButton.getAttribute('aria-expanded') !== 'true'; menuButton.setAttribute('aria-expanded', String(open)); siteNav.classList.toggle('is-open', open); });
  siteNav.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') { closeMenu(); menuButton.focus(); } });
  document.addEventListener('click', event => { if (!event.target.closest('.site-header')) closeMenu(); });
  window.matchMedia('(min-width: 921px)').addEventListener('change', closeMenu);
}
const params = new URLSearchParams(window.location.search);
const cards = Array.from(document.querySelectorAll('[data-category]'));
const filters = Array.from(document.querySelectorAll('[data-filter]'));
const search = document.getElementById('buscar-juego');
let category = ['touch', 'motion', 'vr'].includes(params.get('formato')) ? params.get('formato') : 'all';
let goal='all';
const goals=[...document.querySelectorAll('[data-goal]')];
const fold=v=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function filterCards() {
  goals.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.goal===goal)));
  const query = search ? search.value.trim().toLocaleLowerCase('es') : '';
  let count = 0;
  cards.forEach(card => { const visible = (category === 'all' || card.dataset.category === category) && (goal==='all'||card.dataset.goals.split(' ').includes(goal)) && fold(card.textContent+' '+({touch:'pantalla táctil',motion:'motion tracking movimiento sin mandos',vr:'realidad virtual visor'})[card.dataset.category]).includes(fold(query)); card.hidden = !visible; if (visible) count++; });
  filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === category)));
  const countNode = document.getElementById('resultados');
  if (countNode) countNode.textContent = count + (count === 1 ? ' experiencia disponible en el catálogo' : ' experiencias disponibles en el catálogo');
  const empty = document.getElementById('sin-resultados');
  if (empty) empty.hidden = count !== 0;
}
filters.forEach(button => button.addEventListener('click', () => { category = button.dataset.filter; filterCards(); }));
if (search) search.addEventListener('input', filterCards);
goals.forEach(b=>b.addEventListener('click',()=>{goal=b.dataset.goal;filterCards()}));
document.querySelectorAll('[data-pack]').forEach(a=>a.addEventListener('click',e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 e.preventDefault();category=a.dataset.pack;goal='all';search.value='';filterCards();
 document.getElementById('explorar').scrollIntoView();
}));
if (filters.length) filterCards();
const form = document.getElementById('cotizacion');
if (form) {
  const game = form.elements.namedItem('juego');
  const agency = form.elements.namedItem('tipo');
  const quoteTitle = document.getElementById('quote-title');
  const quoteDetail = document.getElementById('quote-detail');
  const packages = { touch: { price: 'S/ 1,500 + IGV', label: 'Touch', note: 'Pantalla de 55 pulgadas y movilidad en zona de cobertura de Lima. Hasta 4 horas con operador o hasta 8 horas sin operador. Día adicional de pantalla S/ 650 + IGV. Internet en vivo aparte si no lo proporciona el cliente.' }, motion: { price: 'S/ 1,900 + IGV', label: 'Movimiento', note: 'Configuración básica; duración y montaje por confirmar.' }, vr: { price: 'S/ 2,500 + IGV', label: 'VR', note: 'Un juego para un jugador por turno. Un visor en uso y otro de repuesto, pantalla de 55 pulgadas, transporte y un operador hasta 4 horas. Necesitas corriente y un área de 2 × 2 m (mínimo 1,50 × 1,50 m). Para 2 a 4 jugadores simultáneos según el juego, más horas o días, solicita una cotización adicional.' } };
  const second=form.elements.namedItem('segundo');
  const modeSelect=form.elements.namedItem('modalidad');
  if(second)for(const opt of game.options)if(opt.dataset.format==='touch')second.add(new Option(opt.textContent,opt.value));
  const motionExtra=form.elements.namedItem('extraMotion');
  if(motionExtra&&['pantalla','panel'].includes(params.get('extra')))motionExtra.value=params.get('extra');
  function updateQuote() {
    const selected = game.selectedOptions[0];
    const pack = selected && packages[selected.dataset.format];
    const mode=document.getElementById('modo-touch');
    if(mode)mode.hidden=selected?.dataset.format!=='touch';
    const touch=selected?.dataset.format==='touch';
    if(second){
      document.getElementById('otro-touch').hidden=!touch;
      if(!touch||second.value===game.value)second.value='';
      for(const item of second.options)item.disabled=!!item.value&&item.value===game.value;
    }
    if(!touch&&modeSelect)modeSelect.selectedIndex=0;
    const motion=selected?.dataset.format==='motion';
    if(motionExtra){
      document.getElementById('extra-motion').hidden=!motion;
      if(!motion)motionExtra.value='base';
      if(selected?.value==='luces-led')motionExtra.value='panel';
      motionExtra.disabled=selected?.value==='luces-led';
    }
    if (!pack) { quoteTitle.textContent = 'Elige una experiencia'; quoteDetail.textContent = 'Puedes consultar disponibilidad directamente por WhatsApp.'; return; }
    if(motion){
      const opt=motionExtra?.value||'base';
      const price={base:'1,900',pantalla:'3,000',panel:'2,750'}[opt];
      quoteTitle.textContent='Motion · S/ '+price+' + IGV por jornada';
      const detail={base:'Pantalla de 65 pulgadas horizontal o vertical.',pantalla:'Incluye el adicional de S/ 1,100 + IGV por la pantalla LED de 1,50 × 2 m.',panel:'Incluye el adicional de S/ 850 + IGV por el panel decorativo de luces de aproximadamente 4 × 2 m.'}[opt];
      quoteDetail.textContent='Un juego con adaptación visual, laptop, cámara y operador hasta 4 horas. '+detail+' Usar menos horas no reduce el precio. Confirmamos el espacio y cotizamos extensiones por separado.'+(game.value==='luces-led'?' Falta definir el juego base.':'');
      return;
    }
    const extended=touch&&modeSelect?.value==='ampliado';
    quoteTitle.textContent = extended?'Touch · S/ 1,700 + IGV por una jornada, sujeto a revisión':pack.label + ' · Paquete base ' + pack.price;
    quoteDetail.textContent = 'Juego de catálogo, adaptación visual, equipos y pantalla. ' + (selected.dataset.format==='touch'?'':'Incluye operador. ') + (touch?'Hasta dos juegos en la misma pantalla y jornada. ':'') + (extended?'Incluye S/ 200 + IGV por ampliar el operador a 8 horas si el juego lo permite. Día adicional de la misma pantalla S/ 650 + IGV, solo alquiler.':pack.note) + ' Usar menos horas no reduce el precio. Confirmamos alcance, logística y disponibilidad antes de reservar.';
  }
  const requested = params.get('juego');
  if (requested && Array.from(game.options).some(option => option.value === requested)) game.value = requested;
  else if (category !== 'all') { const option = Array.from(game.options).find(item => item.dataset.format === category); if (option) game.value = option.value; }
  if (params.get('agencia') === 'si') agency.value = 'Agencia / productora';
  motionExtra?.addEventListener('change',updateQuote);
  game.addEventListener('change', updateQuote);
  modeSelect?.addEventListener('change',updateQuote);
  updateQuote();
  const date = form.elements.namedItem('fecha');
  const now = new Date();
  date.min = now.getFullYear() + '-' + String(now.getMonth()+1).padStart(2,'0') + '-' + String(now.getDate()).padStart(2,'0');
  const requestLink = document.getElementById('consulta-whatsapp');
  function updateMessage() {
    const selected = game.selectedOptions[0];
    const selectedDate = date.value;
    const readableDate = selectedDate ? selectedDate.split('-').reverse().join('/') : 'Por confirmar';
    const city = form.elements.namedItem('ciudad').value.trim() || 'Por confirmar';
    const text = ['Hola ParalelVR, quiero consultar disponibilidad y cotización.', 'Experiencia: ' + selected.textContent, 'Fecha: ' + readableDate, 'Ciudad: ' + city, 'Cliente: ' + agency.value, quoteTitle.textContent, ...(selected.dataset.format==="vr"?["VR individual · un jugador por turno, hasta 4 horas con operador"]:[]), ...(selected.dataset.format==='motion'&&motionExtra?['Configuración Motion: '+motionExtra.selectedOptions[0].textContent,...(game.value==='luces-led'?['Juego base por definir']:[])]:[]), ...(selected.dataset.format==='touch'&&form.elements.modalidad?['Modalidad Touch: '+modeSelect.selectedOptions[0].textContent,...(second?.value?['Segundo juego incluido: '+second.selectedOptions[0].textContent]:[])]:[]), 'Quiero confirmar personalización, montaje y precio final para reservar.'].join('\n');
    requestLink.href = 'https://wa.me/51912576685?text=' + encodeURIComponent(text);
  }
  form.addEventListener('input', updateMessage);
  form.addEventListener('change', updateMessage);
  requestLink.addEventListener('click', event => { if (!form.reportValidity()) event.preventDefault(); });
  form.addEventListener('submit', event => { event.preventDefault(); if (form.reportValidity()) requestLink.click(); });
  updateMessage();
}

document.querySelectorAll('.pv-try').forEach(toggle=>{
  const poster=toggle.previousElementSibling, label=toggle.textContent;
  let cleanup=()=>{};
  toggle.addEventListener('click',()=>{
    if(poster.hidden){cleanup();return}
    const stage=document.createElement('div'),help=document.createElement('small');
    stage.className='pv-stage';help.className='pv-help';help.setAttribute('role','status');
    poster.hidden=true;poster.after(stage,help);toggle.textContent='Cerrar muestra';
    toggle.setAttribute('aria-expanded','true');
    let timer;
    cleanup=()=>{
      clearTimeout(timer);stage.remove();help.remove();poster.hidden=false;
      toggle.textContent=label;toggle.setAttribute('aria-expanded','false');
    };
    if(toggle.dataset.demo==='memoria'){
      help.textContent='Toca dos tarjetas iguales. En tu evento pueden mostrar fotos de tus productos.';
      const deck=['◆','●','★','◆','●','★'];
      for(let i=5;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
      let first,locked=false,pairs=0;
      deck.forEach((symbol,i)=>{
        const card=document.createElement('button');card.type='button';
        function hide(){card.textContent='?';card.setAttribute('aria-label','Tarjeta '+(i+1))}
        hide();stage.append(card);
        card.onclick=()=>{
          if(locked||first===card)return;
          card.textContent=symbol;card.removeAttribute('aria-label');
          if(!first){first=card;return}
          if(first.textContent===symbol){
            first.disabled=card.disabled=true;first=null;
            help.textContent=++pairs===3?'¡Completaste las tres parejas!':'¡Pareja! Sigue buscando.';
          }else{
            locked=true;timer=setTimeout(()=>{first.textContent='?';first.setAttribute('aria-label','Tarjeta '+(Array.from(stage.children).indexOf(first)+1));hide();first=null;locked=false},800);
          }
        };
      });
      stage.firstChild.focus({preventScroll:true});
    }else{
      stage.innerHTML='<span style="bottom:43px">🤖</span><span style="bottom:66%;left:80%">★</span><input type="range" value="50" aria-label="Mover el avatar debajo de la estrella">';
      const [player,star,slider]=stage.children;
      let score=0;
      help.textContent='Desliza la barra para atrapar tres estrellas. En el evento, una cámara sigue tu cuerpo.';
      slider.oninput=()=>{
        const x=7+.86*Number(slider.value);player.style.left=x+'%';
        if(Math.abs(x-parseFloat(star.style.left))<7){
          score++;
          if(score===3){star.hidden=true;slider.disabled=true;help.textContent='¡Tres de tres! En el evento juegas moviendo el cuerpo, sin mandos.';return}
          star.style.left=(score===1?20:70)+'%';help.textContent=score+' de 3. Mueve el personaje hacia la estrella.';
        }
      };
      slider.oninput();slider.focus({preventScroll:true});
    }
  });
});
document.querySelectorAll('[data-preview]').forEach(link=>link.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  category=goal='all';search.value='';filterCards();
  const card=document.getElementById(link.dataset.preview);
  const button=card.querySelector('.pv-try');
  if(button.getAttribute('aria-expanded')==='false')button.click();
  card.scrollIntoView({block:'center'});
}));

if(document.querySelector('[data-film]')){
  const modal=document.createElement('dialog');
  modal.className='field-dialog';
  modal.setAttribute('aria-labelledby','film-label');
  modal.innerHTML='<header><strong id="film-label"></strong><button type="button" class="film-play">Cerrar ×</button></header><video controls muted playsinline preload="none"></video><p hidden>El video no se pudo cargar. Vuelve a intentarlo.</p>';
  document.body.append(modal);
  const player=modal.querySelector('video'), error=modal.querySelector('p');
  modal.querySelector('button').onclick=()=>modal.close();
  modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
  modal.addEventListener('close',()=>{player.pause();player.removeAttribute('src');player.load()});
  player.onerror=()=>{if(modal.open)error.hidden=false};
  for(const open of document.querySelectorAll('[data-film]')){
    open.setAttribute('aria-haspopup','dialog');
    open.onclick=()=>{
      modal.querySelector('strong').textContent=open.getAttribute('aria-label').replace('Ver video de ','');
      error.hidden=true;
      player.src='/assets/eventos/'+open.dataset.film+'.mp4';
      modal.showModal();
      player.play().catch(()=>{});
    };
  }
}
