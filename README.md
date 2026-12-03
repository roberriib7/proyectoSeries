# SeriesApp

## Interfaz y estilos

Para los estilos he visto varias paginas de peliculas y series y he llegado a la conclusion que el minimalismo es lo mas comun en ellas, sobre todo en el catalogo, no es mas que las peliculas organizadas de una forma limpia y sencilla.

Para la paleta de colores he elegido el amarillo y el negro como principales basandome un poco en la pagina de imdb, que es blanca y amarilla, pero dandole mi toque con el negro, ademas el negro y amarillo combinan bien, combinan con las estrellas para marcar como favorito, por lo que asi le da un poco de protagonismo tambien a estas.

En cuanto a mas decisiones de diseño tenemos que apenas tenemos bordes, aplicamos border-radius a todo: tarjetas, botones de genero, barra de busqueda, la ventana modal, pienso que le da un toque moderno, aunque puede parecer excesivo. La mayoria de las cosas estan hechas con bootstrap, la pagina general mantiene unos margenes comunes a los lados. La fuente es una fuente que tambien es como curva, para que genere contraste con la falta de bordes.

En cuanto a la ventana me parecio buena idea meterle en la mitad derecha la imagen de la pelicula con opacidad baja y degradada para darle un toque profesional a esta, si no la ventana se quedaba bastante vacia, esto lo hice con ayuda de ia pero indicandole lo que queria exactamente e indicando los estilos de bootstrap que podia ocupar, otros logicamente no los sabia.

El logo es generado de canva, simple pero que le especifique que fuera tambien con una fuente curva, con toques amarillos y negros y texto blanco.

## Métodos de array utilizados

| Método | Explicación |
| --- | --- |
| `forEach` | Para recorrer el array de series a la hora de renderizar sin cambiar nada, solamente usarlo para recorrer y pintar cada elemento. |
| `filter` | Lo usamos para filtrar por género o nombre, en estos casos usamos filter para que nos entregue un array con el mismo número de elementos pero de una longitud diferente solo con los elementos, series que cumplen las condiciones. |
| `sort` | Este método lo usamos para ordenar por mayor y menor el array, en mi caso lo usamos con un spread que hace la copia del de series y creamos uno nuevo ordenado, tanto para mayor como para menor. |
| `find` | Uso find para la ventana modal que pinte en la ventana los datos de la serie que clico, o sea la que su array es el mismo, uso un find para encontrar el elemento exacto por id en este caso, ya que es el más fiable. |
| `push` | Usamos push, metodo mutable para añadir elementos al array de favoritos de una forma simple. |
| `includes` | Usamos el metodo includes en varias partes sobre todo a la hora de hacer comprobaciones, si un elemento incluye un id por ejemplo, pues lo eliminamos de un array, en mi caso lo uso para requerimientos. |
| `reduce` | Usamos reduce para calcular la suma de las notas medias de las peliculas marcadas como favoritas y luego eso lo dividimos por el numero de peliculas para sacar la media. |
| `map` | Usamos map a la hora de sacar las notas, lo usamos para que del array de favoritos nos devuelva solo un array con las notas de cada pelicula. |
| `some` | En el recomendador, para saber si alguna de las palabras del usuario empieza por alguna raiz del diccionario, y si un estado de animo comparte algun genero con una serie. Devuelve true en cuanto encuentra una que cumpla. |
| `slice` | En el recomendador, despues de ordenar el ranking de series por puntos, cogemos solo las 4 primeras con `slice(0, 4)`. |
| `flatMap` | En el recomendador, para juntar en un solo array todas las palabras que han hecho que salga una serie (cada estado de animo tiene su propio array de palabras). |

## Eventos utilizados

| Evento | Explicación |
| --- | --- |
| `click` | Para los botones o para abrir el detalle de una película, evento click que cuando pulsa hace lo que dices, lo trato sabiendo cuándo usar un stopPropagation, o un closest para que solo sea necesario un listener para un array de 250 películas o uno solo para varios botones. |
| `input` | Uso el evento input para filtrar por nombre según lo que escriba en la barra y con ese valor comparar con el nombre y filtrar por lo que sean iguales. En el recomendador lo uso para recoger todo el texto que escribe el usuario en cada tecla y recalcular las 4 series recomendadas en directo. |
| `keydown` | Para mejorar la experiencia de usuario usamos el evento keydown para que cuando un susuario pulse la tecla "escape" se cierre la ventana modal, tambien lo usamos para que se cierre el desplegable de orden, no es del todo necesario pero mejora la experiencia del usuario. |

## Recomendador

Es una pagina con un buscador donde el usuario escribe como se siente, que tiempo hace o que le apetece, y le recomendamos 4 series.

- Tenemos un **diccionario**: un array de 6 objetos (Risas, Miedo, Drama, Amor, Navidad y Acción). Cada uno tiene los generos de la API que le corresponden (en ingles, porque la API los da asi) y una lista de palabras que lo activan. Por ejemplo "feliz", "risa" o "calor" activan Risas, que son las comedias, y "noche", "miedo" u "oscuro" activan Miedo, que es terror, thriller y misterio.
- Las palabras son **raices**: "divert" vale para divertido, divertida o diversion, asi con pocas palabras pillamos muchas. Antes de comparar quitamos mayusculas y tildes para que "Frío" y "frio" cuenten igual.
- Con el evento `input` recogemos todo el texto, lo separamos en palabras y miramos que estados de animo aparecen (`map`, `filter`, `some`).
- Cada serie suma un punto por cada palabra del usuario cuyo estado de animo comparta algun genero con ella (`reduce`). Ordenamos con `sort` por puntos; si empatan va primero la que tenga mas generos en comun y despues la de mejor nota. Al final cogemos las 4 primeras con `slice`.
- Para que impresione mas: los chips de estado de animo se encienden en amarillo mientras escribes y enseñan que palabras los han activado, cada tarjeta dice "Porque dijiste «frío» y «noche»", el placeholder va cambiando de pregunta cada 3 segundos y hay frases de ejemplo que se pueden pulsar.
