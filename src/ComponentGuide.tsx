import { useState } from "react";
import { terms, lessons } from "./content";
import { catalog as E } from "./model";
import { Face } from "./hardware";
import { questions, page } from "./Quiz";
const families = [
  20, 47, 12, 53, 54, 61, 66, 67, 48, 26, 62, 63, 9, 11, 50, 70, 55, 48, 48, 23,
  17, 71,
];
const photos: Record<number, number> = {
  0: 13,
  2: 37,
  3: 38,
  4: 38,
  11: 35,
  12: 14,
  13: 13,
  17: 23,
  20: 14,
  25: 17,
  26: 17,
  30: 15,
  31: 14,
  35: 19,
  45: 31,
  48: 31,
  51: 31,
  53: 32,
  54: 33,
  61: 34,
  72: 23,
  74: 41,
  75: 45,
  76: 46,
  77: 43,
  78: 42,
};
const notes =
  `Toma → cable horizontal → IDC → RJ45 frontal → switch|El bloque IDC fija cada conductor por desplazamiento de aislamiento. Si una toma falla, compara su identificador con el plano y prueba el enlace fijo. El panel no aprende MAC.
Cámara IP ← cobre PoE+ ← switch → uplink|El PSE detecta y clasifica el PD antes de entregar energía. Revisa potencia concedida y disponible por puerto si una cámara enciende sola pero falla al añadir más.
Panel → guía → switch|Las anillas retienen holgura y descargan tensión. Al abrir la tapa no deberían moverse los plugs. Deja curvas amplias y evita apretar el mazo.
LAN → gateway → enlace WAN|La coincidencia de prefijo más larga decide la ruta. Si responde el gateway pero no la sucursal, comprueba ruta de ida y retorno.
Zona de usuarios → política → servidores|Un firewall con estado relaciona paquetes de retorno con sesiones autorizadas. Revisa contadores y registros antes de modificar una política.
Cliente → switch → NIC → servicio|CPU, memoria y almacenamiento ejecutan la aplicación. Si la interfaz está activa y el servicio no responde, separa una falla de red de una de proceso.
Circuito → UPS → PDU|Rectificador, batería e inversor sostienen la carga según la arquitectura. Contrasta W y VA con la ficha y consulta la curva de autonomía, especialmente tras añadir servidores.
Salida protegida → PDU → fuentes|Las tomas comparten límites de entrada. Una toma libre no implica potencia disponible. Documenta qué fuente depende de cada ruta.
Dos paneles de 24 → switch de 48 → distribución|Cada puerto aprende direcciones de origen en su VLAN. Si varios usuarios fallan a la vez, contrasta el estado del uplink y el dominio afectado.
Troncal → empalme → pigtail → adaptador → latiguillo|La bandeja protege las fusiones. Los adaptadores alinean conectores y no regeneran señal. Comprueba polaridad y presupuesto óptico antes de cambiar módulos.
Cliente SMB → LAN → NAS|El NAS publica recursos de archivo sobre volúmenes. Si falla el acceso, comprueba enlace, permisos y espacio. La redundancia de discos no sustituye las copias.
Cámaras → switch PoE → NVR|El grabador recibe vídeo IP y escribe en discos. Si hay imagen en vivo pero no historial, revisa retención, horas y capacidad.
Rieles → bandeja → equipo sin orejas|La carga se transmite a los anclajes. La altura declarada de una bandeja no incluye necesariamente el equipo apoyado.
Pasillo frío → admisión del servidor → pasillo caliente|Un panel cierra un hueco frontal y limita el retorno de aire caliente. Evalúa el patrón real del fabricante antes de cubrir posiciones.
IDF → uplink óptico → core → servicios|Una interfaz lógica por VLAN puede actuar de gateway. Si hay enlace pero dos VLAN no se comunican, revisa rutas y políticas.
Banco compatible → bus de batería de UPS|La energía adicional aumenta la reserva sin elevar necesariamente la potencia nominal del inversor. Consulta compatibilidad de modelo.
PON del proveedor → ONT → WAN del router|La ONT termina la red óptica pasiva y presenta Ethernet. Distingue una alarma de señal óptica de un fallo de configuración IP.
Panel de oficina → switch compacto → router|En el ejemplo de ocho puertos, si uno se usa para el uplink quedan siete para usuarios. Comprueba enlaces y actividad.
Tomas de aula → switch → distribución|Cuenta el enlace ascendente y la reserva de crecimiento antes de asignar los dieciséis puertos. Observa errores de interfaz además del LED.
Toma Cat6A → enlace permanente → panel Cat6A|El rendimiento lo limita el conjunto instalado. Si el mapa pasa pero falla la certificación, revisa terminación, geometría y diafonía.
Chasis → barra de unión → sistema del edificio|Los puntos de unión buscan minimizar diferencias de potencial. La inspección visual por sí sola no verifica continuidad. Requiere personal competente.
Fuentes A y B → ATS → carga|El ATS supervisa fuentes y transfiere la salida cuando corresponde. Dos entradas del mismo circuito conservan un punto común de falla.`
    .split("\n")
    .map((t) => t.split("|"));
export function Guide({ index }: { index: number }) {
  const [answer, A] = useState(""),
    e = E[index],
    i = e ? families[index] : index - E.length,
    t = terms[i],
    pic = photos[i],
    family = families.indexOf(i),
    q = questions[i * 2 + 1],
    lesson = lessons.findIndex((l) => l.page === page(i));
  let detail = notes[e ? index : family];
  return (
    <>
      <h3>{t[0]}</h3>
      <p>{t[1]}.</p>
      {!e && pic && (
        <>
          <img src={"/c" + pic + ".jpg"} alt={t[0]} />
          <em>Referencia visual del curso · pág. {pic}</em>
        </>
      )}
      {!e && family >= 0 && (
        <>
          <div style={{ maxWidth: 430, height: E[family].u * 40 }}>
            <Face k={family} />
          </div>
          <a href={"#catalogo/" + family}>Modelo ilustrado de referencia</a>
        </>
      )}
      {detail && (
        <>
          <div className="note">{detail[0]}</div>
          <p>{detail[1]}</p>
        </>
      )}
      <h3>Error frecuente</h3>
      <p>{t[2]}.</p>
      <details>
        <summary>Mini quiz · {q.q}</summary>
        {[2, 0, 3, 1].map((n) => (
          <button key={n} className="answer" onClick={() => A(q.choices[n])}>
            {q.choices[n]}
          </button>
        ))}
        {answer && (
          <p>
            {answer === q.answer
              ? "Correcto. " + q.why
              : "Esta falla se asocia con " +
                terms.find((x) => x[2] === answer)?.[0] +
                ". Inténtalo de nuevo."}
          </p>
        )}
      </details>
      <a href={"#curso/" + lesson}>Estudiar · {lessons[lesson].title}</a>
    </>
  );
}
