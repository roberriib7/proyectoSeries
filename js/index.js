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
    array.forEach(({image, name, genres, rating}) => {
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

iniciar()