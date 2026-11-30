// JavaScript del catálogo (index.html)
import { obtenerSeries } from "./api.js";

let series = [];

async function iniciar() {
    try {
        series = await obtenerSeries()
        console.log(series[0])
        renderizar(series);
    } catch (error) {
        console.error(error)
    }
}

const padreSeries = document.querySelector('.padreSeries')

function renderizar(array) {
    padreSeries.innerHTML = ""
    array.forEach(({ image, name, genres, rating }) => {
        const serie = document.createElement('article')
        serie.classList.add('claseSerie', 'col')

        const imagen = image?.medium ?? "https://placehold.co/210x295?text=Sin+imagen"
        const generos = genres.length > 0 ? genres.join(", ") : "Sin géneros"
        const nota = rating.average ?? "Sin nota"

        serie.innerHTML = `
            <div class="card h-100 shadow-sm">
                <img src="${imagen}" alt="${name}" class="card-img-top">
                <div class="card-body position-relative">
                <i class ="boton-estrella bi bi-star position-absolute end-0 top-0"></i>
                    <h3 class="h5 mb-0">${name}</h3>
                    <p class="fg-3 small mb-0">${generos}</p>
                    <p class="mb-0"><span class="badge theme-warning">${nota}</span></p>
                </div>
            </div>
        `
        padreSeries.appendChild(serie)
    });
}

const padreBotones = document.querySelector('.botones-generos')

function filtrarGenero(contenidoAFiltrar) {
    const arrayFiltrado = series.filter(({ genres }) => genres.includes(contenidoAFiltrar))
    renderizar(arrayFiltrado)
}

padreBotones.addEventListener('click', (e) => {
    const boton = e.target.closest('button')
    e.stopPropagation()
    filtrarGenero(boton.textContent)
})

function filtrarPorNombre(nombreSerie) {
    const arrayNombres = series.filter(({ name }) => (name.toLowerCase()).includes(nombreSerie.toLowerCase()))
    renderizar(arrayNombres)
}

const barraBusqueda = document.querySelector('.barra');
barraBusqueda.addEventListener('input', (e) => {
    filtrarPorNombre(e.target.value)
})

const botonOrden = document.querySelector('.boton-orden');
const botonesMayorMenor = document.querySelector('.botones-orden')

botonOrden.addEventListener('click', (e) => {
    botonesMayorMenor.classList.toggle('activo')
})

botonesMayorMenor.addEventListener('click', (e) => {
    const botonOrdenSeleccionado = e.target.closest('button')
    botonOrden.textContent = botonOrdenSeleccionado.textContent
    botonOrdenSeleccionado.textContent = "Órden"

    if (botonOrden.textContent === "Puntuacion: Mayor a Menor") {
        const seriesDeMayorAMenor = [...series].sort((a, b) => b.rating.average - a.rating.average)
        renderizar(seriesDeMayorAMenor)
    } 
    else if (botonOrden.textContent === "Puntuacion: Menor a Mayor") {
        const seriesDeMenorAMayor = [...series].sort((a, b) => a.rating.average - b.rating.average)
        renderizar(seriesDeMenorAMayor)
        
    }else if(botonOrden.textContent === "Órden"){
        renderizar(series)
    }
})











iniciar()
