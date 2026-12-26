import type { Lesson, SourceReference } from "./model";
export const sources: SourceReference[] = [
  {
    title: "Fluke Networks · Canal y latiguillos",
    url: "https://www.flukenetworks.com/blog/cabling-chronicles/say-goodbye-weakest-links",
  },
  {
    title: "Cisco · Power over Ethernet",
    url: "https://www.cisco.com/c/en/us/td/docs/switches/lan/c9000/infra/poe/poe-configuration-guide.pdf",
  },
  {
    title: "IETF · RFC 3021, enlaces /31",
    url: "https://www.rfc-editor.org/rfc/rfc3021.html",
  },
  { title: "IETF · DHCP", url: "https://www.rfc-editor.org/rfc/rfc2131.html" },
  { title: "IETF · TCP", url: "https://www.rfc-editor.org/rfc/rfc9293.html" },
  {
    title: "IETF · Espacio privado",
    url: "https://www.rfc-editor.org/rfc/rfc1918.html",
  },
];
export const lessons: Lesson[] =
  `6|Una red de datos|Una red reúne dispositivos que intercambian información mediante medios y reglas comunes. Internet interconecta redes independientes.|Portátil → LAN → router → proveedor|Como en un servicio postal, tener camino no garantiza que el receptor entienda el mensaje. Los protocolos definen el intercambio.
11|Cobre y cableado estructurado|Los pares trenzados transportan señales diferenciales. Mantener el trenzado cerca de la terminación reduce el acoplamiento de ruido.|PC → toma → cable horizontal → panel → switch|El enlace permanente convencional admite hasta 90 m y el canal hasta 100 m con latiguillos bajo condiciones de diseño. Temperatura, calibre y tipo de cordón pueden reducir el límite.
16|T568A y T568B|Ambos esquemas conservan cuatro pares. Intercambian verde y naranja. Un cable directo conserva el mismo mapa en ambos extremos.|T568B → pines 1 y 2 naranja → T568B|La continuidad pin a pin puede ocultar un par dividido. Comprueba la composición de los pares además de los números.
17|Fibra y distribución óptica|La fibra guía luz por un núcleo. Los distribuidores protegen empalmes y permiten parchear un enlace sin manipular la troncal.|Transceptor → latiguillo → ODF → backbone|Como dos linternas y receptores, TX debe llegar a RX en un enlace dúplex. Verifica polaridad, longitud de onda, pérdidas y limpieza.
23|Tierra, antenas y radio|El curso muestra la barra de tierra y varios tipos de antenas. Una antena direccional concentra energía en determinadas direcciones.|Radio → antena direccional → enlace remoto|La ganancia se parece al haz de un reflector. Deja la verificación eléctrica y equipotencial a personal cualificado.
29|Equipos y seguridad perimetral|El switch entrega tramas dentro de la LAN. El router decide el próximo salto IP. El firewall aplica una política entre zonas.|ONT → firewall → switch → servidor|Son funciones que pueden coexistir en un equipo. Como en recepción, la política decide quién pasa y debe registrar decisiones para revisión.
35|Gabinetes, MDF e IDF|El gabinete sostiene equipos y ordena cables. El MDF concentra la distribución principal y los IDF acercan el acceso a los usuarios.|MDF → fibra vertical → IDF → puestos|Imagina una estantería numerada. Cada U ocupa 44,45 mm de altura. Verifica fondo, carga y ventilación. 19 pulgadas describe el montaje nominal.
40|Herramientas y montaje|La herramienta de impacto asienta conductores en contactos IDC. La crimpadora prensa un plug compatible. Identifica los dos extremos antes de probar.|Identificar → terminar → probar → documentar|Como una llave de medida precisa, el útil debe coincidir con el conector. Sigue los colores del fabricante en el jack.
51|Topologías y roles|BUS comparte un troncal, RING forma un anillo, STAR concentra enlaces y MESH ofrece caminos alternos. Peer to Peer reparte funciones entre pares.|Equipo A → centro de estrella → equipo B|Como un aeropuerto central, el switch concentra dependencias. Peer to Peer describe roles y puede funcionar en una estrella física.
57|LAN, WLAN, MAN y WAN|Una LAN cubre un entorno local. WLAN usa acceso inalámbrico local. MAN interconecta sedes metropolitanas y WAN enlaza redes distantes.|WLAN → LAN de oficina → WAN → sucursal|Son escalas comparables a barrio, ciudad y región. La tecnología por sí sola no determina el alcance administrativo.
61|Acceso al proveedor|DSL aprovecha pares telefónicos, un WISP ofrece acceso por radio y la fibra oscura se contrata sin electrónica de transmisión activa.|Sede A → fibra oscura → sede B|Alquilar una carretera vacía exige aportar vehículos. Dimensiona ópticas y mantenimiento en ambos extremos.
66|OSI y TCP/IP|OSI separa física, enlace, red, transporte, sesión, presentación y aplicación. TCP/IP agrupa las funciones superiores en aplicación y combina enlace y física en acceso.|Datos → segmento TCP → paquete IP → trama → bits|Como sobres anidados, cada cabecera atiende una función. El receptor interpreta las capas en orden inverso.
69|MAC y direccionamiento local|Ethernet identifica interfaces con direcciones MAC. El destino de una trama enrutada es el siguiente salto en el segmento local.|PC → MAC de gateway → router|La dirección del mensajero cambia por tramo. Las MAC pueden configurarse o aleatorizarse.
72|TCP, UDP y sesiones|TCP ordena bytes y retransmite pérdidas. Abre con SYN, SYN-ACK y ACK. UDP entrega datagramas sin garantía de orden o entrega.|Cliente SYN → servidor SYN-ACK → cliente ACK|TCP se parece a un envío con acuse. FIN permite cierre ordenado por dirección. RST interrumpe la sesión y el cierre no siempre requiere cuatro paquetes separados.
78|Puertos y servicios|Los puertos de transporte permiten distinguir aplicaciones. El cliente suele usar un puerto efímero y el servidor escucha en uno conocido.|Cliente 51000 → TCP 443 → servicio HTTPS|Un puerto es como una extensión telefónica. El número sugiere un servicio, sin demostrar qué aplicación escucha.
82|Colisión y broadcast|Un hub comparte el medio. El switch separa segmentos por puerto y difunde broadcasts dentro de la VLAN. El router delimita ese alcance.|Broadcast → switch → puertos de la misma VLAN|Como una sala con altavoz, cada VLAN tiene audiencia propia. En Ethernet full duplex moderno no hay colisiones normales.
97|ARP y aprendizaje MAC|ARP resuelve una IPv4 vecina a MAC. El switch aprende la MAC de origen por puerto y VLAN, luego busca la de destino.|Solicitud broadcast → respuesta unicast → caché ARP|Son dos agendas distintas. Si el destino IP es remoto, ARP busca al gateway. Un destino MAC desconocido se inunda en la VLAN.
102|VLAN, Access y Trunk|Una VLAN separa dominios de difusión de capa 2. Un puerto access sirve normalmente una VLAN sin etiqueta. Un trunk transporta varias mediante 802.1Q.|PC VLAN 10 → trunk → switch → VLAN 10|VLAN y subred IP pertenecen a capas distintas. Para comunicar subredes se requiere enrutamiento y una política que lo permita.
106|IPv4 pública y privada|IPv4 tiene 32 bits. Los rangos privados incluyen 10/8, 172.16/12 y 192.168/16. Su reutilización exige coordinar conexiones entre sedes.|192.168.1.20 → gateway → salida NAT|Como extensiones internas, las IP privadas pueden repetirse entre organizaciones. También existen rangos especiales que no son públicos ni RFC 1918.
112|Máscaras, CIDR y subnetting|El prefijo cuenta bits de red. Aplicar AND entre dirección y máscara identifica la subred. Un bloque /26 contiene 64 direcciones.|192.168.1.70/26 → red .64 → broadcast .127|Como dividir una calle en manzanas, los límites deben alinearse. En /31 punto a punto se usan ambos extremos y /32 identifica una sola dirección.
119|Unicast, multicast y broadcast|Unicast identifica un destinatario, multicast un grupo y broadcast a todos en el dominio. La última dirección convencional de una subred es su broadcast.|10.0.1.0/24 → hosts .1 a .254 → difusión .255|Es la diferencia entre llamada, grupo y altavoz. IPv6 utiliza multicast en lugar de broadcast.
125|DHCP y DORA|DHCP concede una dirección y opciones por tiempo limitado. En la asignación inicial el cliente descubre, recibe ofertas, solicita y obtiene confirmación.|Discover → Offer → Request → ACK|Como alquilar una habitación, la concesión caduca. Un relay puede comunicar VLAN y servidor. La renovación puede omitir descubrimiento.
136|DNS y URL|DNS asocia nombres a registros. El resolvedor recursivo consulta la jerarquía y conserva resultados en caché. Una URL también especifica esquema y ruta.|Cliente → resolvedor → raíz → TLD → autoritativo|El directorio puede guardar la respuesta según TTL. Un registro A contiene IPv4 y AAAA contiene IPv6. DNS clásico utiliza UDP y TCP.
143|NTP y operaciones|NTP sincroniza relojes para correlacionar registros y eventos entre sistemas. Revisa origen, desfase y accesibilidad.|Fuente horaria → servidor NTP → equipos|Como músicos con metrónomo común, los registros necesitan una referencia. La zona horaria cambia la representación local.
150|Frecuencia y propagación|La frecuencia mide ciclos por segundo. La longitud de onda disminuye al aumentar la frecuencia en el mismo medio. Obstáculos atenúan la señal.|AP → pared → cliente|Como una voz tras una puerta, la recepción depende del entorno. La cobertura también depende de potencia, antenas y sensibilidad.
156|Canales e interferencia Wi-Fi|Un canal más ancho utiliza más espectro. Si varias celdas comparten canal, compiten por tiempo de aire. Canales parcialmente superpuestos pueden interferir.|AP 1 canal 1 → AP 2 canal 6 → AP 3 canal 11|Como carriles, la separación importa. 1, 6 y 11 es un plan habitual en 2,4 GHz a 20 MHz donde esté permitido. Revisa regulación y ocupación.
172|Virtualización y disponibilidad|Un hipervisor reparte CPU, memoria y dispositivos entre invitados. Consolidar mejora utilización y concentra impacto si falla el host.|Hardware → hipervisor → VM A y VM B|Como apartamentos, las máquinas comparten edificio. Alta disponibilidad requiere recursos alternos, copias y ensayos de recuperación.
184|Proxmox, KVM y LXC|Proxmox VE gestiona máquinas virtuales con KVM y contenedores LXC. Una VM usa su propio núcleo. Un contenedor Linux comparte el del host.|Host Linux → KVM → sistema invitado|Compartir cocina reduce recursos y cambia el aislamiento. Revisa compatibilidad del núcleo y separa las redes de gestión y servicio.`
    .split("\n")
    .map((l) => {
      let [p, title, text, example, extra] = l.split("|");
      return { page: +p, title, text, example, extra };
    });
export const terms =
  `Rack · Bastidor|Soporte normalizado para equipos y paneles|Confundir el ancho exterior con los rieles de 19 pulgadas
U · Rack unit|Paso vertical de 44,45 mm para el montaje|Medir solo el frontal sin contar todas las U ocupadas
MDF · Main Distribution Frame|Distribuidor principal que concentra enlaces del edificio|Llevar todos los cables horizontales a la sala principal excediendo distancias
IDF · Intermediate Distribution Frame|Distribuidor intermedio que acerca el acceso a cada planta|Olvidar dimensionar el enlace ascendente de una planta
Gabinete · Enclosure|Recinto con puertas que protege los equipos de acceso no autorizado|Cerrar la puerta contra los conectores sin dejar fondo de servicio
Rack abierto · Open frame|Bastidor sin puertas para salas de acceso controlado|Montarlo en un pasillo público sin control físico
Rieles · Mounting rails|Perfiles que sostienen el chasis y fijan su posición|Asumir que cualquier guía soporta un servidor largo
Tuerca enjaulada · Cage nut|Rosca cautiva para orificios cuadrados del bastidor|Elegir una jaula incompatible con el recorte
Tornillo · Rack screw|Fijación roscada que sujeta las orejas de montaje|Mezclar rosca métrica con una tuerca imperial
Bandeja fija · Fixed shelf|Superficie para apoyar equipos sin orejas|Dejar equipos sueltos que se desplazan al tirar del cable
Bandeja deslizante · Sliding shelf|Soporte extraíble que permite acceso de mantenimiento|No reservar holgura para extender la bandeja
Panel ciego · Blanking panel|Cierre de huecos que limita la recirculación térmica|Tapar una entrada activa de aire
Organizador horizontal · Horizontal manager|Canal frontal entre filas para guiar latiguillos|Comprimir mazos con la tapa de la guía
Organizador vertical · Vertical manager|Guía lateral que lleva cables entre alturas|Invadir la ruta lateral de mantenimiento
Anillas · Cable rings|Aros abiertos que retienen grupos pequeños de cables|Concentrar el peso de todo el mazo sobre una anilla
Ventilador · Fan|Impulsor que fuerza circulación de aire|Oponer el flujo a los ventiladores del chasis
Sensor térmico · Temperature probe|Sonda que mide temperatura en un punto del rack|Medir solo la salida cuando interesa la temperatura de admisión
Barra de tierra · Bonding bar|Punto común de unión equipotencial para partes metálicas|Suponer que una barra aislada ya garantiza equipotencialidad
Puerta perforada · Perforated door|Acceso con superficie abierta para intercambio de aire|Ignorar el porcentaje de apertura requerido por el servidor
Cepillo pasacables · Brush panel|Paso flexible que limita fugas de aire alrededor de cables|Forzar conectores grandes por una abertura pequeña
Patch panel · Panel de parcheo|Terminación pasiva que presenta los enlaces fijos en puertos frontales|Esperar que aprenda direcciones MAC
Cat5e · Categoría 5 mejorada|Cableado de 100 MHz habitual para Gigabit Ethernet|Afirmar que solo permite 100 Mb/s
Cat6 · Categoría 6|Cableado de 250 MHz para gigabit y tramos limitados de 10G|Garantizar 10G a 100 metros con Cat6 sin evaluar el canal
Cat6A · Categoría 6 aumentada|Cableado de 500 MHz para 10GBASE-T en canal conforme de 100 m|Instalar solo el panel mejorado y dar por cumplida toda la categoría
Panel modular · Modular panel|Bastidor que acepta jacks individuales intercambiables|Usar módulos de ancho que bloquea posiciones vecinas
Panel óptico · Fiber patch panel|Presenta adaptadores ópticos para interconexión frontal|Dejar adaptadores sin protección frente al polvo
ODF · Optical Distribution Frame|Distribuidor que organiza fibras, empalmes y terminaciones ópticas|Guardar excedente de fibra con curvas muy cerradas
Bandeja de empalme · Splice tray|Protege uniones y reserva de fibra dentro del distribuidor|Dejar el protector de empalme fuera del soporte
Pigtail · Cola de fibra|Tramo con conector en un extremo y fibra para empalme en el otro|Pedir dos conectores para el extremo destinado a fusión
Keystone jack · Módulo de toma|Receptáculo modular con terminación posterior para el cable fijo|Copiar el orden visual del plug sobre contactos IDC distintos
Faceplate · Placa de pared|Placa que mantiene las tomas en el área de trabajo|Dejar sin identificar la toma del usuario
Patch cord · Latiguillo|Cable terminado y flexible que une puertos cercanos|Contar solo cable fijo al calcular el canal
UTP · Unshielded twisted pair|Pares de cobre trenzados sin pantalla metálica|Deshacer varios centímetros del trenzado al terminar
FTP · Foiled twisted pair|Cable F/UTP con lámina general alrededor de pares sin pantalla individual|Diseñar una pantalla sin continuidad ni unión prevista
STP · Shielded twisted pair|Denominación amplia para cable de pares con blindaje|Confundir blindaje con el protocolo Spanning Tree del mismo acrónimo
SMF · Single-mode fiber|Fibra de núcleo pequeño para propagación en un modo espacial|Combinar una óptica de largo alcance con fibra inadecuada
MMF · Multimode fiber|Fibra que admite distintos modos y presenta dispersión modal|Suponer que todas las clases OM tienen igual alcance
RJ45 · Plug 8P8C|Conector modular de ocho posiciones habitual en Ethernet de cobre|Prensar un plug incompatible con el calibre del conductor
LC · Lucent Connector|Conector óptico compacto con férula de 1,25 mm|Confundir formato compacto con garantía de compatibilidad óptica
SC · Subscriber Connector|Conector óptico de inserción recta con férula de 2,5 mm|Acoplar acabados APC y UPC
Acoplador · Fiber adapter|Alinea las férulas de dos conectores ópticos|Confundir alineación mecánica con conversión de señal
DAC · Direct Attach Copper|Conjunto twinax con extremos integrados para enlaces cortos|Elegir un cable no admitido por los equipos de ambos extremos
SFP · Small Form-factor Pluggable|Módulo intercambiable habitual en enlaces de 1 Gb/s|Ignorar el soporte del módulo en el puerto anfitrión
SFP+ · Enhanced SFP|Formato enchufable empleado en enlaces de 10 Gb/s|Suponer que una jaula SFP de 1G funciona a 10G
QSFP · Quad SFP|Familia de módulos con múltiples canales paralelos|Activar breakout sin verificar soporte del puerto
Switch administrable · Managed switch|Conmutador que permite configurar VLAN y consultar contadores|Cambiar la VLAN de administración sin prever acceso alterno
Switch no administrable · Unmanaged switch|Conmutador de instalación directa sin configuración normal por usuario|Depender de él para definir trunks manualmente
PoE · Power over Ethernet|Entrega energía y datos por el enlace de cobre tras detectar un receptor compatible en PoE estándar|Sumar solo potencia por puerto y omitir el presupuesto total
Switch de acceso · Access switch|Conecta terminales y aplica políticas en el borde de la LAN|Olvidar puertos de reserva para nuevos usuarios
Distribución · Distribution switch|Agrega switches de acceso y puede aplicar políticas entre redes|Dimensionar agregación sin estimar tráfico simultáneo
Core · Núcleo|Interconecta bloques de distribución con alta capacidad|Concentrar todos los caminos críticos en un único enlace
Capa 2 · Layer 2 switch|Reenvía tramas por MAC dentro de una VLAN|Esperar enrutamiento entre VLAN sin función de capa 3
Capa 3 · Layer 3 switch|Combina conmutación con rutas IP entre interfaces lógicas|Omitir la dirección de gateway de cada subred
Router · Enrutador|Elige siguiente salto por coincidencia de prefijo IP|Configurar solo la ruta de ida
Firewall · Cortafuegos|Aplica reglas de seguridad al tráfico entre zonas|Permitir tráfico innecesario entre usuarios y administración
ONT · Optical Network Terminal|Termina el acceso óptico PON en el abonado|Sustituirla sin coordinar el aprovisionamiento del operador
Módem · Modem|Modula y demodula señales sobre el medio de acceso|Atribuirle siempre funciones de NAT y Wi-Fi
Conversor de medios · Media converter|Adapta una señal entre interfaces como cobre y fibra|Esperar conversión automática de cualquier velocidad
AP · Access point|Integra estaciones inalámbricas en una red de distribución|Cubrir toda una planta solo aumentando potencia
Controlador WLAN · Wireless controller|Centraliza políticas y gestión de puntos de acceso|Omitir compatibilidad entre firmware y AP
Balanceador · Load balancer|Distribuye solicitudes entre servidores disponibles|Enviar sesiones a servidores sin comprobar su salud
Servidor · Server|Ofrece servicios a clientes por la red|Desatender acceso posterior a fuentes y discos
NAS · Network Attached Storage|Comparte almacenamiento de archivos por red|Considerar RAID una copia de seguridad independiente
NVR · Network Video Recorder|Graba flujos de vídeo de cámaras IP|Calcular almacenamiento sin bitrate ni retención
DVR · Digital Video Recorder|Digitaliza y almacena señales de cámaras analógicas en modelos convencionales|Asumir entradas IP en un modelo exclusivamente coaxial
KVM · Keyboard Video Mouse|Comparte consola física entre varios servidores|Confundir el selector de consola con el hipervisor Linux
UPS · Uninterruptible Power Supply|Mantiene energía temporal mediante baterías e inversor|Dimensionar únicamente en VA sin comprobar watts
PDU · Power Distribution Unit|Reparte una entrada eléctrica entre varias cargas|Esperar autonomía de una regleta de distribución
PDU vertical 0U · Zero U|Distribución lateral sin consumir alturas frontales|Bloquear las fuentes extraíbles con la regleta lateral
PDU inteligente · Metered PDU|Mide energía y según modelo permite controlar salidas|Dar por hecho que medir implica conmutar tomas
Banco de baterías · Battery pack|Aumenta energía almacenada de una UPS compatible|Combinar tensión o modelo de batería incorrectos
ATS · Automatic Transfer Switch|Transfiere la alimentación entre fuentes alternativas|Conectar ambas entradas al mismo punto de falla
Tierra · Grounding|Sistema de referencia y protección eléctrica coordinado con uniones equipotenciales|Improvisar conexiones eléctricas sin verificación profesional
SPD · Surge protective device|Limita sobretensiones transitorias|Esperar que sostenga la carga durante un apagón
Punch Down Tool · Impactadora|Asienta hilos en contactos de desplazamiento de aislamiento|Orientar el filo hacia el tramo útil
Crimping Tool · Crimpadora|Prensa contactos y retención de un plug modular|Prensar sin introducir la cubierta bajo la retención
Pass-Thru · Crimpadora pasante|Corta al ras conductores que atraviesan un plug pasante|Dejar puntas sobresalientes por cuchilla gastada
Cable Stripper · Pelacables|Retira la cubierta sin dañar el aislamiento interior|Ajustar la cuchilla demasiado profunda
Tijeras · Electrician scissors|Cortan y alinean conductores antes de la terminación|Dejar longitudes irregulares antes de insertar el plug
Probador · Wire mapper|Comprueba continuidad y correspondencia de pines|Dar por certificado el rendimiento solo por encender ocho luces
Certificador · Cable certifier|Compara pérdidas y diafonía con límites de una categoría|Elegir perfil de canal para medir enlace permanente
Generador de tonos · Toner|Inyecta una señal de identificación en el cable compatible|Aplicarlo sobre un circuito no admitido
Sonda · Probe|Detecta el tono para localizar un cable en un grupo|Confiar en la primera señal inducida en un cable vecino
Etiquetadora · Label printer|Imprime identificadores duraderos para rutas y equipos|Usar códigos distintos en extremos del mismo enlace sin registro
Fusionadora · Fusion splicer|Alinea y une fibras mediante arco controlado|Fusionar caras sucias o mal cortadas
OTDR · Reflectómetro óptico|Localiza eventos según luz retrodispersada y tiempo de retorno|Ignorar zonas muertas y bobinas de lanzamiento
Medidor óptico · Power meter|Mide potencia recibida en una longitud de onda seleccionada|Confundir dBm absolutos con pérdidas en dB
VFL · Visual fault locator|Usa luz visible para localizar discontinuidades cercanas|Mirar directamente el extremo de una fibra
VLAN · Virtual LAN|Dominio lógico de difusión de capa 2|Creer que cambiar solo el prefijo crea otra VLAN
LAN · Local Area Network|Red local de una sede o entorno limitado|Definirla únicamente por usar cable
WAN · Wide Area Network|Interconexión de redes en áreas extensas|Olvidar la latencia entre sedes
ARP · Address Resolution Protocol|Resuelve IPv4 vecina a dirección de enlace|Buscar la MAC de un servidor remoto en lugar del gateway
MAC · Media Access Control|Identificador de interfaz utilizado en tramas Ethernet|Tratarlo como identidad inmutable del usuario
DHCP · Dynamic Host Configuration Protocol|Concede parámetros IP durante un periodo|Definir un pool que incluye direcciones estáticas en uso
DNS · Domain Name System|Sistema distribuido de nombres y registros|Cambiar el registro sin considerar cachés y TTL
NTP · Network Time Protocol|Sincroniza relojes entre sistemas|Confundir desfase del reloj con zona horaria
TCP · Transmission Control Protocol|Transporte de flujo de bytes fiable y ordenado|Suponer que conserva fronteras entre mensajes
UDP · User Datagram Protocol|Transporte de datagramas sin retransmisión incorporada|Contar con entrega garantizada por el transporte
IP · Internet Protocol|Direcciona y reenvía paquetes entre redes|Usar una misma dirección en dos hosts del segmento
CIDR · Classless Inter-Domain Routing|Representa bloques mediante longitud de prefijo|Deducir la máscara solo del primer octeto
Gateway · Puerta de enlace|Siguiente salto para destinos fuera de la red local|Configurar un gateway inalcanzable desde el segmento
Backbone · Troncal|Infraestructura que conecta distribuidores de red|Dimensionar enlaces entre pisos como si sirvieran a un único usuario
Uplink · Enlace ascendente|Enlace hacia un nivel superior de agregación|Asumir que implica necesariamente fibra
Trunk · Troncal VLAN|Enlace capaz de transportar varias VLAN etiquetadas|No coordinar VLAN permitidas en ambos extremos
Access Port · Puerto de acceso|Interfaz que asocia tráfico ordinario sin etiqueta a una VLAN|Asignar un usuario a una VLAN diferente a la de su servicio`
    .split("\n")
    .map((x) => x.split("|"));
