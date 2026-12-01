// JavaScript de favoritos
// OJO: este script se carga en las DOS paginas (index.html y favoritos.html),
// por eso tiene dos partes y cada una solo se ejecuta si encuentra su contenedor.


// ============================================================
// PASO 1: la lista de favoritos
// ============================================================
// Cuando cambiamos de pagina todo el JavaScript se reinicia y las variables se pierden.
// Por eso guardamos los favoritos en el localStorage del navegador, que no se borra.
// Solo guardamos los ids de las series, por ejemplo: [1, 5, 23]
// localStorage solo guarda texto, asi que usamos JSON.parse para pasarlo a array.
// Si todavia no hay nada guardado nos devuelve null, y en ese caso empezamos con un array vacio.
let favoritos = JSON.parse(localStorage.getItem('favoritos')) ?? []

// funcion para guardar el array en el localStorage (JSON.stringify lo pasa a texto)
function guardarFavoritos() {
    localStorage.setItem('favoritos', JSON.stringify(favoritos))
}


// ============================================================
// PARTE A: el catalogo (index.html) -> marcar y desmarcar con la estrella
// ============================================================
const padreSeries = document.querySelector('.padreSeries')

// si existe .padreSeries es que estamos en el catalogo
if (padreSeries) {
    // el "true" del final hace que este escuchador salte ANTES que el de index.js,
    // asi podemos parar el click y que no se abra la ventana modal al pulsar la estrella
    padreSeries.addEventListener('click', (e) => {
        // miramos si el click fue en una estrella, si no, no hacemos nada y sigue normal (se abre la modal)
        const estrella = e.target.closest('.icono-estrella')
        if (!estrella) return

        // paramos el click para que no llegue al escuchador de index.js (el de la ventana modal)
        e.stopPropagation()

        // sacamos el id de la serie del article (es texto, lo pasamos a numero)
        const id = Number(estrella.closest('article').dataset.id)

        // si ya estaba en favoritos lo quitamos, si no estaba lo añadimos
        if (favoritos.includes(id)) {
            favoritos = favoritos.filter((idFavorito) => idFavorito !== id)
        } else {
            favoritos.push(id)
        }

        // guardamos el array actualizado en el localStorage
        guardarFavoritos()

        // cambiamos la estrella vacia por la rellena (o al reves)
        estrella.classList.toggle('bi-star')
        estrella.classList.toggle('bi-star-fill')
    }, true)
}


// ============================================================
// PARTE B: la pagina de favoritos (favoritos.html) -> pintar solo las favoritas
// ============================================================
const arrayFavoritos = document.querySelector('.array-favoritos')

// funcion que pinta las series que le pasemos, igual que la de index.js
function renderizarFavoritos(array) {
    arrayFavoritos.innerHTML = ""

    // si no hay ninguna favorita ponemos un mensaje
    if (array.length === 0) {
        arrayFavoritos.innerHTML = "<p>Todavia no tienes favoritos</p>"
        return
    }

    array.forEach(({ image, name, genres, rating }) => {
        const serie = document.createElement('article')
        serie.classList.add('tarjetaFavorito','card')

        const imagen = image?.medium ?? "https://placehold.co/210x295?text=Sin+imagen"
        const generos = genres.length > 0 ? genres.join(", ") : "Sin géneros"
        const nota = rating.average ?? "Sin nota"

        serie.innerHTML = `
            <img class ="card-img-top" src="${imagen}" alt="${name}">
            <h3 class ="card-title">${name}</h3>
            <p class ="card-subtitle">${generos}</p>
            <p class ="card-text">${nota}</p>
        `
        arrayFavoritos.appendChild(serie)
    })
}

// funcion que trae todas las series, se queda con las favoritas y las pinta
async function iniciarFavoritos() {
    try {
        // 1. pedimos las series a la api (la misma url que en api.js)
        const respuesta = await fetch("https://api.tvmaze.com/shows?page=0")
        const series = await respuesta.json()

        // 2. tu idea: filtramos el array y nos quedamos con las que su id esta en favoritos
        const seriesFavoritas = series.filter(({ id }) => favoritos.includes(id))

        // 3. pintamos solo esas
        renderizarFavoritos(seriesFavoritas)
    } catch (error) {
        console.error(error)
    }
}

// si existe .array-favoritos es que estamos en la pagina de favoritos
if (arrayFavoritos) {
    iniciarFavoritos()
}
