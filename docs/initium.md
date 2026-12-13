# Initium

## Criterios de producto

- Interfaz y ejercicios en español de Argentina. Los nombres originales se conservan en `src/programs/movements.ts` para un futuro selector de idioma. Prioridad a Android y al uso con una mano.
- Tema oscuro Graphite & Lime. El monograma de cuatro piezas representa los cuatro días de Min-Max. El original vectorial está en `assets/brand/initium.svg`.
- La paleta vive en `src/theme/colors.json`. Tailwind la comparte con los iconos y el navegador. La escala tipográfica, los radios y las dimensiones de los controles se definen en `tailwind.config.js`.
- Inicio permite empezar, continuar, reiniciar o saltear la sesión pendiente. Programa permite consultar las 12 semanas sin alterar el progreso. Historial muestra las sesiones completadas y omitidas con sus series registradas.

## Programa y registros

- Cada programa se define en código bajo `src/programs`, con un identificador estable, semanas, sesiones y prescripciones por ejercicio. Para incorporar otro programa como Essentials, reutilizar los tipos y pantallas. No se necesita un editor de rutinas en la app.
- Conservar el programa original inmutable. Identificar el progreso por programa, ciclo, sesión y ejercicio. Los códigos de posición como D1.1 son locales al programa. Para el historial de carga usar una identidad estable del ejercicio y su variante, independiente de su posición o día.
- Con mancuernas registrar kg por mancuerna. Dos de 20 kg se anotan como 20 kg. Mostrar la última carga y repeticiones por serie de la misma variante como valores editables. Solo confirmar lo efectivamente realizado.
- Permitir saltar libremente a otro ejercicio y volver a los pendientes sin alterar el orden prescrito. La posición visible nunca identifica un registro. Avanzar al completar o saltear la sesión, independientemente del calendario.
- Guardar cada serie confirmada en AsyncStorage y recuperar sesiones interrumpidas. Esperar la hidratación inicial antes de escribir y preservar el historial entre ciclos y actualizaciones.
- En Cambiar, «Solo hoy» afecta la sesión abierta. «Desde ahora» guarda una preferencia por movimiento principal para las próximas sesiones del ciclo que lo incluyan y admitan esa variante. Elegir el principal con «Desde ahora» borra la preferencia. Cada serie confirmada conserva su variante incluso si se edita después. Una serie antigua sin variante corresponde al ejercicio principal.
- Cada solapa de Cambiar marca su propia selección. Elegir en «Desde ahora» actualiza ambas. Elegir en «Solo hoy» conserva la configuración futura. El cambio se guarda al tocar una variante y «Listo» cierra el panel.
- El calentamiento específico empieza cerrado al entrar a cada ejercicio y toma la primera carga disponible de la variante elegida. Initium usa el máximo de series del rango indicado por el programa, tanto en la vista previa como al entrenar. Los kilos se calculan sobre el peso de trabajo y se muestran con hasta dos decimales. Las series de calentamiento no cuentan como series efectivas.
- En las semanas 8–12, la técnica indicada se realiza antes de confirmar la última serie. Los dos descensos de carga son consecutivos. Las pausas de 5 s y los isométricos de 30 s se inician manualmente.
- En Historial, «Ejercicios» agrupa las series efectivas por variante real, en orden de fecha descendente.
- Los videos usan los enlaces de la rutina. Las variantes de sentadilla sin demostración específica se identifican con «Video general». Solo la reproducción requiere conexión.
- El descanso comienza al guardar una serie nueva si queda otra pendiente. Guarda la hora de fin. Se puede ajustar en pasos de 15 segundos, minimizar u omitir. Editar una serie no reinicia el reloj.
- Desde Ajustes se puede activar o desactivar la vibración y el descanso automático. La duración toma el mínimo, el punto medio (predeterminado) o el máximo del rango de cada ejercicio. Un cambio de duración se aplica desde la próxima serie. Desactivar el reloj cancela el descanso vigente.
- Al finalizar se muestra el resumen de las series efectivas guardadas. El tiempo transcurrido incluye pausas y se omite para registros anteriores sin hora de inicio. Los segundos de ejercicios por tiempo se cuentan aparte de las repeticiones.
- Tras la última sesión, Inicio permite empezar otro ciclo. Se vuelve a la primera semana con los RIR de introducción y se mantienen el historial, las cargas, los ajustes y las variantes de «Desde ahora». Los registros anteriores sin número de ciclo se consideran del primero.

## Consulta durante el entrenamiento

- En kg, la acción «Siguiente» pasa a las repeticiones de la misma serie. El botón con la tilde confirma el registro.
- «Nota» guarda un recordatorio personal por variante en el dispositivo. Se conserva entre sesiones y ciclos. Para borrarlo, vaciá el texto y tocá «Borrar nota».
- El glosario se abre desde Programa o con el ícono de libro durante la sesión. Comparte las explicaciones de las técnicas de intensidad con el detalle de la serie y funciona sin conexión.

## Sesión actual y copia de seguridad

- Desde Inicio, «Reiniciar» pide confirmación y vuelve al primer ejercicio de la sesión abierta. Se borran las series de ese día, el descanso y las variantes de «Solo hoy». Se mantienen las notas, las variantes de «Desde ahora», los ajustes y el historial.
- «Saltear entrenamiento» permite omitir el día antes de empezar o durante la sesión. Al confirmar, se registra la fecha, se cancela el descanso y se conservan las series ya guardadas, que siguen disponibles como referencia de carga. Las omisiones avanzan el programa sin sumar sesiones completadas.
- Al omitir el último día de una semana, Inicio pasa a la siguiente. Programa e Historial conservan la marca «Omitido». Al terminar el último día del programa, Inicio muestra el cierre del ciclo.
- Para recuperar un día del ciclo actual, tocá «Deshacer» en Inicio justo después de saltearlo o abrí el día omitido en Programa o Historial y elegí «Deshacer omisión». Si ya hay otra sesión en curso, podés terminarla primero. Los días recuperados vuelven a quedar pendientes en el orden del programa. Al retomarlos, se conservan las series y las variantes guardadas sin contar el tiempo que estuvieron omitidos. Los ciclos anteriores quedan intactos.
- En Ajustes, «Exportar» genera un JSON sin cifrar con el historial de todos los ciclos del programa, la sesión actual, los ajustes, las preferencias y las notas. En Android elegí una carpeta de archivos personales fuera de la app. Conservá una copia en un lugar privado antes de cambiar de teléfono.
- «Importar» valida el formato, la versión, el programa y los registros. Revisá la fecha y el ciclo antes de confirmar. Restaurar reemplaza los datos locales del programa. Si querés conservarlos, exportalos primero.

## Ideas pendientes de definición

- Evaluar la selección manual de otro día del programa.
- Considerar gráficos por ejercicio, selector de nombres en inglés, tema claro, avisos en segundo plano y validación en iOS.

## Pruebas

Con Node 24, ejecutar `node --test tests/progress.test.mjs` para comprobar las prescripciones, los formatos de carga, la recuperación y el avance del ciclo.
