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

//para cambiar el tema de la apgina y que se guarde
const botonLuna = document.querySelector('.botonLuna');
//ahora con lo que tenemos abajo hecho, comprobara si el item guardado es claro, si es asi pues pondra el tema claro aunque recargue
if (localStorage.getItem('tema') === "claro") {
    document.body.classList.add('claro')
}
//primero un escuchador al icono de la luna, cuando le hace click con toggle cambia su clase a la determinada o la de los colores claros
//ahora con localstorage para que no se vaya al recargar, si la clase es claro, al storage de tema le pone claro, si no, oscuro
botonLuna.addEventListener('click', () =>{
    document.body.classList.toggle('claro')
    if (document.body.classList.contains('claro')) {
        localStorage.setItem('tema', 'claro')
    }else{
        localStorage.setItem('tema', 'oscuro')
    }
})

