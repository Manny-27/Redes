export type Equipment = {
  name: string;
  group: string;
  u: number;
  depth: number;
  kg: number;
  w: number;
  n: number;
  info: string;
  tip: string;
  pic: number;
};
export type EquipmentPort = { id: string; type: string; rate: number };
export type RackPlacement = {
  id: string;
  k: number;
  y: number;
  label: string;
  on: boolean;
};
export type Cable = keyof typeof colors;
export type Connection = { a: string; b: string; type: Cable; color: string };
export type NetworkTopology = { items: RackPlacement[]; links: Connection[] };
export type Rack = NetworkTopology & {
  name: string;
  desc: string;
  notes: string;
  date: string;
  kind: string;
  size: number;
  depth: number;
  kg: number;
  w: number;
  ground: boolean;
};
export type ValidationRule = {
  title: string;
  max: number;
  ok: boolean;
  why: string;
};
export type Scenario = {
  name: string;
  size: number;
  parts: number[];
  goal: string;
};
export type SavedProject = Rack & { score: number };
export type SourceReference = { title: string; url: string };
export type Lesson = {
  title: string;
  page: number;
  text: string;
  example: string;
  extra: string;
};
export type Question = {
  kind?: string;
  q: string;
  answer: string;
  why: string;
  topic: string;
  level: string;
  page: number;
  choices: string[];
  pic?: number;
};
export type Exam = {
  score: number;
  topics: string[];
  date: string;
  miss: string[];
};
export type Flashcard = { due: number; days: number };
export type UserProgress = {
  done: string[];
  events: string[];
  exams: Exam[];
  cards: Record<string, Flashcard>;
};
export const colors = {
  RJ45: "#388aff",
  PoE: "#ffad33",
  Uplink: "#15d4c2",
  LC: "#b984ff",
  SC: "#f879ab",
  DAC: "#9aabbe",
  Alimentación: "#ff645e",
  Tierra: "#98cd54",
  Consola: "#26bff2",
};
export const catalog: Equipment[] =
  `Patch panel Cat6|Cableado|1|110|1|0|24|Termina los cables horizontales en puertos identificables sin conmutar tráfico.|Cerca del switch para reducir la longitud de los latiguillos.|14
Switch PoE 24P|Red|1|350|4|45|24|Conmuta tramas según la MAC y entrega energía a dispositivos compatibles. Presupuesto de ejemplo de 195 W.|Cerca del patch panel, con espacio para guiar cables sin tapar la ventilación.|31
Organizador horizontal|Accesorios|1|85|1|0|0|Guía los latiguillos y reduce la tensión en los conectores.|Entre panel y switch para facilitar cambios de puerto.|13
Router empresarial|Red|1|285|3|32|8|Consulta la tabla de rutas y reenvía paquetes entre redes.|Junto al enlace WAN para identificar la demarcación.|32
Firewall|Seguridad|1|240|3|25|8|Permite o bloquea sesiones según política y estado.|En el límite entre zonas de confianza para controlar el tráfico.|33
Servidor 2U|Cómputo|2|680|19|350|4|Ejecuta aplicaciones y servicios para clientes de red.|Zona baja sobre rieles compatibles para reducir el momento de vuelco.|34
UPS 1500 VA|Energía|3|540|32|20|0|Mantiene la alimentación durante cortes mediante batería e inversor. Salida de ejemplo de 900 W.|En la base por su masa y para mejorar la estabilidad.|0
PDU horizontal|Energía|1|115|2|0|0|Distribuye la alimentación a ocho tomas. No aporta autonomía.|Cerca de las fuentes, evitando cruces con datos.|0
Switch 48P|Red|1|380|5|60|48|Aprende MAC por VLAN y reenvía tramas a los puertos asociados.|Junto a los paneles para simplificar el parcheo.|31
ODF de fibra|Cableado|1|320|3|0|12|Protege empalmes y presenta terminaciones LC.|Respeta los radios de curvatura del fabricante.|17
NAS|Cómputo|2|500|14|110|2|Publica archivos sobre la red mediante protocolos como SMB.|Deja acceso frontal para reemplazar discos.|0
NVR|Seguridad|2|420|8|65|2|Graba flujos de cámaras IP en discos locales.|Reserva ventilación para los discos.|0
Bandeja fija|Accesorios|1|400|3|0|0|Soporta equipos sin orejas de montaje.|Comprueba la carga y reserva altura para el equipo.|0
Panel ciego|Accesorios|1|15|1|0|0|Cierra huecos para limitar recirculación de aire.|Úsalo según el patrón de refrigeración.|0
Switch core L3|Red|2|450|9|120|16|Agrega enlaces y enruta entre VLAN mediante interfaces lógicas.|Cerca del backbone y con acceso a ambas fuentes.|31
Banco de baterías|Energía|4|600|55|0|0|Amplía la reserva de energía de una UPS compatible.|En la base sobre soportes dimensionados.|0
ONT|Red|1|180|1|12|2|Convierte el acceso óptico del proveedor en Ethernet.|Respeta la curvatura de la acometida SC.|0
Switch 8P|Red|1|170|1|10|8|Conecta ocho equipos en una LAN.|Cerca de las tomas de usuario.|31
Switch 16P|Red|1|225|2|22|16|Conmuta tramas en un segmento de acceso.|Reserva puertos para crecimiento.|31
Patch panel Cat6A|Cableado|1|145|2|0|24|Termina enlaces de cobre preparados para 10GBASE-T si todo el canal cumple.|Reserva fondo para el cable de mayor diámetro.|14
Barra de tierra|Accesorios|1|55|1|0|0|Punto de unión equipotencial de chasis.|Coordina su instalación con personal cualificado.|23
ATS|Energía|1|270|3|8|0|Transfiere una carga entre dos fuentes compatibles.|Identifica ambas rutas de alimentación.|0`
    .split("\n")
    .map((row) => {
      let [name, group, u, d, k, w, n, info, tip, p] = row.split("|");
      return {
        name,
        group,
        u: +u,
        depth: +d,
        kg: +k,
        w: +w,
        n: +n,
        info,
        tip,
        pic: +p,
      };
    });
export const formats: Record<string, number[]> = {
  "De piso": [900, 650, 2200],
  "De pared": [450, 60, 600],
  "Rack abierto": [750, 400, 1800],
  Servidores: [1100, 1000, 3500],
};
export const sizes = [4, 6, 9, 12, 15, 18, 22, 24, 27, 32, 36, 42, 45, 48, 52];
export const designs: Scenario[] = [
  ["Oficina pequeña", 6, [0, 17, 3, 7], "Acceso para ocho puestos"],
  ["Oficina", 9, [0, 2, 18, 3, 4, 7], "Separar Internet y LAN"],
  ["CCTV", 12, [0, 2, 1, 11, 7, 6], "Alimentar cámaras y grabar vídeo"],
  [
    "Oficina central",
    18,
    [0, 2, 1, 3, 4, 5, 7, 6],
    "Concentrar datos, seguridad y aplicaciones",
  ],
  ["IDF", 24, [9, 0, 2, 1, 0, 2, 8, 7, 6], "Distribuir acceso en planta"],
  ["MDF", 42, [9, 2, 14, 3, 4, 8, 5, 10, 7, 6], "Agregar enlaces del edificio"],
  [
    "Centro de datos",
    48,
    [9, 14, 2, 8, 5, 5, 5, 10, 7, 6, 15],
    "Alojar cómputo y almacenamiento",
  ],
  ["Telefonía IP", 15, [0, 2, 1, 3, 7, 6], "Alimentar terminales PoE"],
  [
    "Varias plantas",
    27,
    [9, 14, 2, 1, 1, 3, 7, 6],
    "Agregar dos plantas por fibra",
  ],
  [
    "Energía redundante",
    24,
    [0, 2, 8, 5, 7, 21, 6, 6],
    "Dos UPS alimentan un ATS",
  ],
  [
    "Proveedor de Internet",
    36,
    [9, 9, 2, 14, 3, 3, 4, 7, 6],
    "Concentrar tráfico óptico",
  ],
  [
    "Reparación",
    12,
    [6, 0, 1, 4, 7],
    "Corregir estabilidad, tierra y organización",
  ],
].map(([name, size, parts, goal]) => ({
  name: String(name),
  size: Number(size),
  parts: parts as number[],
  goal: String(goal),
}));
