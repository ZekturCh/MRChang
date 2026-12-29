/* Edita el contenido de campaña aquí. Las mecánicas no dependen de servicios externos. */
window.PARALEL_CONTENT = {
  brand: { name: 'ParalelVR', cyan: '#39d9ee', magenta: '#ed4da8' },
  games: [
    { id:'memoria', number:'01', name:'Memoria de marca', verb:'Encuentra las parejas.', description:'Voltea dos tarjetas y descubre las imágenes que coinciden.', action:'Voltea y recuerda', icon:'cards', color:'cyan', duration:90 },
    { id:'trivia', number:'02', name:'Trivia interactiva', verb:'Tu respuesta cuenta.', description:'Lee la pregunta y toca una de las tres respuestas. Cada acierto suma.', action:'Toca la respuesta', icon:'question', color:'violet', duration:90 },
    { id:'reflejos', number:'03', name:'Golpea y reacciona', verb:'Que no se te escape.', description:'Toca únicamente el objetivo iluminado antes de que cambie de posición.', action:'Toca el objetivo activo', icon:'reaction', color:'pink', duration:30 },
    { id:'rompecabezas', number:'04', name:'Rompecabezas', verb:'Cada pieza conecta.', description:'Arrastra las piezas de la bandeja hasta completar la imagen del tablero.', action:'Arrastra y arma', icon:'puzzle', color:'orange', duration:90 },
    { id:'punteria', number:'05', name:'Puntería touch', verb:'Ve directo al centro.', description:'Toca los blancos. Cuanto más cerca del centro aciertes, más puntos sumas.', action:'Apunta con el dedo', icon:'target', color:'cyan', duration:30 },
    { id:'frutas', number:'06', name:'Corta frutas', verb:'Desliza y suma.', description:'Desliza el dedo sobre las frutas que saltan para cortarlas. Puedes unir varias en un trazo.', action:'Desliza y corta', icon:'fruit', color:'lime', duration:30 }
  ],
  memory: [
    {id:'botella',name:'Botella',icon:'bottle',color:'#ffac55',message:'Tu producto también puede ser parte del juego.'},
    {id:'ideas',name:'Ideas',icon:'bulb',color:'#b7a0ff',message:'Una idea que se descubre jugando.'},
    {id:'energia',name:'Energía',icon:'bolt',color:'#ed4da8',message:'Energía para seguir participando.'},
    {id:'experiencia',name:'Experiencia',icon:'headset',color:'#39d9ee',message:'Otra forma de conectar con tu marca.'},
    {id:'naturaleza',name:'Naturaleza',icon:'leaf',color:'#bcf17e',message:'Tus mensajes, dentro de una experiencia.'},
    {id:'estrella',name:'Estrella',icon:'star',color:'#ffd369',message:'Una coincidencia. Un nuevo acierto.'}
  ],
  questions: [
    {question:'¿Cómo se juega en una pantalla touch?',answers:['Tocando o deslizando sobre la pantalla.','Con un control de consola.','Con un visor de realidad virtual.'],correct:0,explanation:'Tus manos toman el control directamente en la pantalla.'},
    {question:'¿Qué debes encontrar en el juego de memoria?',answers:['Las parejas de imágenes.','El botón más pequeño.','Un camino de obstáculos.'],correct:0,explanation:'Observa las imágenes y recuerda dónde están sus parejas.'},
    {question:'¿Qué gesto se usa para cortar las frutas?',answers:['Deslizar el dedo sobre ellas.','Girar la pantalla.','Mantener ambas manos levantadas.'],correct:0,explanation:'Un trazo puede cortar varias frutas y sumar varios aciertos.'},
    {question:'¿Qué se puede adaptar a una campaña?',answers:['Logo, colores y contenido compatible.','La gravedad del recinto.','El tamaño físico de cada visitante.'],correct:0,explanation:'Cada base permite personalizar distintos elementos visuales.'},
    {question:'En puntería, ¿qué toque suma más puntos?',answers:['El que cae cerca del centro.','El que toca el borde de la pantalla.','El que no alcanza ningún blanco.'],correct:0,explanation:'Los anillos del blanco distinguen la precisión de cada toque.'},
    {question:'¿Qué haces para completar un rompecabezas touch?',answers:['Arrastrar las piezas a su lugar.','Agitar la pantalla.','Presionar todas las piezas a la vez.'],correct:0,explanation:'La imagen se completa con un arrastre a la vez.'}
  ]
};
