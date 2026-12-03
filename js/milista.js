
import { obtenerSeries, obtenerEpisodios } from "./api.js";

// igual que favoritos: array de ids guardado como texto en localstorage, si no hay nada creamos un array vacio
let miLista = JSON.parse(localStorage.getItem('miLista')) ?? []

//funcion para guardar mi lista dentro de local storage en formato de texto
function guardarMiLista() {
    localStorage.setItem('miLista', JSON.stringify(miLista))
}

//añade o quita una serie de mi lista y devuelve si ha quedado en la lista o no
function alternarMiLista(id) {
    if (miLista.includes(id)) {
        miLista = miLista.filter((idMiLista) => idMiLista !== id)
    } else {
        miLista.push(id)
    }
    guardarMiLista()
    return miLista.includes(id)
}

//devuelve el texto del boton segun si la serie esta o no en la lista, lo usa index.js al pintar la ventana modal
export function textoMiLista(id) {
    return miLista.includes(id) ? '<i class="bi bi-check-lg"></i> En mi lista' : '<i class="bi bi-plus-lg"></i> Mi lista'
}

//escuchador a la ventana modal, si se clica el boton de mi lista sacamos el id de la serie que guardamos en la ventana
//la añadimos o quitamos y cambiamos el texto del boton
const ventanaModal = document.querySelector('.ventana-modal')

if (ventanaModal) {
    ventanaModal.addEventListener('click', (e) =>{
        const botonMiLista = e.target.closest('.boton-mi-lista')
        if (!botonMiLista) {
            return
        }
        const id = Number(ventanaModal.dataset.id)
        alternarMiLista(id)
        botonMiLista.innerHTML = textoMiLista(id)
    })
}

const arrayMiLista = document.querySelector('.array-mi-lista')

//aqui guardamos las series completas de mi lista (con sus capitulos), las usan todas las funciones de la pagina
let seriesMiLista = []

//igual que renderizarFavoritos, solo cambia el padre, la clase y que tiene una X para quitarla de la lista
function renderizarMiLista(array) {
    arrayMiLista.innerHTML = ""
    // si no hay ninguna serie en la lista ponemos un mensaje
    if (array.length === 0) {
        arrayMiLista.innerHTML = `
            <div class="w-100 d-flex flex-column align-items-center gap-3 py-12 text-center">
                <i class="bi bi-collection-play fg-warning fs-5xl"></i>
                <p class="fs-lg m-0">Todavia no tienes series en tu lista</p>
                <a class="btn-solid theme-warning rounded-pill fw-semibold px-7 py-3" href="index.html">Ir al catálogo</a>
            </div>
        `
    }

    array.forEach(({ image, name, genres, rating, id }) => {
        const serie = document.createElement('article')
        serie.classList.add('tarjetaMiLista', 'col')
        serie.dataset.id = id

        const imagen = image?.medium ?? "https://placehold.co/210x295?text=Sin+imagen"
        const generos = genres.length > 0 ? genres.join(", ") : "Sin géneros"
        const nota = rating.average ?? "Sin nota"

        serie.innerHTML = `
            <div class="tarjeta card h-100 border-0 overflow-hidden hover-lift">
                <img class="card-img-top w-100 object-fit-cover" src="${imagen}" alt="${name}">
                <i class="quitar-mi-lista icono-estrella bi bi-x-lg position-absolute top-0 end-0 m-3 p-3 rounded-circle fg-warning fs-lg" role="button" aria-label="Quitar de mi lista"></i>
                <div class="card-body gap-2">
                    <p class="d-flex align-items-center gap-2 fw-semibold m-0"><i class="bi bi-star-fill fg-warning"></i>${nota}</p>
                    <h3 class="titulo-tarjeta fs-md text-truncate m-0">${name}</h3>
                    <p class="fg-3 fs-sm text-truncate m-0">${generos}</p>
                </div>
            </div>
        `
        arrayMiLista.appendChild(serie)
    })
}

//escuchador al padre de las tarjetas, si se clica una X quitamos esa serie de la lista y volvemos a pintar toda la pagina
if (arrayMiLista) {
    arrayMiLista.addEventListener('click', (e) =>{
        const quitar = e.target.closest('.quitar-mi-lista')
        if (!quitar) {
            return
        }
        const id = Number(quitar.closest('article').dataset.id)
        alternarMiLista(id)
        seriesMiLista = seriesMiLista.filter((serie) => serie.id !== id)
        pintarPagina()
    })
}

const frasePerfil = document.querySelector('.frase-perfil')
const barrasGeneros = document.querySelector('.barras-generos')

function pintarPerfil(array) {
    frasePerfil.innerHTML = ""
    barrasGeneros.innerHTML = ""
    if (array.length === 0) {
        return
    }

    //contamos cuantas series hay de cada genero con un objeto contador: {Drama: 3, Comedy: 1...}
    const contador = {}
    array.forEach(({genres}) => {
        genres.forEach(genero => {
            contador[genero] = (contador[genero] ?? 0) + 1
        });
    });

    //pasamos el objeto a array de [genero, cantidad] y lo ordenamos de mas a menos
    const generosOrdenados = Object.entries(contador).sort((a, b) => b[1] - a[1])

    //el primero es el genero que mas sale, el porcentaje es sobre el total de series de la lista
    const [generoTop, cantidadTop] = generosOrdenados[0]
    const porcentajeTop = Math.round(cantidadTop / array.length * 100)
    frasePerfil.innerHTML = `Tu genero favorito es <span class="fg-warning">${generoTop} con un ${porcentajeTop}% en esta lista!</span>`

}

const totalSeries = document.querySelector('.total-series')
const notaMedia = document.querySelector('.nota-media')
const horasTotales = document.querySelector('.horas-totales')

//duracion de un capitulo: si el capitulo no la tiene usamos la media de la serie, y si tampoco, 30 minutos
function minutosCapitulo(capitulo, serie) {
    return capitulo.runtime ?? serie.averageRuntime ?? 30
}

function pintarEstadisticasMiLista(array) {
    //numero de series
    totalSeries.textContent = array.length

    //igual que en favoritos: sacamos las notas, quitamos las null y hacemos la media con reduce
    const notas = array.map(({rating}) => rating.average).filter((nota) => nota !== null)
    const suma = notas.reduce((acc, nota) => acc + nota, 0)
    //si no hay ninguna nota ponemos una raya en vez de NaN
    notaMedia.textContent = notas.length > 0 ? (suma / notas.length).toFixed(1) : "—"

    //sumamos los minutos de todos los capitulos de todas las series y lo pasamos a horas
    const minutos = array.reduce((acc, serie) => {
        const minutosSerie = serie.episodios.reduce((accSerie, capitulo) => accSerie + minutosCapitulo(capitulo, serie), 0)
        return acc + minutosSerie
    }, 0)
    horasTotales.textContent = Math.round(minutos / 60)
}


const formPlan = document.querySelector('.form-plan')
const inputHoras = document.querySelector('.horas-dia')
const checksDias = document.querySelectorAll('.check-dia')
const resumenPlan = document.querySelector('.resumen-plan')
const planSemanal = document.querySelector('.plan-semanal')

const diasSemana = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']

//guardamos las horas y los dias marcados para que el formulario se acuerde al volver
function guardarConfigPlan(horas, dias) {
    localStorage.setItem('configPlan', JSON.stringify({ horas, dias }))
}

//si habia una configuracion guardada la ponemos en el formulario
function cargarConfigPlan() {
    const config = JSON.parse(localStorage.getItem('configPlan'))
    if (!config) {
        return false
    }
    inputHoras.value = config.horas
    checksDias.forEach(check => {
        check.checked = config.dias.includes(check.value)
    });
    return true
}

function generarPlan() {
    planSemanal.innerHTML = ""
    const horas = Number(inputHoras.value)
    //sacamos los dias marcados: filter de los checkbox que estan checked y map para quedarnos con su valor (el nombre del dia)
    const diasMarcados = [...checksDias].filter(check => check.checked).map(check => check.value)

    if (seriesMiLista.length === 0) {
        resumenPlan.textContent = "Añade series a tu lista para generar un plan"
        return
    }
    if (horas <= 0 || diasMarcados.length === 0) {
        resumenPlan.textContent = "Pon cuantas horas tienes al día y marca al menos un día"
        return
    }
    guardarConfigPlan(horas, diasMarcados)

    //la cola: todos los capitulos de todas las series en orden, cada uno con lo que necesitamos para pintarlo
    //el color es la posicion de la serie en la lista, asi cada serie tiene su color
    const cola = []
    seriesMiLista.forEach((serie, posicion) => {
        serie.episodios.forEach(capitulo => {
            cola.push({
                serie: serie.name,
                temporada: capitulo.season,
                numero: capitulo.number,
                minutos: minutosCapitulo(capitulo, serie),
                color: posicion % 5
            })
        });
    });

    //frase de cuantas semanas tardara: minutos totales entre los minutos que ve a la semana, redondeado hacia arriba
    const minutosDia = horas * 60
    const minutosTotales = cola.reduce((acc, capitulo) => acc + capitulo.minutos, 0)
    const semanas = Math.ceil(minutosTotales / (minutosDia * diasMarcados.length))
    resumenPlan.innerHTML = `Al ritmo de <span class="fg-warning">${horas}h/día</span> terminarás tu lista en <span class="fg-warning">${semanas} ${semanas === 1 ? 'semana' : 'semanas'}</span>`

    //recorremos los 7 dias y pintamos una columna por dia con la primera semana del plan
    diasSemana.forEach((dia, i) => {
        const columna = document.createElement('div')
        columna.classList.add('columna-dia', 'd-flex', 'flex-column', 'gap-3', 'p-4', 'rounded')
        //cada columna aparece un poco despues que la anterior
        columna.style.animationDelay = `${i * 0.05}s`

        //si el dia no esta marcado es dia de descanso
        if (!diasMarcados.includes(dia)) {
            columna.classList.add('dia-descanso')
            columna.innerHTML = `<h3 class="fs-xl m-0">${dia}</h3><p class="fg-3 m-0"><i class="bi bi-cup-hot"></i> Descanso</p>`
            planSemanal.appendChild(columna)
            return
        }

        columna.innerHTML = `<h3 class="fs-xl m-0">${dia}</h3>`
        //vamos sacando capitulos de la cola mientras quepan en los minutos que le quedan al dia
        //si el dia esta vacio metemos uno aunque no quepa, asi un capitulo muy largo no bloquea el plan
        let minutosLibres = minutosDia
        while (cola.length > 0 && (cola[0].minutos <= minutosLibres || minutosLibres === minutosDia)) {
            const { serie, temporada, numero, minutos, color } = cola.shift()
            minutosLibres -= minutos
            const capitulo = document.createElement('p')
            capitulo.classList.add('capitulo-plan', `color-${color}`, 'd-flex', 'flex-column', 'm-0', 'p-3', 'rounded')
            capitulo.innerHTML = `
                <span class="fw-semibold text-truncate">${serie}</span>
                <span class="fg-3 fs-sm">T${temporada}E${numero} · ${minutos} min</span>
            `
            columna.appendChild(capitulo)
        }
        //si ya no quedan capitulos lo decimos
        if (columna.children.length === 1) {
            columna.innerHTML += `<p class="fg-3 m-0"><i class="bi bi-check2-all"></i> ¡Lista terminada!</p>`
        }
        planSemanal.appendChild(columna)
    });
}

//al enviar el formulario no recargamos la pagina, generamos el plan
if (formPlan) {
    formPlan.addEventListener('submit', (e) =>{
        e.preventDefault()
        generarPlan()
    })
}


//pinta todas las partes de la pagina con las series de la lista, la usamos al cargar y al quitar una serie
function pintarPagina() {
    renderizarMiLista(seriesMiLista)
    pintarPerfil(seriesMiLista)
    pintarEstadisticasMiLista(seriesMiLista)
    //si ya habia un plan pintado lo volvemos a generar para que no salga la serie quitada
    if (planSemanal.children.length > 0) {
        generarPlan()
    }
}

//como en favoritos: pedimos todas las series y nos quedamos con las de mi lista
//luego con un for of y await pedimos los capitulos de cada una a la api nueva y se los guardamos dentro en .episodios
async function iniciarMiLista() {
    try {
        const series = await obtenerSeries()
        seriesMiLista = series.filter(({ id }) => miLista.includes(id))

        for (const serie of seriesMiLista) {
            serie.episodios = await obtenerEpisodios(serie.id)
        }

        pintarPagina()
        //si habia una configuracion guardada generamos el plan directamente
        if (cargarConfigPlan()) {
            generarPlan()
        }
    } catch (error) {
        console.error(error)
        arrayMiLista.innerHTML = `<p class="fg-3 text-center w-100 py-9 m-0">No se ha podido conectar con la API</p>`
    }
}

if (arrayMiLista) {
    iniciarMiLista()
}
