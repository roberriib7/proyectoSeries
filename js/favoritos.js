
// creamos el array de series favoritas, usamos json parse para convertir texto en un array
// los guardamos en localstorage y con getitem busca los elementos con la clave favoritos y te los devuelve
//sino crea un array vacio
let favoritos = JSON.parse(localStorage.getItem('favoritos')) ?? []

//funcion para guardar dentro de local storage un elemento como favoriton en formato de texto
function guardarFavoritos() {
    localStorage.setItem('favoritos', JSON.stringify(favoritos))
}

//añade o quita una serie de favoritos y devuelve si ha quedado como favorita o no
//la usan la estrella de la tarjeta y la estrella de la ventana modal
function alternarFavorito(id) {
    if (favoritos.includes(id)) {
        favoritos = favoritos.filter((idFavorito) => idFavorito !== id)
    } else {
        favoritos.push(id)
    }
    guardarFavoritos()
    return favoritos.includes(id)
}

const padreSeries = document.querySelector('.padreSeries')

//como padre series esta vacio al principio, primero tenemos que comprobar que hay elementos, una vez los hay podemos hacer el evento
if (padreSeries) {
    padreSeries.addEventListener('click', (e) =>{
    //sacamos la estrella a la que hemos clicado
    const estrella = e.target.closest('.icono-estrella')
    if (!estrella) {
        return
    }
    //paramos su propagacion para quedarnos con la estrella solo
    e.stopPropagation()
    //sacamos el id de la tarjeta que contiene a esa estrella con un closest article
    const id = Number(estrella.closest('article').dataset.id)
    //añadimos o quitamos la serie y segun el resultado ponemos la estrella llena o vacia
    const esFavorito = alternarFavorito(id)
    estrella.classList.toggle('bi-star-fill', esFavorito)
    estrella.classList.toggle('bi-star', !esFavorito)
}, true)
//el true es para que actue en captura en vez de burbuja, osea que no se abra la ventana de detalle al darle a la estrella
}



//esta parte ya es solo la de pintar los favoritos, funcion renderizar o si no hay nda que avise
const arrayFavoritos = document.querySelector('.array-favoritos')

function renderizarFavoritos(array) {
    arrayFavoritos.innerHTML = ""
    // si no hay ninguna favorita ponemos un mensaje
    if (array.length === 0) {
        arrayFavoritos.innerHTML = `
            <div class="w-100 d-flex flex-column align-items-center gap-3 py-12 text-center">
                <i class="bi bi-star fg-warning fs-5xl"></i>
                <p class="fs-lg m-0">Todavia no tienes favoritos</p>
                <a class="btn-solid theme-warning rounded-pill fw-semibold px-7 py-3" href="index.html">Ir al catálogo</a>
            </div>
        `
    }

    array.forEach(({ image, name, genres, rating }) => {
        const serie = document.createElement('article')
        serie.classList.add('tarjetaFavorito', 'col')

        const imagen = image?.medium ?? "https://placehold.co/210x295?text=Sin+imagen"
        const generos = genres.length > 0 ? genres.join(", ") : "Sin géneros"
        const nota = rating.average ?? "Sin nota"

        serie.innerHTML = `
            <div class="tarjeta card h-100 border-0 overflow-hidden hover-lift">
                <img class="card-img-top w-100 object-fit-cover" src="${imagen}" alt="${name}">
                <div class="card-body gap-2">
                    <p class="d-flex align-items-center gap-2 fw-semibold m-0"><i class="bi bi-star-fill fg-warning"></i>${nota}</p>
                    <h3 class="titulo-tarjeta fs-md text-truncate m-0">${name}</h3>
                    <p class="fg-3 fs-sm text-truncate m-0">${generos}</p>
                </div>
            </div>
        `
        arrayFavoritos.appendChild(serie)
    })
}

// estadisticas de la lista: numero de series y puntuacion media
// ojo: el array favoritos solo tiene ids, por eso las calculamos con el array de series completas que nos da la api
const numeroPeliculas = document.querySelector('.numero-peliculas')
const puntuacionMedia = document.querySelector('.puntuacion-media')

function pintarEstadisticas(array) {
    //aqui contamos el numero de series
    numeroPeliculas.textContent = array.length

    //para sacar el array de peliculas con nota en favoritos sacamos las notas y luego las notas que no sean null
    const puntuacionPeliculas = array.map(({rating}) => rating.average).filter(({rating}) => rating !== null)

    //con el reduce sumamos todas las valoraciones y luego lo dividimos entre el numero de peliculas para la media
    const suma = puntuacionPeliculas.reduce((acc, nota) => acc + nota, 0)
        puntuacionMedia.textContent = (suma / puntuacionPeliculas.length).toFixed(1) //tofixed para redondear
}

// funcion practicamente igual a la que tenemos en api.js, un try catch para capturar los errores de conexion a la api
// si todo va bien primero armamos la respuesta con fecth y la url, a esa respuesta la hacemos .json para trabajar como
//array de objetos con ella, asi tenemos el array series, ahora creamos un array nuevo filtrando por las favoritas y simplemente
//pintamos ese array en pantalla
async function iniciarFavoritos() {
    try {
        const respuesta = await fetch("https://api.tvmaze.com/shows?page=0")
        const series = await respuesta.json()

        const seriesFavoritas = series.filter(({ id }) => favoritos.includes(id))
        renderizarFavoritos(seriesFavoritas)
        pintarEstadisticas(seriesFavoritas)
    } catch (error) {
        console.error(error)
    }
}

if (arrayFavoritos) {
    iniciarFavoritos()
}
