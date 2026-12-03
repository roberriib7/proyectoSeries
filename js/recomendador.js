// JavaScript del recomendador (recomendador.html)
import { obtenerSeries } from "./api.js";

let series = []

//EL DICCIONARIO: cada linea es un "estado de animo" con:
// - generos: los generos de la API que le corresponden (vienen en ingles, por eso los ponemos asi)
// - palabras: lo que puede escribir el usuario para activarlo. Son raices, osea "divert" sirve para
//   divertido, divertida, diversion... asi con pocas palabras pillamos muchas
const diccionario = [
    {
        nombre: "Risas", icono: "bi-emoji-laughing", generos: ["Comedy", "Family"],
        palabras: ["feliz", "felic", "alegr", "risa", "reir", "content", "divert", "gracios", "chiste", "verano", "calor", "calur", "playa", "fiesta", "genial", "sonre"]
    },
    {
        nombre: "Miedo", icono: "bi-moon-stars", generos: ["Horror", "Thriller", "Supernatural", "Mystery"],
        palabras: ["miedo", "terror", "asust", "susto", "noche", "oscur", "tormenta", "halloween", "misterio", "nervios", "inquiet", "escalofr", "fantasma", "zombi"]
    },
    {
        nombre: "Drama", icono: "bi-cloud-rain", generos: ["Drama"],
        palabras: ["trist", "llor", "solo", "sola", "soled", "lluvia", "llueve", "cansad", "otoño", "melancol", "deprim", "agobi", "nostalg", "pensativ", "mal"]
    },
    {
        nombre: "Amor", icono: "bi-heart", generos: ["Romance"],
        palabras: ["amor", "enamor", "pareja", "cita", "valentin", "beso", "romant", "novio", "novia", "cariñ", "crush", "ligar"]
    },
    {
        nombre: "Navidad", icono: "bi-snow", generos: ["Family", "Comedy"],
        palabras: ["navid", "frio", "fria", "invierno", "manta", "nieve", "nieva", "sofa", "chocolate", "familia", "niño", "regalo", "reyes", "magia", "acogedor"]
    },
    {
        nombre: "Acción", icono: "bi-lightning-charge", generos: ["Action", "Adventure", "Science-Fiction", "Crime"],
        palabras: ["energ", "adrenalina", "aburr", "accion", "aventur", "viaj", "emocion", "motivad", "activ", "rabia", "enfad", "epic", "futuro", "espacio", "robot"]
    },
]

//quita mayusculas y tildes para que "Frío", "FRIO" y "frio" sean iguales a la hora de comparar
function limpiar(texto) {
    return texto.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
}

//PASO 1: detectar que estados de animo hay en el texto
//separamos el texto en palabras y para cada linea del diccionario miramos que palabras del usuario empiezan por alguna de sus raices
//devolvemos solo los animos que tengan alguna palabra encontrada, y guardamos cuales para enseñarlas luego
function detectarAnimos(texto) {
    const palabrasUsuario = texto.split(/[\s,.;:!?¡¿"()]+/).filter(palabra => palabra !== "")

    return diccionario.map(animo => 
        { 
            const encontradas = palabrasUsuario.filter(palabra =>
                animo.palabras.some(raiz => limpiar(palabra).startsWith(limpiar(raiz)))
            )
            return { ...animo, encontradas }
        })
        .filter(animo => animo.encontradas.length > 0)
}

//PASO 2: puntuar todas las series y quedarnos con las 4 que mas cosas compartan con lo que ha escrito
//cada serie suma un punto por cada palabra del usuario cuyo animo comparta algun genero con ella
//si empatan, gana la que tenga mas generos en comun con los animos detectados, y si siguen empatadas la de mejor nota
function calcularRanking(animos) {
    return series
        .map(serie => {
            const animosDeLaSerie = animos.filter(animo => animo.generos.some(genero => serie.genres.includes(genero)))
            const puntos = animosDeLaSerie.reduce((total, animo) => total + animo.encontradas.length, 0)
            const generosEnComun = serie.genres.filter(genero => animos.some(animo => animo.generos.includes(genero))).length
            //las palabras que han hecho que salga esta serie, con el Set quitamos las repetidas
            const motivos = [...new Set(animosDeLaSerie.flatMap(animo => animo.encontradas))]
            return { serie, puntos, generosEnComun, motivos }
        })
        .filter(({ puntos }) => puntos > 0)
        .sort((a, b) =>
            b.puntos - a.puntos ||
            b.generosEnComun - a.generosEnComun ||
            (b.serie.rating.average ?? 0) - (a.serie.rating.average ?? 0)
        )
        .slice(0, 4)
}


//CHIPS: pintamos un chip por cada linea del diccionario, apagados al principio
const padreChips = document.querySelector('.chips-animo')

function renderizarChips() {
    padreChips.innerHTML = ""
    diccionario.forEach(({ nombre, icono }) => {
        const chip = document.createElement('span')
        chip.classList.add('chip', 'd-flex', 'align-items-center', 'gap-2', 'rounded-pill', 'px-5', 'py-2', 'fw-semibold', 'fs-sm')
        chip.dataset.nombre = nombre
        chip.innerHTML = `<i class="bi ${icono}"></i>${nombre}<span class="chip-palabras fw-normal"></span>`
        padreChips.appendChild(chip)
    })
}

//se encienden los chips de los animos detectados y se les pone al lado las palabras que los han activado
function encenderChips(animos) {
    padreChips.querySelectorAll('.chip').forEach(chip => {
        const animo = animos.find(({ nombre }) => nombre === chip.dataset.nombre)
        chip.classList.toggle('encendido', Boolean(animo))
        chip.querySelector('.chip-palabras').textContent = animo ? `· ${animo.encontradas.join(", ")}` : ""
    })
}


//RESULTADOS
const padreSeries = document.querySelector('.padreSeries')
const tituloResultados = document.querySelector('.titulo-resultados')
//guardamos lo ultimo que pintamos para no repintar en cada tecla si no ha cambiado nada (si no la animacion parpadea)
let ultimoPintado = ""

function renderizarRecomendaciones(ranking) {
    const clave = JSON.stringify(ranking.map(({ serie, motivos }) => [serie.id, motivos]))
    if (clave === ultimoPintado) return
    ultimoPintado = clave

    tituloResultados.classList.remove('d-none')
    padreSeries.innerHTML = ""

    ranking.forEach(({ serie, motivos }) => {
        const { image, name, genres, rating, id } = serie
        const tarjeta = document.createElement('article')
        tarjeta.classList.add('claseSerie', 'col')
        tarjeta.dataset.id = id

        const imagen = image?.medium ?? "https://placehold.co/210x295?text=Sin+imagen"
        const generos = genres.length > 0 ? genres.join(", ") : "Sin géneros"
        const nota = rating.average ?? "Sin nota"
        const claseEstrella = favoritos.includes(id) ? 'bi-star-fill' : 'bi-star'
        const palabras = motivos.slice(0, 3).map(palabra => `«${palabra}»`).join(" y ")

        tarjeta.innerHTML = `
            <div class="tarjeta card h-100 border-0 overflow-hidden hover-lift">
                <img src="${imagen}" alt="${name}" class="card-img-top w-100 object-fit-cover">
                <i class="icono-estrella bi ${claseEstrella} position-absolute top-0 end-0 m-3 p-3 rounded-circle fg-warning fs-lg" role="button" aria-label="Añadir a favoritos"></i>
                <div class="card-body gap-2">
                    <p class="d-flex align-items-center gap-2 fw-semibold m-0"><i class="bi bi-star-fill fg-warning"></i>${nota}</p>
                    <h3 class="titulo-tarjeta fs-md text-truncate m-0">${name}</h3>
                    <p class="fg-3 fs-sm text-truncate m-0">${generos}</p>
                    <p class="motivo fs-sm m-0 pt-2 border-top"><i class="bi bi-chat-quote fg-warning"></i> Porque dijiste ${palabras}</p>
                </div>
            </div>
        `
        padreSeries.appendChild(tarjeta)
    })
}

//mensajes para cuando no hay nada que recomendar
function mostrarMensaje(icono, texto) {
    const clave = `mensaje-${texto}`
    if (clave === ultimoPintado) return
    ultimoPintado = clave

    tituloResultados.classList.add('d-none')
    padreSeries.innerHTML = `
        <div class="w-100 d-flex flex-column align-items-center gap-3 py-9 text-center">
            <i class="bi ${icono} fg-warning fs-5xl"></i>
            <p class="fs-lg fg-3 m-0">${texto}</p>
        </div>
    `
}


//la funcion que lo junta todo, la llamamos en cada input
function recomendar(texto) {
    const animos = detectarAnimos(texto)
    encenderChips(animos)

    if (series.length === 0) return
    if (texto.trim() === "") {
        mostrarMensaje('bi-chat-heart', 'Escribe cómo te sientes y te recomiendo 4 series')
        return
    }
    if (animos.length === 0) {
        mostrarMensaje('bi-question-circle', 'No te he pillado del todo... prueba con palabras como feliz, frío, miedo, amor o aburrido')
        return
    }
    renderizarRecomendaciones(calcularRanking(animos))
}

//evento input: cada vez que el usuario escribe recogemos todo el texto y recomendamos
const barraAnimo = document.querySelector('.barra-animo')
barraAnimo.addEventListener('input', (e) => {
    recomendar(e.target.value)
})

//botones de ejemplo: al pulsarlos escriben la frase en la barra y recomiendan
const padreEjemplos = document.querySelector('.ejemplos')
padreEjemplos.addEventListener('click', (e) => {
    const ejemplo = e.target.closest('button')
    if (!ejemplo) return
    barraAnimo.value = ejemplo.textContent
    recomendar(barraAnimo.value)
})

//el placeholder va cambiando cada 3 segundos para que parezca que te habla
const frases = ["¿Cómo te sientes hoy?", "¿Hace frío o calor?", "¿Qué te apetece esta noche?", "¿Estás solo o en familia?"]
let fraseActual = 0
setInterval(() => {
    fraseActual = (fraseActual + 1) % frases.length
    barraAnimo.placeholder = frases[fraseActual]
}, 3000)


async function iniciar() {
    renderizarChips()
    try {
        series = await obtenerSeries()
        //por si el usuario ha escrito antes de que lleguen las series
        recomendar(barraAnimo.value)
    } catch (error) {
        console.error(error)
        mostrarMensaje('bi-wifi-off', 'No se han podido cargar las series, prueba a recargar la página')
    }
}

iniciar()
