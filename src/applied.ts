import type { Question } from "./model";
export const applied: Question[] = [
  [
    "orden",
    131,
    "Ordena la concesión DHCP inicial",
    "Discover|Offer|Request|ACK",
    "Primero se localiza un servidor. La oferta presenta parámetros, la solicitud selecciona uno y el ACK confirma la concesión.",
  ],
  [
    "orden",
    73,
    "Ordena la apertura habitual de una sesión TCP",
    "SYN|SYN-ACK|ACK",
    "Cada extremo comunica su número de secuencia y recibe confirmación. Un ACK inicial no sustituye al SYN.",
  ],
  [
    "orden",
    66,
    "Ordena la encapsulación desde una aplicación sobre TCP",
    "Datos|Segmento|Paquete IP|Trama Ethernet|Bits",
    "El transporte forma segmentos, IP dirige paquetes, Ethernet entrega tramas en el salto local y el medio transporta señales.",
  ],
  [
    "orden",
    47,
    "Ordena la preparación de un gabinete antes de ponerlo en servicio",
    "Revisar requisitos y fichas|Comprobar soporte y espacio|Montar y fijar equipos|Terminar y etiquetar enlaces|Probar y documentar",
    "Comprueba límites antes de cargar los rieles. Las pruebas finales deben corresponder al mapa ya etiquetado.",
  ],
  [
    "orden",
    39,
    "Completa el diagrama desde la toma de pared al distribuidor principal",
    "Faceplate|Cable horizontal|Patch panel del IDF|Switch de acceso|Backbone|MDF",
    "En este diseño el tramo fijo llega al panel de planta y el switch agrega usuarios hacia el backbone.",
  ],
  [
    "varias",
    111,
    "Selecciona todas las direcciones privadas RFC 1918",
    "10.12.0.4|172.31.2.3|192.168.5.6|!172.32.0.2|!169.254.1.1",
    "El intervalo 172.16/12 acaba en 172.31.255.255. 169.254/16 es de enlace local.",
  ],
  [
    "varias",
    102,
    "Elige las dos afirmaciones válidas sobre VLAN",
    "Separan dominios de difusión|Un trunk puede llevar varias VLAN|!Eliminan la necesidad de routing entre subredes|!Son la máscara de red",
    "La etiqueta identifica el dominio de capa 2. Una máscara identifica un prefijo IP y no habilita comunicación entre redes.",
  ],
  [
    "varias",
    35,
    "¿Qué límites consultarías antes de instalar un chasis de 4U?",
    "Peso admisible|Fondo útil|Altura libre continua|!Número de direcciones DHCP|!Valor de TTL",
    "La capacidad mecánica y el volumen disponible determinan el montaje. DHCP y TTL no describen el chasis.",
  ],
  [
    "varias",
    16,
    "¿Qué fallas podría omitir un probador básico de continuidad pin a pin?",
    "Diafonía excesiva|Par dividido con mapa recto|!Conductor abierto|!Inversión de pines 1 y 2",
    "Una apertura elimina continuidad y la inversión altera el mapa. El acoplamiento y la geometría de los pares exigen pruebas adicionales.",
  ],
  [
    "varias",
    143,
    "Elige efectos de la desincronización de relojes",
    "Orden de eventos ambiguo|Errores de validez temporal de certificados|!Cambio de VLAN|!Rotura física de la fibra",
    "Marcas temporales y certificados dependen de la hora. La VLAN y el estado físico de la fibra no dependen del reloj civil.",
  ],
  [
    "texto",
    97,
    "Completa la sigla. En IPv4, ___ busca la MAC de un vecino.",
    "ARP",
    "ARP pregunta por una dirección IP en el enlace. DNS resuelve nombres y DHCP concede parámetros.",
  ],
  [
    "texto",
    136,
    "Escribe el tipo de registro DNS para una dirección IPv6.",
    "AAAA",
    "A contiene IPv4. AAAA proporciona una dirección IPv6 de 128 bits.",
  ],
  [
    "texto",
    117,
    "Escribe solo el prefijo decimal de 255.255.255.224.",
    "27",
    "Son 24 unos completos más los tres de 11100000. Los cinco bits restantes identifican 32 posiciones.",
  ],
  [
    "texto",
    39,
    "Escribe la sigla del distribuidor intermedio de planta.",
    "IDF",
    "El IDF agrega el cableado horizontal. El MDF ocupa el papel principal.",
  ],
  [
    "texto",
    78,
    "Escribe el puerto TCP predeterminado de HTTPS.",
    "443",
    "HTTPS sobre TCP utiliza 443 por defecto. El puerto 80 corresponde a HTTP convencional.",
  ],
  [
    "vf",
    83,
    "En un enlace Ethernet full duplex normal se esperan colisiones.",
    "Falso",
    "Transmisión y recepción disponen de canales independientes. La contienda clásica era propia del medio compartido.",
  ],
  [
    "vf",
    114,
    "Una dirección /32 identifica un único destino IPv4.",
    "Verdadero",
    "El prefijo fija los 32 bits. No queda un bit de host para distinguir otra dirección.",
  ],
  [
    "vf",
    76,
    "UDP incluye retransmisión automática de los datagramas perdidos.",
    "Falso",
    "Una aplicación puede implementar reintentos por encima de UDP. El propio transporte no los realiza.",
  ],
  [
    "vf",
    184,
    "Dos contenedores LXC en el mismo host comparten el núcleo del host.",
    "Verdadero",
    "El aislamiento ocurre a nivel del sistema operativo. Una VM sí puede ejecutar un núcleo invitado.",
  ],
  [
    "vf",
    17,
    "Dos módulos ópticos son necesariamente compatibles si ambos conectores son LC.",
    "Falso",
    "El conector solo indica acoplamiento mecánico. Compara velocidad, estándar óptico, fibra, longitud de onda y presupuesto de pérdidas.",
  ],
].map(([kind, p, q, values, why]) => {
  let parts = String(values).split("|"),
    choices =
      kind === "vf"
        ? ["Verdadero", "Falso"]
        : kind === "texto"
          ? []
          : parts.map((x) => x.replace(/^!/, "")),
    key = parts.filter((x) => !x.startsWith("!"));
  return {
    kind: String(kind),
    page: +p,
    q: String(q),
    why: String(why),
    choices,
    topic: "Aplicación",
    level:
      kind === "vf"
        ? "Verdadero o falso"
        : kind === "orden"
          ? "Ordenar"
          : kind === "texto"
            ? "Completar"
            : "Selección múltiple",
    answer: kind === "varias" ? key.sort().join(" · ") : key.join(" → "),
  };
});
