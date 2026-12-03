// JavaScript del catálogo (index.html)
import { obtenerSeries } from "./api.js";
//de milista.js solo necesitamos el texto del boton "Mi lista" de la ventana modal
import { textoMiLista } from "./milista.js";

//creamos el array de series vacio y a ese le metemos el valor del fetch de la api, osea el array de objetos que trae
let series = [];

async function iniciar() {
    try {
        series = await obtenerSeries()
        console.log(series[0])
        renderizar(series);
        renderizarBotones(series)
    } catch (error) {
        console.error(error)
    }
}

//aqui creamos el padre vacio en html donde iran las peliculas y una funcion renderizar para que las pinte y la podamos usar tanto para el original
//como para los arrays que salgan de filtrado o orden, esta e para pintar basicamente
const padreSeries = document.querySelector('.padreSeries')

function renderizar(array) {
    padreSeries.innerHTML = ""
    array.forEach(({ image, name, genres, rating, id }) => {
        const serie = document.createElement('article')
        serie.classList.add('claseSerie', 'col')
        serie.dataset.id = id

        const imagen = image?.medium ?? "https://placehold.co/210x295?text=Sin+imagen"
        const generos = genres.length > 0 ? genres.join(", ") : "Sin géneros"
        const nota = rating.average ?? "Sin nota"
        const claseEstrella = favoritos.includes(id) ? 'bi-star-fill' : 'bi-star'

        serie.innerHTML = `
            <div class="tarjeta card h-100 border-0 overflow-hidden hover-lift">
                <img src="${imagen}" alt="${name}" class="card-img-top w-100 object-fit-cover">
                <i class="icono-estrella bi ${claseEstrella} position-absolute top-0 end-0 m-3 p-3 rounded-circle fg-warning fs-lg" role="button" aria-label="Añadir a favoritos"></i>
                <div class="card-body gap-2">
                    <p class="d-flex align-items-center gap-2 fw-semibold m-0"><i class="bi bi-star-fill fg-warning"></i>${nota}</p>
                    <h3 class="titulo-tarjeta fs-md text-truncate m-0">${name}</h3>
                    <p class="fg-3 fs-sm text-truncate m-0">${generos}</p>
                </div>
            </div>
        `
        padreSeries.appendChild(serie)
    });
}

//una vez tenemos la funcion de renderizar ahora vamos con los 3 estados, que van a ser los 3 filtros: el orden, genero y nombre
let orden = "Por defecto"
let generoActivo = null
let textoBusqueda = ""
let favorito = false

//aqui creamos la funcion que va a aplicar todos los filtros
function aplicarFiltros() {
    let arrayFiltrado = [...series]
    //filtrar por genero: usamos un filter para que segun el estado del genero, filtre por las series que lo contengan en su lista de generos
    if (generoActivo) {
        arrayFiltrado = arrayFiltrado.filter(({genres}) => genres.includes(generoActivo))
    }

    //filtrar por nombre: aqui segun lo que se escriba en la barra y se ponga en la variable ira 
    // comparando letra por letra y cogera el que todas coincidan
    if (textoBusqueda) {
        arrayFiltrado = arrayFiltrado.filter(({name}) => (name.toLowerCase()).includes(textoBusqueda.toLocaleLowerCase()))
    }

    //ordenar: Aqui con 2 sorts, uno para ordenar de mayor a menor y otro al reves, si no son estos el orden es por defecto
    if (orden === "Puntuacion: Mayor a Menor") {
        arrayFiltrado = arrayFiltrado.sort((a,b) => b.rating.average - a.rating.average)
    } else if (orden === "Puntuacion: Menor a Mayor") {
        arrayFiltrado = arrayFiltrado.sort((a,b) => a.rating.average - b.rating.average)
    }
    //al final tenemos la funcion de renderizado, todos comparten el array final, el filtrado, asi podemos filtrar por varias cosas a la vez
    renderizar(arrayFiltrado)
}

//listener al padre de los botones de generos que registre el click en un boton y segun ese boton, le ponga su contenido al estado y filtre por eso
const padreGeneros = document.querySelector('.botones-generos')
padreGeneros.addEventListener('click', (e) =>{
    e.stopPropagation()
    const botonGenero = e.target.closest('button')
    //si se clica en el hueco entre botones no hay boton, asi que no hacemos nada
    if (!botonGenero) return
    //si pulsa "Todos" quitamos el filtro de genero
    generoActivo = botonGenero.textContent === 'Todos' ? null : botonGenero.textContent
    //cerramos el desplegable de movil (en PC no hace nada porque md:d-flex le gana al d-none)
    padreGeneros.classList.add('d-none')
    aplicarFiltros()
})

//boton de generos que solo sale en movil: abre y cierra el desplegable de generos
const botonGeneros = document.querySelector('.boton-generos')
botonGeneros.addEventListener('click', (e) =>{
    e.stopPropagation()
    padreGeneros.classList.toggle('d-none')
})

//lo mismo para la barra de busqueda y que filtre por nombre
const barraBusqueda = document.querySelector('.barra')
barraBusqueda.addEventListener('input', (e) =>{
    textoBusqueda = e.target.value
    aplicarFiltros()
})

//esto los eventos de botones que filtren por el orden
const botonOrden = document.querySelector('.boton-orden')
const botonesOrden = document.querySelector('.botones-orden')
botonOrden.addEventListener('click', (e) =>{
    e.stopPropagation()
    botonesOrden.classList.toggle('activo')
})

botonesOrden.addEventListener('click', (e) =>{
    e.stopPropagation()
    const botonPulsado = e.target.closest('button')
    orden = botonPulsado.textContent
    aplicarFiltros()
})

document.addEventListener('click', (e) =>{
    e.stopPropagation()
    botonesOrden.classList.remove('activo')
    padreGeneros.classList.add('d-none')
})



//ahora vamos a hacer lo de la ventana modal, lo que buscamos es que cuando le demos click a una pelicula se active una seccion oculta que con una funcion
//de renderizar pinte los datos de la pelicula en una ventana y veamos mas detalles y podamos ponerla como favorito
const ventanaModal = document.querySelector('.ventana-modal')

//cierra la ventana modal, la usan la X, el clic fuera y la tecla escape
function cerrarVentana() {
    ventanaModal.classList.remove('abierta')
    ventanaModal.classList.add('d-none')
}

function renderizarEnVentanaModal({id, name, image, rating, genres, network, summary}) {
    ventanaModal.innerHTML = ``
    
    const imagenVentana = image?.medium ?? "https://placehold.co/210x295?text=Sin+imagen"
    const generosVentana = genres.length>0 ? genres.join(", ") : "Sin generos"
    const notaVentana = rating.average ?? "No tiene nota"
    const pais = network?.country?.name ?? "no sale el pais"
    const descripcion = summary ?? "<p>Esta pelicula no tiene descripcion</p>"
    //guardamos el id en la ventana para saber que serie marcar al clicar su estrella
    ventanaModal.dataset.id = id
    const claseEstrella = favoritos.includes(id) ? 'bi-star-fill' : 'bi-star'
    //guardamos la portada en una variable CSS para usarla de fondo en la mitad derecha
    const portadaFondo = image?.original ?? image?.medium
    ventanaModal.style.setProperty('--portada', portadaFondo ? `url("${portadaFondo}")` : 'none')

    const serieAPintar = document.createElement('div')
    serieAPintar.classList.add('claseSerieVentana', 'position-relative', 'd-flex', 'flex-column', 'md:flex-row', 'gap-7')

    serieAPintar.innerHTML = `
        <i class="cerrar-ventana bi bi-x-lg position-absolute top-0 end-0 fs-xl" role="button" aria-label="Cerrar"></i>
        <div class="parte-izq d-flex flex-column gap-3 flex-shrink-0">
            <img class="poster-ventana rounded object-fit-cover" src="${imagenVentana}" alt="${name}">
        </div>
        <div class="parte-der d-flex flex-column gap-4 min-w-0">
            <h3 class="fs-4xl m-0 pe-9">${name}</h3>
            <div class="d-flex align-items-center gap-5">
                <p class="d-flex align-items-center gap-2 fs-lg fw-bold m-0"><i class="bi bi-star-fill fg-warning"></i>${notaVentana}</p>
                <i class="estrella-ventana bi ${claseEstrella} fg-warning fs-xl" role="button" aria-label="Añadir a favoritos"></i>
                <button class="boton-mi-lista btn-outline theme-warning btn-sm rounded-pill fw-semibold px-5">${textoMiLista(id)}</button>
            </div>
            <p class="fg-3 m-0"><i class="bi bi-globe"></i> ${pais}</p>
            <p class="m-0"><span class="fw-semibold">Géneros:</span> <span class="fg-3">${generosVentana}</span></p>
            <div class="resumen-ventana border-top pt-4">${descripcion}</div>
        </div>
    `
    ventanaModal.appendChild(serieAPintar)
}
//ponemos un escuchador en el padre que tiene a todas las series, que no se propague el evento para que al hacer click haga caso al click a la tarjeta
//y no haga como que clico al document, que le quite la clase d-none que evita que se vea, declaramos como seleccionado el article al que le dimos
//sacamos su id para compararlo con un find a todo el array, para ver si hay alguno que coincida y si es asi que se pinte lo de esa pelicula

padreSeries.addEventListener('click', (e) =>{
    e.stopPropagation()
    const serieSeleccionada = e.target.closest('article')
    //si se clica en el hueco entre tarjetas no hay article, asi que no hacemos nada
    if (!serieSeleccionada) {
        return
    }
    ventanaModal.classList.remove('d-none')
    ventanaModal.classList.add('abierta')
    const idDeLaSeleccionada = serieSeleccionada.dataset.id;
    const serieSeleccionadaFinal = series.find(({id}) => id === Number(idDeLaSeleccionada))
    renderizarEnVentanaModal(serieSeleccionadaFinal)
})

//para cerrarla usamos el document en fase de captura (el true del final), asi se ejecuta antes que cualquier otro listener
//si la ventana esta abierta y el clic es fuera de ella, paramos la propagacion: el clic se queda aqui y no llega
//a la tarjeta de debajo, ni a su estrella, ni a los generos, solo se cierra la ventana
document.addEventListener('click', (e) =>{
    const abierta = !ventanaModal.classList.contains('d-none')
    if (abierta && !ventanaModal.contains(e.target)) {
        e.stopPropagation()
        cerrarVentana()
    }
}, true)

//clics dentro de la ventana: la X la cierra y la estrella añade o quita de favoritos, el resto de clics no hacen nada
ventanaModal.addEventListener('click', (e) =>{
    if (e.target.closest('.cerrar-ventana')) {
        cerrarVentana()
        return
    }
    const estrella = e.target.closest('.estrella-ventana')
    if (!estrella) {
        return
    }
    const id = Number(ventanaModal.dataset.id)
    const esFavorito = alternarFavorito(id)
    estrella.classList.toggle('bi-star-fill', esFavorito)
    estrella.classList.toggle('bi-star', !esFavorito)
    //tambien actualizamos la estrella de esa tarjeta en el catalogo para que coincidan
    const estrellaTarjeta = padreSeries.querySelector(`article[data-id="${id}"] .icono-estrella`)
    if (estrellaTarjeta) {
        estrellaTarjeta.classList.toggle('bi-star-fill', esFavorito)
        estrellaTarjeta.classList.toggle('bi-star', !esFavorito)
    }
})

//evento keydown en el document para que si se pulsa la tecla escape se cierre el desplegable de orden y la ventana modal
document.addEventListener('keydown', (e) =>{
    if (e.key === 'Escape') {
        botonesOrden.classList.remove('activo')
        padreGeneros.classList.add('d-none')
        cerrarVentana()
    }
})

const padreBotones = document.querySelector('.botones-generos')
function renderizarBotones(array) {
    padreBotones.innerHTML = '';

    //empezamos el array con "Todos" para que sea el primer boton y sirva para quitar el filtro
    const generosSinRepetir = ['Todos']

    array.forEach(({genres}) => {
        genres.forEach(genero => {
            if (!generosSinRepetir.includes(genero)) {
                generosSinRepetir.push(genero)
            }
        });
    });

    generosSinRepetir.forEach(genero => {
        const botonGenero = document.createElement('button')
        botonGenero.classList.add('btn-outline', 'theme-warning', 'btn-sm', 'rounded-pill', 'px-5', 'clase-boton-genero')
        botonGenero.innerHTML = `${genero}`
        padreBotones.appendChild(botonGenero)
    });
}

iniciar()
