// Menu de movil del header (se carga en index.html y favoritos.html)
const menuBoton = document.querySelector('.menuBoton')
const botonMenu = document.querySelector('.boton-menu')

// al pulsar la hamburguesa se pone o se quita la clase activo (sin punto, es el nombre de la clase)
botonMenu.addEventListener('click', (e) => {
    e.stopPropagation()
    menuBoton.classList.toggle('activo')
})

// si se hace click en cualquier otro sitio, se cierra
document.addEventListener('click', () => {
    menuBoton.classList.remove('activo')
})
