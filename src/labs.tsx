import { useState, useEffect } from "react";
import {
  PointerSensor,
  useSensor,
  useSensors,
  DndContext,
  useDraggable,
  useDroppable,
  closestCenter,
} from "@dnd-kit/core";
import { seq, subnet, totals } from "./engine";
import { useLab } from "./store";
import { Face } from "./hardware";
import {
  Shuffle,
  Play,
  Pause,
  RotateCcw,
  ArrowRight,
  Monitor,
  Camera,
  Phone,
  Wifi,
  Server,
} from "lucide-react";
const wires = [
  "Blanco/naranja",
  "Naranja",
  "Blanco/verde",
  "Azul",
  "Blanco/azul",
  "Verde",
  "Blanco/marrón",
  "Marrón",
];
const hues = [
  "#ec8425",
  "#ec8425",
  "#17a660",
  "#347ef3",
  "#347ef3",
  "#17a660",
  "#975436",
  "#975436",
];
function Pin({
  i,
  n,
  click,
  sel,
}: {
  i: number;
  n: number;
  click: () => void;
  sel: boolean;
}) {
  let drag = useDraggable({ id: i + 1 }),
    drop = useDroppable({ id: i + 1 }),
    d = drag.transform;
  return (
    <div ref={drop.setNodeRef} className="pin">
      <button
        ref={drag.setNodeRef}
        {...drag.attributes}
        {...drag.listeners}
        onClick={click}
        className={sel || drop.isOver ? "lit" : ""}
        style={{
          transform: d ? "translate(" + d.x + "px," + d.y + "px)" : "",
          zIndex: d ? 2 : 1,
        }}
      >
        <b>{i + 1}</b>
        <i
          style={{
            background:
              n % 2
                ? hues[n]
                : "repeating-linear-gradient(35deg,#eee 0 9px," +
                  hues[n] +
                  " 9px 17px)",
          }}
        />
        {wires[n]}
      </button>
    </div>
  );
}
const faults = [
  "Correcto",
  "Circuito abierto",
  "Cortocircuito",
  "Par invertido",
  "Pares cruzados",
  "Split pair",
];
const results = [
  "1 2 3 4 5 6 7 8 · Continuidad completa",
  "1 2 – 4 5 6 7 8 · Revisa contacto 3",
  "1+2 1+2 3 4 5 6 7 8 · Aislamiento entre 1 y 2",
  "2 1 3 4 5 6 7 8 · Invierte 1 y 2",
  "3 6 1 4 5 2 7 8 · Cruce clásico A/B",
  "1 2 3 4 5 6 7 8 · La continuidad pasa. La prueba de pares detecta hilos 2 y 6 de pares distintos en ambos extremos.",
];
export function Wiring() {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );
  let [std, S] = useState("T568B"),
    [pins, P] = useState([4, 2, 6, 0, 7, 3, 1, 5]),
    [sel, A] = useState(-1),
    [out, O] = useState(""),
    [fault, F] = useState(0),
    [tested, T] = useState(false),
    [end, H] = useState("T568B");
  let target = std === "T568B" ? seq(8) : [2, 5, 0, 3, 4, 1, 6, 7],
    order = pins.map((n) => target.indexOf(n) + 1);
  function swap(i: number, j: number) {
    let a = pins.slice();
    [a[i], a[j]] = [a[j], a[i]];
    P(a);
    A(-1);
    O("");
  }
  return (
    <>
      <section className="pane">
        <h2>Terminación RJ45</h2>
        <p>
          Mira los contactos con la pestaña detrás y el cable abajo. El pin 1
          queda a la izquierda. Arrastra los hilos o pulsa dos para
          intercambiarlos.
        </p>
        <div className="grid2">
          <label>
            Extremo que debes construir
            <select
              value={std}
              onChange={(e) => {
                S(e.target.value);
                O("");
              }}
            >
              <option>T568B</option>
              <option>T568A</option>
            </select>
          </label>
          <label>
            Extremo remoto
            <select value={end} onChange={(e) => H(e.target.value)}>
              <option>T568B</option>
              <option>T568A</option>
            </select>
          </label>
        </div>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={({ active, over }) => {
            if (over) swap(+active.id - 1, +over.id - 1);
          }}
        >
          <div className="plug">
            {pins.map((n, i) => (
              <Pin
                key={n}
                i={i}
                n={n}
                sel={sel === i}
                click={() => (sel === -1 ? A(i) : swap(sel, i))}
              />
            ))}
          </div>
        </DndContext>
        <div className="wrap">
          <button
            className="primary"
            onClick={() => {
              if (order.every((v, i) => i + 1 === v)) {
                O("Terminación correcta · " + std);
                useLab.getState().mark("lab:cable", "Terminación " + std);
              } else
                O(
                  "Revisa los pines " +
                    order
                      .flatMap((v, i) => (i + 1 !== v ? [i + 1] : []))
                      .join(", "),
                );
            }}
          >
            Probar terminación
          </button>
          <button
            className="btn"
            onClick={() => {
              P([...pins].sort(() => Math.random() - 0.5));
              O("");
              A(-1);
            }}
          >
            <Shuffle />
            Mezclar
          </button>
          <b role="status">{out}</b>
        </div>
        <p>
          Si completas el patrón obtendrás un cable{" "}
          {std === end ? "directo" : "cruzado clásico de dos pares"}. Auto MDI-X
          puede compensar el cruce.
        </p>
        <details>
          <summary>Ver guía de colores</summary>
          {target.map((n) => wires[n]).join(" · ")}
        </details>
      </section>
      <section className="pane">
        <h2>Probador de cables</h2>
        <label>
          Inyectar condición en una muestra
          <select
            value={fault}
            onChange={(e) => {
              F(+e.target.value);
              T(false);
            }}
          >
            {faults.map((s, i) => (
              <option key={s} value={i}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <button className="btn" onClick={() => T(true)}>
          Medir muestra
        </button>
        {tested && (
          <pre>
            TX 1 2 3 4 5 6 7 8<br />
            RX {results[fault]}
          </pre>
        )}
        <p>
          Un mapa de continuidad básico no certifica el canal. Un certificador
          contrasta parámetros como pérdida de inserción y diafonía con límites
          de categoría.
        </p>
      </section>
      <div className="grid2">
        <section className="pane">
          <h2>Jack y panel IDC</h2>
          <img src="/g10.jpg" alt="Terminación de pares" />
          <div style={{ height: 36 }}>
            <Face k={0} />
          </div>
          <p>
            En la parte trasera del panel y en el keystone sigue la leyenda A o
            B impresa. Conserva el trenzado y orienta el corte de la impactadora
            al sobrante. En el plug usa una crimpadora compatible.
          </p>
        </section>
        <section className="pane">
          <h2>Canal de cobre</h2>
          <img src="/c14.jpg" alt="Panel y latiguillos" />
          <p>
            Cat5e y Cat6 soportan 1 Gb/s en canales conformes de 100 m. Para 10
            Gb/s a esa distancia selecciona Cat6A. En Cat6 el alcance a 10G
            depende de interferencias y longitud. Diseño convencional de 90 m
            permanentes más 10 m combinados de latiguillos en condiciones de
            referencia.
          </p>
          <a href="#material">Fuentes y créditos</a>
        </section>
      </div>
    </>
  );
}
export const sims = [
  [
    "Aprendizaje MAC",
    "Tabla vacía",
    "Trama A entra por P1 · aprende A→P1",
    "Destino B desconocido · inunda VLAN excepto P1",
    "B responde por P2 · aprende B→P2",
    "Entrega a A por P1",
  ],
  [
    "ARP",
    "PC sin entrada para .1",
    "Solicitud broadcast ¿quién tiene .1?",
    "Gateway responde con MAC B",
    "Caché .1 → B",
  ],
  [
    "Enrutamiento",
    "10.0.1.5/24 busca 10.0.2.6",
    "Prefijo remoto · trama al gateway",
    "Router reduce TTL y consulta ruta",
    "Nueva trama en 10.0.2.0/24",
    "Entrega a .6",
  ],
  [
    "VLAN",
    "A y B en VLAN 10 · C en 20",
    "A difunde por acceso",
    "Trunk añade etiqueta 10",
    "B recibe · C queda aislado",
  ],
  [
    "DHCP · DORA",
    "Cliente 0.0.0.0",
    "Discover · solicita servidor",
    "Offer · propuesta .24",
    "Request · elige oferta",
    "ACK · concesión .24 activa",
  ],
  [
    "DNS",
    "Caché vacía · ejemplo.test",
    "Resolvedor consulta raíz simulada",
    "Delegación al TLD de laboratorio",
    "Autoritativo devuelve 192.0.2.4",
    "Caché según TTL",
  ],
  [
    "TCP",
    "Cliente cerrado · servidor escucha",
    "SYN seq 40",
    "SYN-ACK seq 70 ack 41",
    "ACK 71 · establecido",
  ],
  [
    "TCP y UDP",
    "Envío de unidades 1, 2, 3",
    "Se pierde 2",
    "UDP puede entregar 1 y 3",
    "TCP retransmite 2",
    "TCP entrega bytes en orden",
  ],
  [
    "Dominios",
    "Dos hosts sobre hub comparten colisiones",
    "Switch full duplex elimina contienda en cada enlace",
    "Broadcast fluye en la VLAN",
    "Router contiene la difusión",
  ],
  [
    "Interferencia",
    "AP A transmite en canal 1",
    "AP B vecino transmite en canal 3",
    "Solapamiento · posibles reintentos",
    "Mover B a 6 si está libre y permitido",
  ],
  [
    "Canales Wi-Fi",
    "2,4 GHz · ancho 20 MHz",
    "Celda A canal 1",
    "Celda B canal 6",
    "Celda C canal 11 · comprobar ocupación",
  ],
  [
    "Encapsulación OSI",
    "Aplicación · datos",
    "Transporte · cabecera TCP",
    "Red · cabecera IP",
    "Enlace · trama",
    "Física · bits",
    "Receptor retira trama y cabeceras",
    "Aplicación recibe datos",
  ],
];
export function Simulation() {
  let [i, I] = useState(0),
    [j, J] = useState(1),
    [run, R] = useState(false),
    s = sims[i];
  useEffect(() => {
    if (run) {
      if (j === s.length - 1) {
        R(false);
        return;
      }
      let t = setTimeout(() => J(j + 1), 1800);
      return () => clearTimeout(t);
    }
  }, [i, j, run]);
  return (
    <section className="pane">
      <h2>Simulaciones paso a paso</h2>
      <select
        aria-label="Simulación"
        value={i}
        onChange={(e) => {
          I(+e.target.value);
          J(1);
          R(false);
        }}
      >
        {sims.map((x, k) => (
          <option key={k} value={k}>
            {x[0]}
          </option>
        ))}
      </select>
      <div className="wrap">
        {s.slice(1).map((v, k) => (
          <div className={"step " + (k + 1 === j ? "lit" : "")} key={k}>
            {k + 1} · {k < j ? v : "Pendiente"}
          </div>
        ))}
      </div>
      <div className="wrap">
        <button
          className="btn"
          onClick={() => {
            J(1);
            R(false);
          }}
        >
          <RotateCcw />
          Reiniciar
        </button>
        <button
          className="btn"
          disabled={j === s.length - 1}
          onClick={() => R(!run)}
        >
          {run ? <Pause /> : <Play />}
          {run ? "Pausar" : "Reproducir"}
        </button>
        <button
          className="primary"
          disabled={j === s.length - 1}
          onClick={() => {
            R(false);
            J(j + 1);
          }}
        >
          Paso <ArrowRight />
        </button>
      </div>
    </section>
  );
}
export const cases = [
  [
    "PC sin Internet",
    "Gateway ausente",
    "Configurar puerta 10.0.0.1",
    "El enlace funciona pero falta ruta por defecto.",
  ],
  [
    "Puesto sin enlace",
    "Patch cord suelto",
    "Reconectar latiguillo",
    "El indicador de enlace está apagado y falta conexión frontal.",
  ],
  [
    "Cámara apagada",
    "PoE desactivado",
    "Habilitar PoE en acceso compatible",
    "Puerto 3 sin suministro pese a disponer de 60 W.",
  ],
  [
    "AP sin alimentación",
    "PoE agotado",
    "Repartir cargas PoE",
    "Solicita 30 W con 5 W libres.",
  ],
  [
    "Solo falla una oficina",
    "VLAN incorrecta",
    "Mover acceso a VLAN 10",
    "Gi1 está en VLAN 20. El gateway local sirve la 10.",
  ],
  [
    "IP automática local",
    "DHCP sin concesiones",
    "Liberar capacidad del pool DHCP",
    "El pool está al 100 %. No se recibe Offer.",
  ],
  [
    "No abre sitios por nombre",
    "DNS inaccesible",
    "Restaurar resolvedor local",
    "Las IP responden, la consulta expira.",
  ],
  [
    "Uplink óptico caído",
    "Polaridad",
    "Corregir correspondencia TX y RX",
    "Módulos iguales, pero TX termina en TX.",
  ],
  [
    "Conflicto de dirección",
    "IP duplicada",
    "Asignar IP libre",
    "Dos MAC anuncian 10.0.0.24.",
  ],
  [
    "Rack con alarma",
    "Admisión obstruida",
    "Despejar entrada de aire",
    "El sensor sube a 43 °C con rejilla cubierta.",
  ],
  [
    "UPS en alarma",
    "Sobrecarga",
    "Redistribuir cargas",
    "Se demandan 1050 W de una salida de 900 W.",
  ],
  [
    "Toma intermitente",
    "IDC defectuoso",
    "Reterminar y probar el panel",
    "Probador indica circuito abierto en pin 6.",
  ],
  [
    "Toda la VLAN va lenta",
    "Bucle",
    "Retirar enlace redundante no controlado y revisar STP",
    "La misma MAC alterna entre puertos y aumentan broadcasts.",
  ],
];
export function Diagnosis({ arg }: { arg: string }) {
  const [n, N] = useState(cases[+arg] ? +arg : 0),
    [fixed, F] = useState(false),
    [view, V] = useState(false),
    [cmd, C] = useState("ipconfig"),
    [log, L] = useState(""),
    [fix, A] = useState(-1);
  let i = fixed ? -1 : n,
    down = [1, 7, 11].includes(i),
    bad = down || [4, 5, 8, 12].includes(i),
    addr = i === 5 ? "169.254.5.6" : down ? "Medio desconectado" : "10.0.0.24",
    gw = i === 0 || i === 5 || down ? "—" : "10.0.0.1",
    dns = i !== 6 && !bad;
  function run(c: string) {
    let [op, arg] = c.toLowerCase().trim().split(/\s+/),
      remote = !arg?.startsWith("10.0.0."),
      name = arg && /[a-z]/.test(arg),
      ok = !bad && (!remote || i !== 0) && (!name || dns);
    return op === "ipconfig"
      ? addr +
          " · Gateway " +
          gw +
          (arg === "/all"
            ? " · DNS 10.0.0.2 · DHCP " +
              (i === 5 ? "sin oferta" : "configurado")
            : "")
      : op === "ping" || op === "tracert"
        ? !arg
          ? "Indica un destino"
          : !ok
            ? "Sin respuesta"
            : (op === "tracert" && remote ? "1 10.0.0.1 → " : "") +
              arg +
              " responde · 2 ms"
        : op === "arp"
          ? bad
            ? "Sin vecinos estables"
            : "10.0.0.1 · 02:00:00:00:00:01"
          : op === "nslookup"
            ? dns
              ? (arg || "aula.test") + " → 192.0.2.8"
              : "Consulta agotada"
            : op === "netstat"
              ? bad || i === 0
                ? "Sin sesiones"
                : "TCP 192.0.2.8:443 ESTABLISHED"
              : c.includes("mac address-table")
                ? i === 12
                  ? "AA oscila Gi1/Gi2"
                  : down
                    ? "Tabla vacía"
                    : "AA Gi1 VLAN " + (i === 4 ? 20 : 10)
                : c.includes("vlan brief")
                  ? "Gi1 access " + (i === 4 ? 20 : 10)
                  : c.includes("interfaces status")
                    ? "Gi1 " +
                      (down ? "down" : "up") +
                      " · " +
                      (i === 2
                        ? "Gi3 PoE off"
                        : i === 3
                          ? "PoE restante 5 W"
                          : "PoE disponible")
                    : "Comando no admitido";
  }
  return (
    <section className="pane">
      <select
        value={n}
        aria-label="Caso"
        onChange={(e) => {
          N(+e.target.value);
          F(false);
          V(false);
          A(-1);
          L("");
        }}
      >
        {cases.map(([t], j) => (
          <option key={t} value={j}>
            {t}
          </option>
        ))}
      </select>
      <p>
        Terminal educativa aislada · LAN 10.0.0.0/24 · VLAN 10 · aula.test ·
        resultados simplificados
      </p>
      <button className="btn" onClick={() => V(!view)}>
        Inspeccionar dispositivos
      </button>
      {view && (
        <p>
          {fixed ? "Indicadores normales. Servicio recuperado." : cases[n][3]}
        </p>
      )}
      <pre>{log || "Escribe un comando o elige una prueba."}</pre>
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          L((log + "\n> " + cmd + "\n" + run(cmd)).slice(-1400));
        }}
      >
        <input
          aria-label="Comando"
          value={cmd}
          onChange={(e) => C(e.target.value)}
        />
        <button className="primary">Ejecutar</button>
      </form>
      <div className="wrap">
        {[
          "ipconfig",
          "ipconfig /all",
          "ping 10.0.0.1",
          "ping 192.0.2.8",
          "tracert aula.test",
          "arp -a",
          "nslookup aula.test",
          "netstat",
          "show mac address-table",
          "show vlan brief",
          "show interfaces status",
        ].map((c) => (
          <button key={c} onClick={() => C(c)}>
            {c}
          </button>
        ))}
      </div>
      <label>
        Corrección
        <select value={fix} onChange={(e) => A(+e.target.value)}>
          <option value={-1}>Elige una acción</option>
          {cases
            .map((c, j) => [c[2], j] as const)
            .sort()
            .map(([t, j]) => (
              <option key={j} value={j}>
                {t}
              </option>
            ))}
        </select>
      </label>
      <button
        className="primary"
        disabled={fixed || fix < 0}
        onClick={() => {
          if (fix === n) {
            F(true);
            L("Corrección aplicada. Repite las pruebas.");
            useLab.getState().mark("diag:" + n, "Resuelto · " + cases[n][0]);
          } else
            L(
              "La falla persiste. Contrasta los indicadores y la conectividad.",
            );
        }}
      >
        Aplicar corrección
      </button>
      {fixed && <p className="green">Caso resuelto · {cases[n][1]}</p>}
    </section>
  );
}
export function Building() {
  let [floors, F] = useState<boolean[]>(() =>
      JSON.parse(localStorage.getItem("floors") || "[true,true,false]"),
    ),
    [from, A] = useState(0),
    [to, B] = useState(1);
  function save(a: boolean[]) {
    F(a);
    localStorage.setItem("floors", JSON.stringify(a));
  }
  return (
    <section className="pane">
      <h2>Distribución del edificio</h2>
      <p>
        La acometida entra por la Entrance Facility y llega al punto de
        demarcación con el operador. En este ejemplo la sala de equipos
        (Equipment Room) aloja el MDF principal.
      </p>
      <div className="wrap">
        <button
          className="btn"
          disabled={floors.length >= 20}
          onClick={() => save([...floors, false])}
        >
          Añadir piso
        </button>
        <button
          className="btn"
          disabled={floors.length < 3}
          onClick={() => {
            save(floors.slice(0, -1));
            A(0);
            B(1);
          }}
        >
          Quitar último
        </button>
      </div>
      {floors
        .map((on, i) => (
          <div className={"floor " + (on ? "connected" : "")} key={i}>
            <div className="wrap">
              <Server />
              IDF {i + 1} · Switch de acceso <ArrowRight />
              <Monitor />
              <Camera />
              <Phone />
              <Wifi />
              <button
                className="btn push"
                onClick={() => save(floors.map((v, j) => (j === i ? !v : v)))}
              >
                {on ? "Desconectar" : "Conectar"} fibra
              </button>
            </div>
          </div>
        ))
        .reverse()}
      <h3>MDF · Switch de distribución</h3>
      <p>
        El backbone vertical une cada IDF (Intermediate Distribution Frame) al
        MDF (Main Distribution Frame). En el cuarto de telecomunicaciones
        comienza el cableado horizontal hacia las áreas de trabajo.
      </p>
      <div className="grid2">
        {[from, to].map((v, j) => (
          <label key={j}>
            {j ? "Destino" : "Origen"}
            <select value={v} onChange={(e) => (j ? B : A)(+e.target.value)}>
              {floors.map((_, i) => (
                <option value={i} key={i}>
                  Piso {i + 1}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <div className="note">
        {from === to
          ? "Entrega local por el switch de acceso"
          : floors[from] && floors[to]
            ? "PC → IDF " +
              (from + 1) +
              " → backbone óptico → MDF → IDF " +
              (to + 1) +
              " → AP"
            : "Ruta interrumpida. Conecta los dos IDF al MDF."}
      </div>
    </section>
  );
}
export function Calc() {
  const r = useLab((s) => s.rack),
    t = totals(r),
    [ip, I] = useState("192.168.1.70"),
    [vals, V] = useState([
      26,
      195,
      6,
      20,
      30,
      Math.max(1, t.w),
      0.9,
      1500,
      900,
      1800,
      300,
      0.85,
      20,
      8,
      10,
      4,
      2,
      2,
      20,
      24,
      30,
    ]);
  let [
    p,
    b,
    n,
    w,
    cap,
    load,
    pf,
    va,
    ups,
    pdu,
    wh,
    eff,
    ,
    ,
    ,
    ,
    ,
    ,
    reserve,
    ports,
    pd,
  ] = vals;
  function input(a: number, b: number) {
    return (
      <div className="grid2">
        {vals.map((v, i) =>
          i >= a && i <= b ? (
            <label key={i}>
              {
                [
                  "Prefijo CIDR",
                  "Presupuesto W",
                  "Dispositivos",
                  "Demanda por puerto W (incluye pérdidas)",
                  "PSE máximo W",
                  "Carga total W",
                  "Factor de potencia",
                  "UPS VA",
                  "UPS W",
                  "PDU W",
                  "Batería Wh",
                  "Eficiencia",
                  "Computadoras",
                  "Cámaras",
                  "Teléfonos",
                  "AP",
                  "Servidores",
                  "Uplinks",
                  "Reserva %",
                  "Puertos por switch",
                  "PD requiere tipo hasta W (PSE)",
                ][i]
              }
              {[4, 20].includes(i) ? (
                <select
                  value={v}
                  onChange={(e) =>
                    V(vals.map((x, j) => (j === i ? +e.target.value : x)))
                  }
                >
                  {[15.4, 30, 60, 90].map((z, i) => (
                    <option key={z} value={z}>
                      {["af", "at", "bt 3", "bt 4"][i]} · {z} W
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="number"
                  value={v}
                  min="0"
                  onChange={(e) =>
                    V(
                      vals.map((x, j) =>
                        j === i
                          ? Math.min(
                              [6, 11].includes(i) ? 1 : i === 0 ? 32 : 1e7,
                              Math.max(
                                i === 19
                                  ? 1
                                  : [5, 6, 11].includes(i)
                                    ? 0.01
                                    : 0,
                                [3, 5, 6, 11].includes(i)
                                  ? +e.target.value
                                  : Math.floor(+e.target.value),
                              ),
                            )
                          : x,
                      ),
                    )
                  }
                />
              )}
            </label>
          ) : null,
        )}
      </div>
    );
  }
  let count = vals.slice(12, 18).reduce((a, b) => a + b, 0),
    total = Math.ceil(count * (1 + reserve / 100)),
    s = Math.ceil(total / Math.max(1, ports)),
    margin = Math.min(va * pf, ups, pdu) - load,
    sub = subnet(ip, p);
  return (
    <div className="grid2">
      <section className="pane">
        <h2>Subnetting IPv4</h2>
        <label>
          Dirección
          <input value={ip} onChange={(e) => I(e.target.value)} />
        </label>
        {input(0, 0)}
        {sub ? (
          Object.entries(sub).map(([k, v]) => (
            <p key={k} style={{ overflowWrap: "anywhere" }}>
              {k} · {v}
            </p>
          ))
        ) : (
          <p>Introduce cuatro octetos válidos.</p>
        )}
        <p>
          /31 en punto a punto usa ambos extremos. /32 identifica una dirección
          individual.
        </p>
      </section>
      <section className="pane">
        <h2>Gabinete actual</h2>
        <p>
          {t.u} de {r.size} U · {t.pct}% · {t.free} U de expansión ·{" "}
          {(r.size * 44.45).toFixed(1)} mm útiles
        </p>
        <h2>Presupuesto PoE</h2>
        {input(1, 4)}
        {input(20, 20)}
        <p>
          {(b - n * w).toFixed(1)} W libres ·{" "}
          {w > cap || pd > cap || w > pd
            ? "Perfil incompatible"
            : b < n * w
              ? "Presupuesto insuficiente"
              : "Dentro del presupuesto estimado"}
        </p>
      </section>
      <section className="pane">
        <h2>Energía y autonomía</h2>
        {input(5, 11)}
        <p>
          {(load / pf).toFixed(1)} VA · Margen {margin.toFixed(1)} W ·{" "}
          {margin < 0
            ? "Sobrecarga"
            : Math.floor((60 * wh * eff) / load) + " min teóricos"}
        </p>
        <p>
          La autonomía real varía con carga, baterías, eficiencia y curvas del
          fabricante.
        </p>
      </section>
      <section className="pane">
        <h2>Plan de puertos</h2>
        {input(12, 19)}
        <p>
          {total} con reserva · {s} switches · {s * ports - count} libres ·{" "}
          {Math.ceil(((count - vals[17]) * (1 + reserve / 100)) / 24)} paneles
          de 24 si se parchean todos salvo uplinks.
        </p>
      </section>
    </div>
  );
}
