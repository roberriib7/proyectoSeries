const api = "https://api.tvmaze.com/shows?page=0"

//funcion para obtener series
export async function obtenerSeries() {
    const respuesta = await fetch(api);
    if (!respuesta.ok) {
        throw new Error("Error no se conecta");
    }

    return await respuesta.json()
}


//funcion para obtener todos los capitulos de una serie, le pasamos el id de la serie
//y nos devuelve un array de capitulos con su temporada, numero, nombre y duracion
export async function obtenerEpisodios(id) {
    const respuesta = await fetch(`https://api.tvmaze.com/shows/${id}/episodes`);
    if (!respuesta.ok) {
        throw new Error("Error no se conecta");
    }

    return await respuesta.json()
}
