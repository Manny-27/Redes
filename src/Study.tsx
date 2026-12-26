import { useState } from "react";
import { DndContext } from "@dnd-kit/core";
import { useLab, go } from "./store";
import { designs, catalog as E, type Rack } from "./model";
import { template, totals, label, ports, evaluation } from "./engine";
import { Elevation, Score } from "./Studio";
import { Graph } from "./Connections";
import { Face } from "./hardware";
import { terms, lessons, sources } from "./content";
import { Quiz, Cards, questions, page, topic } from "./Quiz";
import { Calc, Diagnosis, Wiring, Building, Simulation, cases } from "./labs";
import {
  ArrowRight,
  BookOpen,
  Printer,
  Check,
  Server,
  ClipboardCheck,
} from "lucide-react";
import { Guide } from "./ComponentGuide";
import { nav } from "./main";
function Inventory({ r }: { r: Rack }) {
  let t = totals(r);
  return (
    <>
      <p>
        {r.desc} · {r.kind} · {r.size}U · {t.u} U ocupadas · {t.free} U libres ·{" "}
        {t.kg} kg · {t.w} W estimados
      </p>
      <h2>Materiales y ocupación</h2>
      {r.items
        .slice()
        .sort((a, b) => b.y - a.y)
        .map((p) => (
          <div className="rule" key={p.id}>
            <h3>
              U{p.y}
              {E[p.k].u > 1 ? "–" + (p.y + E[p.k].u - 1) : ""} · {p.label} ·{" "}
              {E[p.k].name} · {E[p.k].w} W
            </h3>
            {E[p.k].tip}
          </div>
        ))}
      <p>
        Reserva disponible para crecimiento · {t.free} U. Comprueba ventilación
        y carga antes de ampliar.
      </p>
      <h2>Mapa de puertos y alimentación</h2>
      {r.links.map((l) => (
        <div key={l.a} className="rule">
          {l.type} · {label(r, l.a)} → {label(r, l.b)}
        </div>
      ))}
    </>
  );
}
function Report({ r }: { r: Rack }) {
  return (
    <>
      <button className="primary" onClick={() => window.print()}>
        <Printer />
        Imprimir / PDF
      </button>
      <h2>{r.name}</h2>
      <p>
        {r.notes} · {new Date(r.date).toLocaleDateString("es")}
      </p>
      <DndContext>
        <div className="grid2">
          {[false, true].map((rear) => (
            <section
              className="pane"
              style={{ overflow: "auto" }}
              key={String(rear)}
            >
              <h2>{rear ? "Trasera" : "Frontal"}</h2>
              <Elevation r={r} rear={rear} zoom={Math.min(0.84, 26 / r.size)} />
            </section>
          ))}
        </div>
      </DndContext>
      <section className="pane">
        <Inventory r={r} />
      </section>
      <section className="pane">
        <h2>Topología</h2>
        <Graph r={r} animate={false} />
      </section>
      <section className="pane">
        <Score r={r} />
      </section>
    </>
  );
}
const pics = [
  [
    13,
    "Ruta de cobre",
    "Las guías conducen los mazos hacia el rack. Comprueba que las sujeciones no deformen las cubiertas.",
    41,
    30,
  ],
  [
    14,
    "Parcheo organizado",
    "Los latiguillos cortos limitan cruces. Verifica que cada etiqueta siga visible al cerrar la guía.",
    52,
    43,
  ],
  [
    17,
    "Distribución de fibra",
    "Los adaptadores alineados facilitan el acceso. Protege los extremos y conserva los radios de giro.",
    29,
    50,
  ],
  [
    23,
    "Barra de unión",
    "Varias conexiones convergen en la barra. La foto no acredita continuidad eléctrica. Solicita mediciones.",
    50,
    60,
  ],
  [
    35,
    "Sala de servidores",
    "Los armarios concentran equipos. Comprueba los pasillos, el aire de admisión y el espacio de mantenimiento.",
    48,
    43,
  ],
  [
    37,
    "Distribución principal",
    "Se observan múltiples rutas de entrada. Documenta el destino de cada troncal.",
    46,
    32,
  ],
  [
    38,
    "Gabinete de pared",
    "La instalación compacta acerca los puertos al usuario. Revisa holgura frontal y capacidad de expansión.",
    53,
    56,
  ],
  [
    -14,
    "Cableado sin guía",
    "Los mazos sueltos dificultan seguir el recorrido. Identifica cada extremo antes de reorganizar.",
    49,
    60,
  ],
  [
    -16,
    "Acumulación de cables",
    "La reserva sin ordenar puede ocultar puertos. Usa longitudes adecuadas y separa grupos por destino.",
    26,
    56,
  ],
  [
    -10,
    "Terminación de cobre",
    "Inspecciona la distancia entre cubierta y contacto IDC. Conserva el trenzado para limitar diafonía.",
    47,
    52,
  ],
] as const;
const lessonPic = [0, 13, 14, 17, 23, 31, 38, 41];
function Catalog({ arg }: { arg: string }) {
  let [q, Q] = useState(""),
    [cat, C] = useState(""),
    [back, B] = useState(false),
    { mark } = useLab(),
    e = E[+arg],
    entry = terms[+arg - E.length];
  if (e || entry) {
    let i = +arg - E.length,
      pg = e?.pic || page(i);
    return (
      <section className="pane">
        <a href="#catalogo">← Catálogo</a>
        <h2>{e?.name || entry[0]}</h2>
        <p>{e?.info || entry[1]}</p>
        {e && (
          <>
            <div className="preview">
              <div style={{ maxWidth: 640, height: 54 * e.u, margin: "auto" }}>
                <Face k={+arg} rear={back} />
              </div>
            </div>
            <button onClick={() => B(!back)}>
              Ilustración · ver {back ? "frente" : "parte trasera"}
            </button>
            <p>
              Ejemplo de 19″ · {e.u}U · fondo {e.depth} mm · {e.kg} kg · {e.w} W
            </p>
            <h3>Ubicación</h3>
            <p>{e.tip}</p>
            <h3>Interfaces del modelo</h3>
            <p>
              {[
                ...new Set(
                  ports({ id: "demo", k: +arg, label: "", on: true, y: 1 }).map(
                    (p) => p.type,
                  ),
                ),
              ].join(" · ")}
            </p>
            {e.pic > 0 && (
              <>
                <img src={"/c" + e.pic + ".jpg"} alt={e.name} />
                <em>
                  Referencia de la familia · Canó Academy, pág. {e.pic}. Las
                  especificaciones corresponden al ejemplo simulado.
                </em>
              </>
            )}
          </>
        )}
        <Guide index={+arg} />
        <a href={"/curso.pdf#page=" + pg} target="_blank">
          Tema relacionado en el curso · pág. {pg}
        </a>
        <div className="wrap">
          <button
            className="primary"
            onClick={() =>
              mark("eq:" + arg, "Ficha · " + (e?.name || entry[0]))
            }
          >
            <Check />
            Marcar como estudiado
          </button>
          <a href="#gabinete">Ir al gabinete</a>
        </div>
      </section>
    );
  }
  let list = [
    ...E.map((e) => [e.name, e.group, e.info]),
    ...terms.map((t, i) => [t[0], topic(i), t[1]]),
  ]
    .map(([name, g, info], i) => ({ name, g, info, i }))
    .filter(
      (v) =>
        (v.name + v.info).toLowerCase().includes(q.toLowerCase()) &&
        (!cat || v.g === cat),
    );
  return (
    <>
      <div className="grid2">
        <input
          placeholder="Buscar componente o función"
          value={q}
          onChange={(e) => Q(e.target.value)}
        />
        <select aria-label="Filtro" onChange={(e) => C(e.target.value)}>
          <option value="">Todas las categorías</option>
          {[
            ...new Set([
              ...E.map((e) => e.group),
              ...terms.map((_, i) => topic(i)),
            ]),
          ].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </div>
      <p>{list.length} resultados · Equipos montables y fichas de consulta</p>
      <div className="cards">
        {list.map((v) => (
          <section className="pane" key={v.i}>
            {E[v.i] && (
              <div className="preview">
                <div style={{ height: E[v.i].u * 21 }}>
                  <Face k={v.i} />
                </div>
              </div>
            )}
            <a href={"#catalogo/" + v.i}>
              <h3>{v.name}</h3>
            </a>
            <p>{v.info}</p>
            <em>{v.g}</em>
          </section>
        ))}
      </div>
    </>
  );
}
export function Study({ id, arg }: { id: string; arg: string }) {
  let { rack: r, progress: s, projects, edit, mark, last } = useLab(),
    [q, Q] = useState(arg && terms[+arg] ? terms[+arg][0] : ""),
    l = lessons[+arg];
  let count = (k: string) => s.done.filter((x) => x.startsWith(k)).length,
    progress = Math.round(
      (100 *
        (count("lesson:") +
          count("diag:") +
          count("lab:") +
          Number(s.done.includes("quiz")) +
          Number(count("rack:") > 0))) /
        (lessons.length + cases.length + 4),
    );
  let filtered = terms
    .map((t, i) => ({ t, i }))
    .filter(({ t }) => t.join(" ").toLowerCase().includes(q.toLowerCase()));
  let photo = lessonPic[+arg];
  return (
    <article>
      <h1>{nav.find((v) => v[0] === id)?.[1] || "Informe del gabinete"}</h1>
      {["inicio", "progreso"].includes(id) && (
        <>
          <section className="pane">
            <h2>{progress}% de avance</h2>
            <div className="meter" style={{ width: "100%", margin: "16px 0" }}>
              <div style={{ width: progress + "%" }} />
            </div>
            <p>
              Ruta de estudio · {lessons.length} lecciones, {cases.length}{" "}
              diagnósticos, cableado, conexión, evaluación del rack y quiz.
            </p>
            <div className="wrap">
              <a className="primary" href={"#" + last}>
                Continuar sesión <ArrowRight />
              </a>
              <a className="btn" href="#gabinete">
                <Server />
                Abrir simulador
              </a>
            </div>
          </section>
          <div className="cards">
            {Object.entries({
              Lecciones: count("lesson:") + " / " + lessons.length,
              "Equipos y fichas": count("eq:"),
              "Gabinetes evaluados": count("rack:"),
              "Laboratorios y casos": count("diag:") + count("lab:"),
              "Último resultado": s.exams.length
                ? s.exams[0].score + "%"
                : "Sin intentos",
              Proyectos: projects.length,
            }).map(([k, v]) => (
              <section key={k} className="pane">
                <em>{k}</em>
                <h2>{v}</h2>
              </section>
            ))}
          </div>
          <section className="pane">
            <h2>Próximo paso</h2>
            <a
              href={
                "#curso/" +
                Math.max(
                  0,
                  lessons.findIndex((_, i) => !s.done.includes("lesson:" + i)),
                )
              }
            >
              <BookOpen />
              {lessons.find((_, i) => !s.done.includes("lesson:" + i))?.title ||
                "Repasar fundamentos"}
            </a>
            {s.exams[0]?.miss.length > 0 && (
              <a href="#quiz">
                Reforzar ·{" "}
                {[
                  ...new Set(
                    s.exams[0].miss.map(
                      (m) => questions.find((x) => x.q === m)?.topic,
                    ),
                  ),
                ].join(", ")}
              </a>
            )}
          </section>
          <div className="grid2">
            <section className="pane">
              <h2>Actividad</h2>
              {!s.events.length && (
                <p>
                  Completa una lección o evalúa el gabinete para registrar tu
                  primer avance.
                </p>
              )}
              {s.events.map((e, i) => (
                <p key={i}>{e}</p>
              ))}
            </section>
            <section className="pane">
              <h2>Exámenes y prácticas</h2>
              {!s.exams.length && <a href="#quiz">Iniciar una práctica</a>}
              {s.exams.map((x, i) => (
                <p key={i}>
                  {x.date} · {x.score}% · {x.topics.join(", ")}
                </p>
              ))}
            </section>
          </div>
        </>
      )}
      {id === "curso" &&
        (l ? (
          <section className="pane">
            <a href="#curso">← Programa</a>
            <h2>{l.title}</h2>
            <a target="_blank" href={"/curso.pdf#page=" + l.page}>
              Síntesis y estudio · Canó Academy · págs. {l.page}–
              {(lessons[+arg + 1]?.page || 194) - 1}
            </a>
            <p>{l.text}</p>
            {photo > 0 && <img src={"/c" + photo + ".jpg"} alt={l.title} />}
            <div className="wrap">
              {l.example.split(" → ").map((x, i) => (
                <div className="step" key={i}>
                  {i > 0 ? "→ " : ""}
                  {x}
                </div>
              ))}
            </div>
            <div className="note">
              <b>Aclaración complementaria</b>
              <br />
              {l.extra}
            </div>
            <details>
              <summary>
                Repaso · ¿cómo explicarías el recorrido del ejemplo?
              </summary>
              {l.example}. {l.text}
            </details>
            <div className="wrap">
              <button
                className="primary"
                onClick={() => {
                  mark("lesson:" + arg, "Lección · " + l.title);
                  go(
                    +arg + 1 < lessons.length ? "curso/" + (+arg + 1) : "quiz",
                  );
                }}
              >
                Completar y continuar <ArrowRight />
              </button>
              <a href="#ejercicios">Practicar</a>
            </div>
          </section>
        ) : (
          <>
            <p>
              Programa basado en las 193 páginas de Redes básicas, Canó Academy.
              Los ejemplos y aclaraciones son complementarios.
            </p>
            <div className="cards">
              {lessons.map((v, i) => (
                <section className="pane" key={v.title}>
                  <em>
                    Lección {i + 1} · pág. {v.page}
                  </em>
                  <a href={"#curso/" + i}>
                    {s.done.includes("lesson:" + i) && <Check />}
                    <h3>{v.title}</h3>
                  </a>
                  <p>{v.example}</p>
                </section>
              ))}
            </div>
          </>
        ))}
      {id === "catalogo" && <Catalog arg={arg} />}
      {id === "glosario" && (
        <>
          <input
            placeholder="Nombre, sigla o definición"
            value={q}
            onChange={(e) => Q(e.target.value)}
          />
          {!filtered.length && (
            <p>Sin resultados. Prueba una sigla más corta.</p>
          )}
          {filtered.map(({ t, i }) => (
            <section className="pane" key={i}>
              <h3>{t[0]}</h3>
              <p>{t[1]}.</p>
              <div className="wrap">
                <a href={"#catalogo/" + (i + E.length)}>Ficha</a>
                <a
                  href={
                    "#curso/" + lessons.findIndex((l) => l.page === page(i))
                  }
                >
                  Lección
                </a>
                <a href="#gabinete">Simulador</a>
              </div>
            </section>
          ))}
        </>
      )}
      {id === "material" && (
        <section className="pane">
          <h2>Canó Academy · Ing. Stevenson Canó</h2>
          <a target="_blank" href="/curso.pdf">
            Abrir presentación original · 193 páginas
          </a>
          <p>
            Material local del alumno para estudio personal. Fotografías y
            diagramas de la presentación y de «Buenas y malas prácticas -
            Cableados Reales». Los derechos corresponden a sus titulares. No se
            presupone permiso de redistribución.
          </p>
          <h2>Lecturas complementarias</h2>
          {sources.map((v) => (
            <a key={v.url} href={v.url} target="_blank" rel="noreferrer">
              {v.title}
            </a>
          ))}
          <p>
            RackLab usa ilustraciones SVG propias y escenarios con valores de
            ejemplo. Valida las especificaciones del fabricante antes de
            cualquier instalación.
          </p>
        </section>
      )}
      {id === "galeria" && (
        <div className="grid2">
          {pics.map(([p, title, info, x, y]) => (
            <section className="pane" key={p}>
              <h2>{title}</h2>
              <div
                style={{
                  position: "relative",
                  width: "fit-content",
                  margin: "auto",
                }}
              >
                <img
                  loading="lazy"
                  src={"/" + (p < 0 ? "g" : "c") + Math.abs(p) + ".jpg"}
                  alt={title}
                />
                <b
                  className="pinpoint"
                  title={title}
                  style={{ left: x + "%", top: y + "%" }}
                >
                  1
                </b>
              </div>
              <p>1 · {info}</p>
              <em>
                Canó Academy · {p < 0 ? "Cableados Reales" : "Redes básicas"} ·
                pág. {Math.abs(p)}
              </em>
            </section>
          ))}
        </div>
      )}
      {id === "disenos" && (
        <div className="cards">
          {designs.map((d, i) => {
            let a = template(i);
            return (
              <section key={i} className="pane">
                <em>{d.size}U · Ejemplo</em>
                <h2>{d.name}</h2>
                <p>{d.goal}</p>
                <div className="preview">
                  {a.items.map((p) => (
                    <div style={{ height: 17 * E[p.k].u }} key={p.id}>
                      <Face k={p.k} />
                    </div>
                  ))}
                </div>
                <details>
                  <summary>Informe y conexiones</summary>
                  <Inventory r={a} />
                </details>
                <button
                  className="primary"
                  onClick={() => {
                    edit(a);
                    sessionStorage.setItem("rackmode", "Libre");
                    go(i === 11 ? "gabinete/Reparación" : "gabinete");
                  }}
                >
                  Abrir en simulador
                </button>
              </section>
            );
          })}
        </div>
      )}
      {id === "proyectos" && (
        <>
          <p>
            El borrador se guarda automáticamente en este navegador. Al guardar
            un nombre existente se actualiza su copia.
          </p>
          <a href="#gabinete">Volver al borrador · {r.name}</a>
          {projects.length === 0 && (
            <p>
              No hay copias guardadas. Usa «Guardar proyecto» en el simulador.
            </p>
          )}
          {projects.map((v, i) => (
            <section className="pane" key={i}>
              <h2>
                {v.name} · {v.size}U
              </h2>
              <p>
                {v.desc} · {new Date(v.date).toLocaleDateString("es")} ·{" "}
                {evaluation(v).score}/100
              </p>
              <button
                className="btn"
                onClick={() => {
                  edit(v);
                  sessionStorage.setItem("rackmode", "Libre");
                  go("gabinete");
                }}
              >
                Cargar proyecto
              </button>
            </section>
          ))}
        </>
      )}
      {id === "informe" && <Report r={r} />}
      {id === "ejercicios" && (
        <>
          <Simulation />
          <section className="pane">
            <h2>Prácticas de montaje</h2>
            <p>
              Al elegir un modo se reemplaza el borrador actual. Guarda una
              copia si quieres conservarla.
            </p>
            {["Guiado", "Desafío", "Examen", "Reparación"].map((v) => (
              <button
                key={v}
                onClick={() => {
                  edit(
                    v === "Reparación"
                      ? template(11)
                      : {
                          ...template(),
                          items: [],
                          links: [],
                          ground: false,
                          desc: "",
                        },
                  );
                  go("gabinete/" + v);
                }}
              >
                <ClipboardCheck />
                {v}
              </button>
            ))}
            <a href="#cableado">Terminar un cable</a>
            <a href="#diagnostico">Resolver una falla</a>
          </section>
        </>
      )}
      {id === "cableado" && <Wiring />}
      {id === "calculadoras" && <Calc />}
      {id === "diagnostico" && <Diagnosis arg={arg} />}
      {id === "edificio" && <Building />}
      {id === "quiz" && <Quiz />}
      {id === "tarjetas" && <Cards />}
    </article>
  );
}
