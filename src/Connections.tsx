import { useState } from "react";
import { ReactFlow, Background, Controls } from "@xyflow/react";
import { useLab, go } from "./store";
import {
  active,
  allPorts,
  check,
  internetDemo,
  external,
  label,
  owner,
  route,
} from "./engine";
import { colors, catalog as E, type Cable, type Rack } from "./model";
import { Cable as Wire, Unplug, ArrowLeft } from "lucide-react";
export function Graph({ r, animate = true }: { r: Rack; animate?: boolean }) {
  const names = [
    ...r.items.map((i) => i.id),
    ...Object.keys(external).filter((k) =>
      r.links.some((l) => [l.a, l.b].includes(k)),
    ),
  ];
  return (
    <div className="graph">
      <ReactFlow
        fitView
        key={names.join()}
        nodes={names.map((id, i) => {
          let p = owner(r, id);
          return {
            id,
            position: { x: (i % 3) * 225, y: Math.floor(i / 3) * 132 },
            data: { label: p ? E[p.k].name + " · U" + p.y : id },
            style: {
              background: active(r, id) ? "#1b304a" : "#4a2534",
              color: "white",
              border: "1px solid #6485ab",
              width: 174,
            },
          };
        })}
        edges={r.links.map((l, i) => ({
          id: String(i),
          source: l.a.split("/")[0],
          target: l.b.split("/")[0],
          animated: animate && active(r, l.a) && active(r, l.b),
          style: { stroke: l.color, strokeWidth: 2 },
        }))}
        nodesConnectable={false}
        minZoom={0.15}
      >
        <Background />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}
export function Connections() {
  const { rack: r, edit, mark } = useLab(),
    [a, A] = useState(""),
    [b, B] = useState(""),
    [type, T] = useState<Cable>("RJ45"),
    [pal, C] = useState(colors),
    [msg, M] = useState(""),
    [ani, S] = useState(true),
    [trace, H] = useState(false);
  const ports = allPorts(r),
    path = route(r),
    selected = location.hash.split("/")[1];
  function connect() {
    let err = check(r, a, b, type);
    if (err) {
      M(err);
      return;
    }
    edit({ ...r, links: [...r.links, { a, b, type, color: pal[type] }] });
    M("Conexión registrada");
    A("");
    B("");
    mark("lab:conexion", "Cable conectado · " + type);
  }
  return (
    <article>
      <div className="row">
        <h1>Simulador de conexiones</h1>
        <button className="btn push" onClick={() => go("gabinete")}>
          <ArrowLeft />
          Gabinete
        </button>
      </div>
      <p>
        Modelo educativo por reglas. El encendido es manual. Los enlaces
        representan continuidad conceptual, sin emulación de protocolos ni
        hardware. Los colores se eligen por proyecto, sin código universal.
      </p>
      <section className="pane">
        <div className="wrap">
          {(Object.keys(colors) as Cable[]).map((k) => (
            <label key={k} className="row">
              <input
                type="color"
                value={pal[k]}
                onChange={(v) => C({ ...pal, [k]: v.target.value })}
              />
              {k}
            </label>
          ))}
        </div>
        <div className="grid3">
          {[a, type, b].map((v, i) => (
            <label key={i}>
              {["Origen", "Cable", "Destino"][i]}
              <select
                value={v}
                onChange={(e) => {
                  let s = e.target.value;
                  if (i === 1) T(s as Cable);
                  else (i ? B : A)(s);
                  M("");
                }}
              >
                {i === 1 ? (
                  Object.keys(colors).map((k) => <option key={k}>{k}</option>)
                ) : (
                  <>
                    <option value="">Seleccionar puerto</option>
                    {ports.map((p) => (
                      <option value={p.id} key={p.id}>
                        {label(r, p.id)}
                      </option>
                    ))}
                  </>
                )}
              </select>
            </label>
          ))}
        </div>
        <div className="wrap">
          <button className="primary" disabled={!a || !b} onClick={connect}>
            <Wire />
            Conectar
          </button>
          <button
            className="btn"
            onClick={() => {
              A("");
              B("");
              M("");
            }}
          >
            Limpiar
          </button>
          <strong role="status">{msg}</strong>
        </div>
        <p>
          En el panel cada RJ45 frontal corresponde al IDC trasero del mismo
          número. Usa RJ45 para representar también el tramo PC–toma–IDC. RJ45 y
          uplink de cobre a 1 Gb/s · LC con SFP+ SR de 10 Gb/s · SC monomodo de
          ejemplo · DAC SFP+ de 10 Gb/s · PoE+ reserva 30 W por terminal.
          Alimentación desde OUT hacia IN.
        </p>
        {[...r.items]
          .sort((x, y) => Number(y.id === selected) - Number(x.id === selected))
          .map((p) => (
            <details key={p.id} open={selected === p.id}>
              <summary>
                U{p.y} · {E[p.k].name} ·{" "}
                {p.on ? "Encendido / pasivo" : "Apagado"}
              </summary>
              <div className="wrap">
                {ports
                  .filter((x) => x.id.startsWith(p.id + "/"))
                  .map((x) => (
                    <button
                      key={x.id}
                      className={
                        "btn " +
                        ([a, b].includes(x.id)
                          ? "lit"
                          : r.links.some((l) => [l.a, l.b].includes(x.id))
                            ? "green"
                            : "")
                      }
                      onClick={() => (!a ? A(x.id) : B(x.id))}
                    >
                      {x.id.split("/")[1]}
                    </button>
                  ))}
              </div>
            </details>
          ))}
        <div className="wrap">
          {Object.keys(external).map((x) => (
            <button key={x} className="btn" onClick={() => (!a ? A(x) : B(x))}>
              {x}
            </button>
          ))}
        </div>
      </section>
      <section className="pane">
        <div className="wrap">
          <h2>Topología lógica</h2>
          <button className="btn" onClick={() => S(!ani)}>
            {ani ? "Pausar" : "Animar"} flujo
          </button>
          <button className="btn" onClick={() => H(!trace)}>
            Recorrido del PC
          </button>
        </div>
        {trace && !path.length && (
          <button
            className="btn"
            onClick={() => {
              edit(internetDemo());
              A("");
              B("");
              M("Ejemplo cargado. Puedes deshacer en el gabinete.");
            }}
          >
            Cargar ejemplo PC → ISP
          </button>
        )}
        {trace && (
          <p>
            {path.length
              ? path
                  .map((x) => {
                    let i = owner(r, x);
                    return i ? E[i.k].name : x;
                  })
                  .join(" → ")
              : "Sin ruta activa. Ejemplo posible · PC → faceplate y cable horizontal (implícitos) → panel → switch → router → ONT → ISP. Cada tramo requiere un puerto libre."}
          </p>
        )}
        <Graph r={r} animate={ani} />
        {!r.items.length && (
          <a href="#gabinete">Instala equipos en el gabinete para empezar.</a>
        )}
        {r.links.map((l, i) => (
          <div className="row rule" key={l.a}>
            <b style={{ color: l.color }}>{l.type}</b>
            {label(r, l.a)} → {label(r, l.b)} ·{" "}
            {active(r, l.a) && active(r, l.b) ? "Activo" : "Caído"}
            <button
              className="push"
              title="Desconectar"
              onClick={() =>
                edit({ ...r, links: r.links.filter((_, j) => i !== j) })
              }
            >
              <Unplug />
            </button>
          </div>
        ))}
      </section>
    </article>
  );
}
