import { applied } from "./applied";
import { useEffect, useState } from "react";
import { useLab } from "./store";
import { terms, lessons } from "./content";
import { catalog, type Question } from "./model";
import { grade, subnet } from "./engine";
const mix = <T,>(a: T[]) => {
  let b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};
export const topic = (i: number) =>
  i < 20
    ? "Infraestructura"
    : i < 45
      ? "Cableado"
      : i < 66
        ? "Red"
        : i < 74
          ? "Energía"
          : i < 88
            ? "Herramientas"
            : "Protocolos";
export const page = (i: number) =>
  [35, 11, 29, 23, 40, 66][
    [
      "Infraestructura",
      "Cableado",
      "Red",
      "Energía",
      "Herramientas",
      "Protocolos",
    ].indexOf(topic(i))
  ];
export const questions: Question[] = terms.flatMap(
  ([term, def, mistake], i) => {
    let group = terms.filter((_, j) => topic(j) === topic(i)),
      a = group.indexOf(terms[i]),
      others = [1, 3, 5].map((d) => group[(a + d) % group.length]);
    let base = { topic: topic(i), page: page(i) };
    return [
      {
        ...base,
        q: "¿Qué término corresponde a esta función? " + def + ".",
        answer: term,
        choices: [term, ...others.map((o) => o[0])],
        why:
          term +
          " · " +
          def +
          ". Evita este error al aplicarlo: " +
          mistake.toLowerCase() +
          ".",
        level: "Inicial",
      },
      {
        ...base,
        q: "¿Qué error está directamente relacionado con " + term + "?",
        answer: mistake,
        choices: [mistake, ...others.map((o) => o[2])],
        why:
          def +
          ". Por eso conviene revisar esta decisión: " +
          mistake.toLowerCase() +
          ".",
        level: "Aplicada",
      },
    ];
  },
);
for (let e of catalog.filter((e, i) => [1, 3, 4, 5, 9].includes(i)))
  questions.push({
    topic: "Identificación",
    page: e.pic,
    level: "Visual",
    q: "¿Qué familia de equipo ves en la foto de la página " + e.pic + "?",
    pic: e.pic,
    answer: e.name.split(" ")[0],
    choices: ["Switch", "Router", "Firewall", "Servidor", "ODF"],
    why: e.info + " " + e.tip,
  });
for (let p of [22, 24, 25, 26, 27, 28, 29, 30, 31, 32]) {
  let hosts = subnet("10.0.0.1", p)!.Hosts;
  questions.push({
    topic: "Subnetting",
    page: 112,
    level: "Aplicada",
    q:
      "¿Cuántas direcciones utilizables hay en /" +
      p +
      (p === 31 ? " punto a punto" : "") +
      "?",
    answer: String(hosts),
    choices: [hosts, hosts + 1, hosts * 2 + 2, Math.max(0, hosts - 2)].map(
      String,
    ),
    why:
      p >= 31
        ? "En /31 punto a punto se usan ambas direcciones. /32 representa un único destino."
        : "Quedan " +
          (32 - p) +
          " bits de host. A las " +
          (hosts + 2) +
          " combinaciones se restan red y broadcast.",
  });
}
questions.push(...applied);
function explanation(x: Question) {
  return (
    <>
      <p>{x.why}</p>
      {x.choices
        .filter((c) => c !== x.answer)
        .map((c) => {
          let t = terms.find((v) => v[0] === c || v[2] === c);
          return t ? (
            <p key={c}>
              {t[0]} · {t[1]}
            </p>
          ) : null;
        })}
      <a href={"/curso.pdf#page=" + x.page} target="_blank">
        Consultar tema · pág. {x.page}
      </a>
    </>
  );
}
export function Quiz() {
  let { progress } = useLab(),
    [topic, T] = useState("Todos"),
    [mode, M] = useState("Práctica"),
    [batch, B] = useState<Question[]>([]),
    [answers, A] = useState<string[]>([]),
    [choice, C] = useState(""),
    [time, H] = useState(0),
    [timer, R] = useState(false),
    [done, D] = useState(false),
    [parts, J] = useState<string[]>([]),
    [text, U] = useState("");
  let misses = progress.exams[0]?.miss || [],
    q = batch[answers.length],
    practice = mode === "Práctica";
  function start() {
    J([]);
    U("");
    let set =
      mode === "Repetir falladas"
        ? questions.filter((x) => misses.includes(x.q))
        : questions.filter(
            (x) => mode === "Final" || topic === "Todos" || x.topic === topic,
          );
    let list = mix(set)
      .slice(
        0,
        mode === "Final" ? 40 : mode === "Repetir falladas" ? set.length : 10,
      )
      .map((x) => ({ ...x, choices: mix(x.choices) }));
    B(list);
    H(timer ? list.length * 45 : -1);
    A([]);
    D(false);
    C("");
  }
  function finish(a: string[]) {
    if (done) return;
    let exam = {
      score: grade(
        a,
        batch.map((x) => x.answer),
      ),
      topics: [...new Set(batch.map((x) => x.topic))],
      date: new Date().toLocaleString("es"),
      miss: batch.filter((x, i) => a[i] !== x.answer).map((x) => x.q),
    };
    useLab.setState({
      progress: { ...progress, exams: [exam, ...progress.exams].slice(0, 60) },
    });
    useLab.getState().mark("quiz", "Evaluación · " + exam.score + "%");
    D(true);
  }
  useEffect(() => {
    if (!batch.length || done || time < 0) return;
    if (time === 0) {
      finish(answers);
      return;
    }
    let id = setTimeout(() => H(time - 1), 1000);
    return () => clearTimeout(id);
  }, [time, batch, done]);
  if (!batch.length)
    return (
      <section className="pane">
        <h2>{questions.length} preguntas disponibles</h2>
        <p>
          Identificación, conceptos, errores de instalación y cálculo. La
          práctica muestra la respuesta al elegir. El examen final mezcla 40
          preguntas.
        </p>
        <div className="grid2">
          <label>
            Modo
            <select value={mode} onChange={(e) => M(e.target.value)}>
              {["Práctica", "Examen", "Final", "Repetir falladas"].map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </label>
          <label>
            Tema
            <select
              disabled={["Final", "Repetir falladas"].includes(mode)}
              value={topic}
              onChange={(e) => T(e.target.value)}
            >
              {["Todos", ...new Set(questions.map((x) => x.topic))].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
        </div>
        <label className="row">
          <input
            type="checkbox"
            checked={timer}
            onChange={(e) => R(e.target.checked)}
          />
          Temporizador · 45 segundos por pregunta acumulables
        </label>
        <button
          className="primary"
          disabled={mode === "Repetir falladas" && !misses.length}
          onClick={start}
        >
          Comenzar
        </button>
        {mode === "Repetir falladas" && !misses.length && (
          <p>Sin errores en el último intento.</p>
        )}
      </section>
    );
  if (done)
    return (
      <section className="pane">
        <h2>
          Resultado ·{" "}
          {grade(
            answers,
            batch.map((x) => x.answer),
          )}
          %
        </h2>
        {[...new Set(batch.map((x) => x.topic))].map((t) => (
          <p key={t}>
            {t} ·{" "}
            {
              batch.filter((x, i) => x.topic === t && answers[i] === x.answer)
                .length
            }{" "}
            / {batch.filter((x) => x.topic === t).length}
          </p>
        ))}
        <button className="primary" onClick={() => B([])}>
          Otro intento
        </button>
        {batch.map((x, i) => (
          <details key={i}>
            <summary>
              {answers[i] === x.answer ? "Correcta" : "Revisar"} · {x.q}
            </summary>
            Tu respuesta · {answers[i] || "Sin contestar"}
            <h3>Solución · {x.answer}</h3>
            {explanation(x)}
          </details>
        ))}
      </section>
    );
  return (
    <section className="pane">
      <p>
        {mode} · {answers.length + 1}/{batch.length} · {q.topic} · {q.level}{" "}
        {time >= 0 ? " · " + time + " s" : ""}
      </p>
      <h2>{q.q}</h2>
      {q.pic && (
        <img src={"/c" + q.pic + ".jpg"} alt="Equipo por identificar" />
      )}
      {q.kind === "texto" ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (text.trim()) C(text.trim().toUpperCase());
          }}
        >
          <input
            placeholder="Tu respuesta"
            value={text}
            disabled={!!choice}
            onChange={(e) => U(e.target.value)}
          />
          <button className="btn" disabled={!!choice || !text.trim()}>
            Confirmar respuesta
          </button>
        </form>
      ) : q.kind === "orden" || q.kind === "varias" ? (
        <>
          <p>
            {q.kind === "orden"
              ? "Pulsa los pasos en orden. Vuelve a pulsar un paso para retirarlo."
              : "Elige una o varias opciones."}
          </p>
          {q.choices.map((c) => (
            <button
              key={c}
              className={"answer " + (parts.includes(c) ? "lit" : "")}
              disabled={!!choice}
              onClick={() =>
                J(
                  parts.includes(c)
                    ? parts.filter((x) => x !== c)
                    : [...parts, c],
                )
              }
            >
              {parts.includes(c) ? parts.indexOf(c) + 1 + ". " : ""}
              {c}
            </button>
          ))}
          <button
            className="btn"
            disabled={
              !!choice ||
              !parts.length ||
              (q.kind === "orden" && parts.length !== q.choices.length)
            }
            onClick={() =>
              C(
                q.kind === "orden"
                  ? parts.join(" → ")
                  : parts.slice().sort().join(" · "),
              )
            }
          >
            Confirmar respuesta
          </button>
        </>
      ) : (
        q.choices.map((c) => (
          <button
            key={c}
            disabled={practice && !!choice && choice !== c}
            className={"answer " + (choice === c ? "lit" : "")}
            onClick={() => C(c)}
          >
            {c}
          </button>
        ))
      )}
      {choice && practice && (
        <div className="note">
          {choice === q.answer
            ? "Correcto"
            : "Respuesta correcta · " + q.answer}
          {explanation(q)}
        </div>
      )}
      <button
        className="primary"
        disabled={!choice}
        onClick={() => {
          let a = [...answers, choice];
          A(a);
          C("");
          J([]);
          U("");
          if (a.length === batch.length) finish(a);
        }}
      >
        {answers.length === batch.length - 1 ? "Finalizar" : "Siguiente"}
      </button>
    </section>
  );
}
export function Cards() {
  let { progress } = useLab(),
    [open, O] = useState(false),
    [now, N] = useState(Date.now());
  let deck = [
      ...catalog
        .filter(
          (e, i) => e.pic && catalog.findIndex((x) => x.pic === e.pic) === i,
        )
        .map((e) => [
          e.name.replace(" PoE 24P", "").replace(" empresarial", ""),
          e.info,
          String(e.pic),
        ]),
      ...terms.map((t) => [t[0], t[1], ""]),
    ],
    idx = deck.findIndex((_, i) => (progress.cards[i]?.due || 0) <= now);
  useEffect(() => {
    let t = setInterval(() => N(Date.now()), 10000);
    return () => clearInterval(t);
  }, []);
  if (idx < 0)
    return (
      <p>
        Repasos al día. Próxima tarjeta ·{" "}
        {new Date(
          Math.min(...Object.values(progress.cards).map((c) => c.due)),
        ).toLocaleString("es")}
      </p>
    );
  let [title, def, pic] = deck[idx];
  return (
    <section className="pane">
      <p>
        {deck.filter((_, i) => (progress.cards[i]?.due || 0) <= now).length}{" "}
        tarjetas pendientes
      </p>
      {pic ? (
        <img src={"/c" + pic + ".jpg"} alt="Identifica la familia de equipo" />
      ) : (
        <h2>{title}</h2>
      )}
      {!open ? (
        <button className="btn" onClick={() => O(true)}>
          Mostrar respuesta
        </button>
      ) : (
        <>
          <h2>{title}</h2>
          <p>{def}</p>
          <div className="wrap">
            {["No la sé", "Difícil", "Bien", "Fácil"].map((v, i) => (
              <button
                key={v}
                className="btn"
                onClick={() => {
                  let days =
                    [1 / 1440, 1, 3, 7][i] *
                    (i > 1 ? Math.max(1, progress.cards[idx]?.days || 1) : 1);
                  useLab.setState({
                    progress: {
                      ...progress,
                      cards: {
                        ...progress.cards,
                        [idx]: {
                          days: Math.min(365, days),
                          due: Date.now() + Math.min(365, days) * 86400000,
                        },
                      },
                    },
                  });
                  O(false);
                  N(Date.now());
                }}
              >
                {v}
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
