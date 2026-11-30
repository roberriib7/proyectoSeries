const api = "https://api.tvmaze.com/shows?page=0"

//funcion para obtener series
export async function obtenerSeries() {
    const respuesta = await fetch(api);
    if (!respuesta.ok) {
        throw new Error("Error no se conecta");
    }

    return await respuesta.json()
}

