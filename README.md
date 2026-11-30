# SeriesApp

## Métodos de array utilizados

| Método | Explicación |
| --- | --- |
| `forEach` | Para recorrer el array de series a la hora de renderizar sin cambiar nada, solamente usarlo para recorrer y pintar cada elemento. |
| `filter` | Lo usamos para filtrar por género o nombre, en estos casos usamos filter para que nos entregue un array con el mismo número de elementos pero de una longitud diferente solo con los elementos, series que cumplen las condiciones. |
| `sort` | Este método lo usamos para ordenar por mayor y menor el array, en mi caso lo usamos con un spread que hace la copia del de series y creamos uno nuevo ordenado, tanto para mayor como para menor. |
| `find` | Uso find para la ventana modal que pinte en la ventana los datos de la serie que clico, o sea la que su array es el mismo, uso un find para encontrar el elemento exacto por id en este caso, ya que es el más fiable. |

## Eventos utilizados

| Evento | Explicación |
| --- | --- |
| `click` | Para los botones o para abrir el detalle de una película, evento click que cuando pulsa hace lo que dices, lo trato sabiendo cuándo usar un stopPropagation, o un closest para que solo sea necesario un listener para un array de 250 películas o uno solo para varios botones. |
| `input` | Uso el evento input para filtrar por nombre según lo que escriba en la barra y con ese valor comparar con el nombre y filtrar por lo que sean iguales. |
