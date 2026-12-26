# RackLab Pro

Academia de redes para estudio personal. Funciona con React, TypeScript estricto y Vite. Los datos se guardan en el navegador. Ninguna práctica necesita cuenta ni servidor de aplicación.

## Abrir en Windows

Abre **Iniciar-RackLab.cmd** desde esta carpeta. Si ya está activo, visita [RackLab Pro](http://127.0.0.1:5188/). Si el iniciador levanta Vite, mantén abierta la ventana y pulsa Ctrl+C cuando quieras detenerlo. Se probó con Node 22.23.2, npm 10 y Chrome. El iniciador instala dependencias con npm ci si no encuentra Vite.

Desde PowerShell, en esta carpeta, también puedes ejecutar los siguientes comandos. El primero solo hace falta si faltan dependencias o quieres restaurarlas según el archivo de bloqueo.

```powershell
npm ci
npm run dev
```

Mantén la misma dirección y el mismo perfil del navegador. LocalStorage distingue entre localhost y 127.0.0.1 y entre puertos. Borrar los datos del sitio elimina proyectos, avances y borrador. Exporta las configuraciones importantes a JSON. No se sincronizan entre equipos. Las referencias web externas sí requieren Internet.

## Primera práctica

1. Abre **Fundamentos**, lección 7, para estudiar el gabinete y los distribuidores. Consulta la ficha del switch en **Componentes**.
2. El simulador inicial ofrece un ejemplo editable de 18U. Pulsa **+** en Inventario o **… → Nuevo gabinete**. El formulario propone un gabinete de piso de 42U. Revisa sus límites de ejemplo.
3. Arrastra un panel Cat6 a U42, una guía a U41 y un switch PoE a U40. Añade router y firewall. Para colocar una UPS 3U en U1–U3 suéltala en U1. Reserva U4 o superior para una PDU. Una alternativa consiste en pulsar el inventario, elegir la U inferior en Propiedades y activar Instalar.
4. Abre **Conexiones**. Elige un RJ45 frontal del panel y otro del switch. Usa la misma numeración IDC trasera para el tramo fijo hasta PC. Para energía conecta Circuito a IN de UPS, OUT de UPS a IN de PDU y OUT de PDU a cada IN. El enlace de tierra y la verificación del gabinete se registran por separado.
5. Para observar un recorrido completo, pulsa **Recorrido del PC** y carga el ejemplo PC → ISP si no hay camino. Desconecta el puerto 1 del panel para interrumpir el recorrido. Los ejemplos y los cambios de modo pueden reemplazar el borrador. Guarda antes una copia con otro nombre.
6. En **Ajustes** documenta la verificación de puesta a tierra del escenario. Añade etiquetas y descripción. Evalúa el montaje. La puntuación es didáctica y no acredita seguridad ni cumplimiento de normas.
7. Guarda el proyecto. El menú **…** permite importar y exportar JSON, generar un PNG de la vista elegida y abrir el informe para imprimir o guardar como PDF.
8. Practica T568A/B, resuelve un diagnóstico y haz un examen. El panel muestra la actividad y los temas fallados.

Ctrl+K abre el buscador. Ctrl+Z y Ctrl+Y recorren el historial de edición del gabinete durante la sesión. Suprimir quita la selección y sus cables. Escape cierra el diálogo o sale de la vista ampliada.

## Arquitectura

- `src/model.ts` define tipos, perfiles de ejemplo, colores, formatos e inventarios de referencia. Los índices de equipo forman parte del formato de proyecto. Añade modelos al final o migra los índices de proyectos anteriores.
- `src/engine.ts` concentra los cálculos de ocupación, compatibilidad, rutas y evaluación, la validación de importaciones, las plantillas y el cálculo IPv4. La posición indica la U inferior y la numeración aumenta desde la base.
- `src/store.ts` contiene el estado Zustand, instantáneas de hasta 40 acciones y persistencia selectiva. Las copias se identifican por nombre. El último guardado del mismo nombre sustituye la copia anterior.
- `src/Studio.tsx`, `src/hardware.tsx` y `src/Connections.tsx` implementan montaje con dnd-kit, dibujo SVG y topología React Flow. La geometría de los nodos es de presentación. Los enlaces se modifican con los selectores de puertos.
- `src/content.ts`, `src/applied.ts` y `src/Quiz.tsx` reúnen lecciones, términos y ejercicios. El banco contiene 210 preguntas derivadas de 105 pares de definiciones y errores, cinco de identificación, diez de subnetting y veinte de aplicación. El examen final extrae 40.
- `src/Study.tsx`, `src/ComponentGuide.tsx` y `src/labs.tsx` reúnen navegación educativa, fichas, informe, prácticas, simulaciones y calculadoras. `src/main.tsx` gestiona rutas por hash. `src/style.css` incluye Tailwind y las reglas adaptativas.
- `public/` conserva la presentación y recursos locales. `dist/` es la compilación web y debe servirse mediante HTTP desde la raíz. No publiques estas carpetas sin revisar permisos.

## Material y atribución

Se extrajo el texto de las 193 páginas de **Presentación - Curso Redes básicas**, Ing. Stevenson Canó, Canó Academy, y se revisó la composición visual mediante miniaturas. El programa de 28 lecciones resume los temas con referencias al PDF. El contenido complementario incluye ejemplos, precisiones y reglas de laboratorio. Las imágenes cN proceden de la página N de la presentación y las gN del PDF **Buenas y malas prácticas - Cableados Reales** de la carpeta Cableado Estructurado. Uso local de estudio con los archivos del alumno. No se presume licencia de redistribución. Las ilustraciones de equipos son SVG propios.

La carpeta indicada **Redes Bas** estaba vacía. Se encontró el curso en la carpeta vecina **Redes Basicas/Redes Basicas**. La referencia de RackLab fue **descarga.svg**. Se examinó **Dashboard/cano-redes-basicas-v1.5.html**, un panel monolítico del curso con simulaciones de IP, DNS, DHCP y VLAN. No se encontró un HTML independiente llamado RackLab. Se mantuvieron intactos los archivos originales.

Lecturas complementarias en Material de estudio. [Fluke Networks sobre distancias del canal](https://www.flukenetworks.com/blog/cabling-chronicles/say-goodbye-weakest-links), [Cisco sobre PoE](https://www.cisco.com/c/en/us/td/docs/switches/lan/c9000/infra/poe/poe-configuration-guide.pdf) e [IETF sobre /31](https://www.rfc-editor.org/rfc/rfc3021.html).

## Verificación

```powershell
npm test
npm run e2e
npm run build
```

- 25 pruebas Vitest en `src/rack.test.ts`. Cubren ocupación, superposición, movimiento, carga y fondo, medios, disponibilidad, alimentación, PoE, rutas, prefijos, evaluación, calificación y JSON de las doce plantillas.
- Seis flujos Playwright en `e2e/main.spec.ts` con Chrome instalado. Se probaron 1440×960, 1024×768 y 390×844. Incluyen arrastre, recarga, guardado, descargas, movimiento de 2U, deshacer y rehacer, reimportación, conexiones, recorrido del PC, cableado, diagnóstico, quiz, progreso, navegación y tema claro. Las capturas intermedias se escriben en ../../work.
- Compilación de producción verificada. Vite omite la directiva de cliente de React Flow durante el empaquetado. No se probó impresión en papel, otros navegadores ni hardware táctil físico.

## Alcance y pendientes

- El inventario ofrece 22 equipos montables, doce ejemplos y cuatro formatos de gabinete. La altura personalizada va de 1 a 80U. Las dimensiones, capacidades, consumos, reservas y puntuaciones son ejemplos. No se modelan en 3D rieles, colisiones traseras, ancho de accesorios laterales, ventilación o certificaciones. Algunos frentes y reversos son esquemáticos.
- La nota usa ocho criterios binarios de 15, 15, 15, 15, 10, 10, 10 y 10 puntos. Se proponen un 10 % de holgura y el tercio inferior para masa elevada como reglas de este ejercicio. El examen oculta recomendaciones hasta evaluar. Desafío y examen comparten un objetivo de oficina. La reparación y las guías tienen un escenario inicial cada una.
- Las rutas usan continuidad y estado manual. Los perfiles de óptica y DAC son fijos. No se negocian velocidades ni se calculan pérdidas ópticas. PoE reserva 30 W por equipo en un switch de 195 W. El interruptor de encendido es manual. El recorrido no reproduce decisiones de routing, reglas reales de firewall ni protocolos. El circuito, terminales, PC y toma se simplifican. La evaluación revisa carga y rutas básicas, sin simular la transferencia completa de un ATS ni instalaciones eléctricas reales.
- Las 105 entradas de consulta y las fichas de montaje tienen distinta profundidad. Queda ampliar fotografías, vistas, partes identificadas, comparativas y bibliografía individual hasta cubrir los 25 campos en todas las fichas. La galería contiene diez imágenes comentadas. No están documentadas fotográficamente todas las situaciones solicitadas.
- Las doce secuencias de protocolos muestran estados didácticos. El edificio permite agregar y conectar plantas con una topología fija por planta. El probador permite escoger fallas de muestra. La práctica de terminación interactiva se concentra en el plug. Jack, panel y herramientas tienen guía visual, sin manipulación completa. Los diagnósticos usan escenarios aislados y comandos predeterminados con respuestas variables.
- No todas las preguntas disponen de una explicación individual para cada distractor. Las tareas de arrastre y montaje se evalúan en sus laboratorios, fuera del examen de preguntas. Faltan ejercicios específicos de emparejamiento y edición directa de diagramas dentro del examen. La repetición espaciada utiliza intervalos sencillos. El progreso cuenta actividades completadas, no dominio profesional.
- El informe presenta inventario, consumo, posiciones, conexiones, vistas, diagrama y recomendaciones. Sigue pendiente una BOM consolidada por referencia comercial, paginación para impresoras concretas, auditoría exhaustiva de accesibilidad y validación técnica de cada caso con equipamiento real.

