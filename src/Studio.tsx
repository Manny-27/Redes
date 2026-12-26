import { useState, useEffect, type ReactNode } from "react";
import {
  DndContext,
  useDndContext,
  useDraggable,
  useDroppable,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  pointerWithin,
} from "@dnd-kit/core";
import { toPng } from "html-to-image";
import {
  Search,
  GripVertical,
  Plus,
  Minus,
  Save,
  Undo2,
  Redo2,
  Maximize,
  Minimize,
  Cable,
  Settings2,
  Copy,
  Trash2,
  Lightbulb,
  Box,
  CheckCircle2,
  TriangleAlert,
  X,
  Ellipsis,
  Printer,
  Download,
  Upload,
  FolderOpen,
  ChevronDown,
  SlidersHorizontal,
  MousePointer2,
  ArrowUp,
  ArrowDown,
  Power,
  Scan,
  ArrowRight,
  Server,
  ClipboardCheck,
  RotateCcw,
  Image as Photo,
} from "lucide-react";
import {
  catalog as E,
  formats,
  sizes,
  designs,
  type Rack,
  type RackPlacement,
} from "./model";
import {
  totals,
  evaluation,
  seq,
  device,
  parse,
  empty,
  fit,
  template,
  label,
  load,
} from "./engine";
import { useLab, go, download } from "./store";
import { Face, Wires } from "./hardware";
function Drag({
  id,
  children,
  click,
  cls,
  title,
}: {
  id: string;
  children: ReactNode;
  click: () => void;
  cls: string;
  title: string;
}) {
  let d = useDraggable({ id });
  return (
    <button
      ref={d.setNodeRef}
      {...d.attributes}
      {...d.listeners}
      aria-label={title}
      title={title}
      onClick={click}
      className={cls}
      style={{ opacity: d.isDragging ? 0.32 : 1 }}
    >
      {children}
    </button>
  );
}
function Slot({
  y,
  valid,
  put,
}: {
  y: number;
  valid?: boolean;
  put: () => void;
}) {
  let d = useDroppable({ id: y });
  return (
    <div className="unit">
      <span>{y}</span>
      <button
        aria-label={"U " + y}
        onClick={put}
        className={"slot " + (valid == null ? "" : valid ? "valid" : "invalid")}
      >
        <i />
        {valid != null && (
          <b>{valid ? "Soltar en U" + y : "Posición inválida"}</b>
        )}
        <i />
      </button>
      <span>{y}</span>
      <div className="target" ref={d.setNodeRef} />
    </div>
  );
}
export function Elevation({
  r,
  rear = false,
  sel = "",
  pick,
  put,
  drag,
  wire = true,
  zoom = 1,
}: {
  r: Rack;
  rear?: boolean;
  sel?: string;
  pick?: (id: string) => void;
  put?: (y: number) => void;
  drag?: RackPlacement;
  wire?: boolean;
  zoom?: number;
}) {
  let hover = Number(useDndContext().over?.id || 0);
  return (
    <div className="rackwrap" style={{ width: 450 * zoom }}>
      <div className="rack" style={{ height: (r.size * 34 + 28) * zoom }}>
        <div className="inside" style={{ top: 14 * zoom, bottom: 14 * zoom }}>
          {seq(r.size).map((i) => (
            <Slot
              key={i}
              y={r.size - i}
              valid={
                drag && hover === r.size - i
                  ? !fit(r, { ...drag, y: hover })
                  : undefined
              }
              put={() => put?.(r.size - i)}
            />
          ))}
          <div className="machines">
            {r.items.map((p) => (
              <div
                className={"placed " + (p.id === sel ? "selected" : "")}
                key={p.id}
                style={{
                  bottom: ((p.y - 1) * 100) / r.size + "%",
                  height: (E[p.k].u * 100) / r.size + "%",
                }}
              >
                <Drag
                  title={E[p.k].name + " · U" + p.y + " · " + p.label}
                  id={p.id}
                  cls="hardware"
                  click={() => pick?.(p.id)}
                >
                  <Face k={p.k} rear={rear} on={p.on} />
                </Drag>
              </div>
            ))}
            {wire && <Wires r={r} rear={rear} animate={false} />}
          </div>
        </div>
      </div>
    </div>
  );
}
export function Score({ r, need = [] }: { r: Rack; need?: number[] }) {
  let { rules, score } = evaluation(r, need);
  return (
    <>
      <h2>Evaluación · {score}/100</h2>
      <p>
        {totals(r).free} U libres · {totals(r).w} / {r.w} W · {r.links.length}{" "}
        cables · Tierra {r.ground ? "verificada" : "pendiente"}
      </p>
      {rules.map((x) => (
        <div className="rule" key={x.title}>
          <div className="row">
            {x.ok ? (
              <CheckCircle2 className="green" />
            ) : (
              <TriangleAlert className="yellow" />
            )}
            {x.title}
            <b className="push">
              {x.ok ? x.max : 0}/{x.max}
            </b>
          </div>
          {!x.ok && <p>{x.why}</p>}
        </div>
      ))}
    </>
  );
}
export function Studio({ mode }: { mode?: string }) {
  const { rack: r, edit, step, past, future, save, mark } = useLab();
  const [sel, P] = useState(
      r.items.find((i) => i.k === 1)?.id || r.items[0]?.id || "",
    ),
    [pending, A] = useState(-1),
    [drag, D] = useState<RackPlacement>(),
    [rear, R] = useState(false),
    [wire, W] = useState(true),
    [zoom, Z] = useState(() =>
      Math.min(1, Math.max(0.5, (window.innerWidth - 48) / 450)),
    ),
    [modal, B] = useState(""),
    [draft, F] = useState(r),
    [q, Q] = useState(""),
    [cat, C] = useState(""),
    [msg, M] = useState(""),
    [full, G] = useState(false),
    [m, T] = useState(
      mode
        ? decodeURIComponent(mode)
        : sessionStorage.getItem("rackmode") || "Libre",
    ),
    [tab, L] = useState("Propiedades"),
    [pos, Y] = useState(r.items.find((i) => i.id === sel)?.y || 1);
  let p = r.items.find((i) => i.id === sel),
    k = p?.k ?? pending,
    e = E[k],
    t = totals(r),
    need = m === "Desafío" || m === "Examen" ? [0, 2, 1, 3, 6, 7] : [],
    ev = evaluation(r, need);
  useEffect(() => {
    sessionStorage.setItem("rackmode", m);
  }, [m]);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );
  useEffect(() => {
    if (p) Y(p.y);
  }, [p?.id, p?.y]);
  useEffect(() => {
    let area = document.querySelector(".area");
    if (area && area.clientWidth < 474)
      Z(Math.max(0.45, (area.clientWidth - 28) / 450));
  }, []);
  function pick(id: string) {
    P(id);
    A(-1);
    L("Propiedades");
    Y(r.items.find((i) => i.id === id)?.y || 1);
  }
  function place(obj: RackPlacement) {
    let err = fit(r, obj);
    if (err) {
      M(err);
      return;
    }
    edit({ ...r, items: [...r.items.filter((i) => i.id !== obj.id), obj] });
    pick(obj.id);
    Y(obj.y);
    M("");
  }
  function del() {
    if (!p) return;
    edit({
      ...r,
      items: r.items.filter((i) => i !== p),
      links: r.links.filter(
        (l) => ![l.a, l.b].some((a) => a.startsWith(p.id + "/")),
      ),
    });
    pick("");
  }
  function add(k: number) {
    let obj = device(k, 1),
      y = seq(r.size)
        .map((i) => r.size - i)
        .find((y) => !fit(r, { ...obj, y }));
    if (y) place({ ...obj, y });
    else M(fit(r, obj) || "Sin espacio disponible.");
  }
  function settings(n: string) {
    F(n === "Nuevo gabinete" ? empty() : r);
    B(n);
  }
  function assess() {
    B("Evaluación");
    if (r.items.length)
      mark(
        "rack:" + r.name,
        "Evaluación de " + r.name + " · " + ev.score + "/100",
      );
  }
  useEffect(() => {
    if (!msg) return;
    let a = setTimeout(() => M(""), 4700);
    return () => clearTimeout(a);
  }, [msg]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (modal) B("");
        else G(false);
      }
      if (
        modal ||
        /INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName)
      )
        return;
      if (e.ctrlKey && ["z", "y"].includes(e.key)) {
        e.preventDefault();
        step(e.key === "z" ? -1 : 1);
      }
      if (e.key === "Delete") del();
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  const list = E.map((v, i) => ({ ...v, i })).filter(
    (v) =>
      (!cat || v.group === cat) &&
      v.name.toLowerCase().includes(q.toLowerCase()),
  );
  const links = p
    ? r.links.filter((l) => [l.a, l.b].some((a) => a.startsWith(p.id + "/")))
    : [];
  const patch = (x: Partial<Rack>) => F({ ...draft, ...x });
  return (
    <div className={"studio " + (full ? "full" : "")}>
      <div className="title">
        <div>
          <h1>Simulador de gabinete</h1>
          <div className="row sub">
            <span className="dot" />
            {r.name} <span>·</span> {r.kind} <span>·</span> {r.size}U{" "}
            <button title="Ajustes" onClick={() => settings("Ajustes")}>
              <Settings2 />
            </button>
          </div>
        </div>
        <div className="row">
          <label className="mode">
            <MousePointer2 />
            <select
              aria-label="Modo"
              value={m}
              onChange={(ev) => {
                let v = ev.target.value;
                T(v);
                if (location.hash.includes("gabinete/"))
                  history.replaceState(null, "", "#gabinete");
                if (v === "Reparación") {
                  edit(template(11));
                  pick("");
                }
                if (["Examen", "Desafío", "Guiado"].includes(v)) {
                  edit(empty(18));
                  pick("");
                }
              }}
            >
              {["Libre", "Guiado", "Desafío", "Examen", "Reparación"].map(
                (v) => (
                  <option key={v} value={v}>
                    Modo {v.toLowerCase()}
                  </option>
                ),
              )}
            </select>
            <ChevronDown />
          </label>
          <button
            className="primary"
            onClick={() => settings("Guardar proyecto")}
          >
            <Save />
            Guardar proyecto
          </button>
          <button
            className="btn"
            title="Más opciones"
            onClick={() => B("Proyecto")}
          >
            <Ellipsis />
          </button>
        </div>
      </div>
      {m !== "Libre" && (
        <div className="note">
          {m === "Guiado"
            ? [
                "Empieza con una UPS en U1 para mantener bajo el centro de gravedad.",
                "Instala una PDU sobre la UPS para distribuir energía.",
                "Añade un panel Cat6 en la parte superior.",
                "Guía los cables con un organizador horizontal.",
                "Coloca un switch PoE bajo la guía.",
                "Añade un router para salir de la LAN.",
                "Abre Conexiones. Une panel y switch, alimenta los equipos y consulta la evaluación.",
              ][
                [6, 7, 0, 2, 1, 3].findIndex(
                  (k) => !r.items.some((i) => i.k === k),
                ) < 0
                  ? 6
                  : [6, 7, 0, 2, 1, 3].findIndex(
                      (k) => !r.items.some((i) => i.k === k),
                    )
              ]
            : m === "Reparación"
              ? "Repara las fallas del gabinete. Consulta la evaluación para contrastar tus cambios."
              : "Objetivo de oficina · Panel Cat6, guía horizontal, switch PoE, router, UPS y PDU. Conecta datos y energía, etiqueta y reserva capacidad."}
        </div>
      )}
      <DndContext
        sensors={sensors}
        collisionDetection={pointerWithin}
        onDragStart={({ active }) => {
          let id = String(active.id);
          D(
            id.startsWith("inv:")
              ? device(+id.slice(4), 1)
              : r.items.find((i) => i.id === id),
          );
        }}
        onDragCancel={() => D(undefined)}
        onDragEnd={({ over }) => {
          if (over && drag) place({ ...drag, y: +over.id });
          D(undefined);
        }}
      >
        <div className="workspace">
          <section className="inventory">
            <div className="panelhead">
              <Box />
              Inventario <small className="count">{list.length}</small>
              <button
                className="push"
                title="Nuevo gabinete"
                onClick={() => settings("Nuevo gabinete")}
              >
                <Plus />
              </button>
            </div>
            <div className="filters">
              <label>
                <Search />
                <input
                  placeholder="Buscar equipo..."
                  value={q}
                  onChange={(v) => Q(v.target.value)}
                />
              </label>
              <label>
                <SlidersHorizontal />
                <select
                  aria-label="Categoría"
                  value={cat}
                  onChange={(v) => C(v.target.value)}
                >
                  <option value="">Categorías</option>
                  {[...new Set(E.map((e) => e.group))].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="inventorylist">
              {list.map((v) => (
                <Drag
                  key={v.i}
                  cls={"part " + (pending === v.i ? "chosen" : "")}
                  id={"inv:" + v.i}
                  click={() => {
                    pick("");
                    A(v.i);
                  }}
                  title={
                    v.name +
                    " · " +
                    v.depth +
                    " mm · " +
                    v.kg +
                    " kg · " +
                    v.w +
                    " W · " +
                    v.n +
                    " puertos. " +
                    v.info
                  }
                >
                  <GripVertical />
                  <div>
                    <div
                      className="thumb"
                      style={{ height: Math.min(v.u * 15, 42) }}
                    >
                      <Face k={v.i} />
                    </div>
                    <div className="row">
                      {v.name}
                      <small className="count push">{v.u}U</small>
                    </div>
                    <em>{v.group}</em>
                  </div>
                </Drag>
              ))}
              {!list.length && (
                <p>Sin equipos. Cambia la búsqueda o la categoría.</p>
              )}
            </div>
          </section>
          <section className="canvas">
            <div className="tools row">
              <div className="segments">
                {["Frontal", "Trasera"].map((a, i) => (
                  <button
                    key={a}
                    className={rear === !!i ? "active" : ""}
                    onClick={() => R(!!i)}
                  >
                    {a}
                  </button>
                ))}
              </div>
              <div className="grow" />
              <button
                title="Deshacer · Ctrl Z"
                disabled={!past.length}
                onClick={() => step(-1)}
              >
                <Undo2 />
              </button>
              <button
                title="Rehacer · Ctrl Y"
                disabled={!future.length}
                onClick={() => step(1)}
              >
                <Redo2 />
              </button>
              <i />
              <button
                title="Mostrar u ocultar cables"
                className={wire ? "lit" : ""}
                onClick={() => W(!wire)}
              >
                <Cable />
              </button>
              <button title="Pantalla completa" onClick={() => G(!full)}>
                {full ? <Minimize /> : <Maximize />}
              </button>
            </div>
            <div className="area">
              <div className="stage" id="elevation">
                <Elevation
                  r={r}
                  rear={rear}
                  sel={sel}
                  drag={drag}
                  pick={pick}
                  put={(y) =>
                    pending >= 0
                      ? place(device(pending, y))
                      : p
                        ? place({ ...p, y })
                        : M("Selecciona un equipo del inventario.")
                  }
                  wire={wire}
                  zoom={zoom}
                />
              </div>
            </div>
            <div className="foot row">
              <span className="dot" />
              {t.u} / {r.size} U{" "}
              <div className="meter">
                <div style={{ width: t.pct + "%" }} />
              </div>
              {t.pct}%<div className="grow" />
              <button
                title="Reducir"
                onClick={() => Z(Math.max(0.5, zoom - 0.1))}
              >
                <Minus />
              </button>
              {Math.round(zoom * 100)}%
              <button
                title="Ampliar"
                onClick={() => Z(Math.min(2, zoom + 0.1))}
              >
                <Plus />
              </button>
              <button
                title="Ajustar"
                onClick={() => {
                  let el = document.querySelector(".area")!;
                  Z(
                    Math.min(
                      (el.clientWidth - 30) / 450,
                      Math.max(
                        0.35,
                        (el.clientHeight - 42) / (r.size * 34 + 28),
                      ),
                    ),
                  );
                }}
              >
                <Scan />
              </button>
            </div>
          </section>
          <section className="inspector">
            <div className="tabs">
              {["Propiedades", "Validación"].map((x) => (
                <button
                  key={x}
                  className={tab === x ? "chosen" : ""}
                  onClick={() => L(x)}
                >
                  {x}
                  {x === "Validación" && m !== "Examen" && (
                    <small>{ev.rules.filter((x) => !x.ok).length}</small>
                  )}
                </button>
              ))}
            </div>
            <div className="inspect">
              {tab === "Validación" ? (
                m === "Examen" ? (
                  <p>La revisión se mostrará al evaluar el montaje.</p>
                ) : (
                  <Score r={r} need={need} />
                )
              ) : e ? (
                <>
                  <div className="row">
                    <h2>{e.name}</h2>
                    {p && (
                      <button
                        className={"push " + (p.on ? "green" : "")}
                        title="Alternar estado"
                        onClick={() => place({ ...p, on: !p.on })}
                      >
                        <Power />
                      </button>
                    )}
                  </div>
                  <span className="pill">{e.group}</span>
                  <div className="preview">
                    <div
                      style={{ height: Math.min(25 * e.u, 75), width: "100%" }}
                    >
                      <Face k={k} rear={rear} on={p?.on} />
                    </div>
                  </div>
                  {p && (
                    <div className="row actions">
                      <button className="btn grow" onClick={() => add(k)}>
                        <Copy />
                        Duplicar
                      </button>
                      <button
                        className="btn danger"
                        title="Eliminar"
                        onClick={del}
                      >
                        <Trash2 />
                      </button>
                    </div>
                  )}
                  <h4>Especificaciones</h4>
                  {p && (
                    <div className="row property">
                      Posición
                      <div className="push row">
                        <button
                          disabled={p.y === 1}
                          onClick={() => place({ ...p, y: p.y - 1 })}
                        >
                          <ArrowDown />
                        </button>
                        <b>U{p.y}</b>
                        <button
                          disabled={p.y + e.u > r.size}
                          onClick={() => place({ ...p, y: p.y + 1 })}
                        >
                          <ArrowUp />
                        </button>
                      </div>
                    </div>
                  )}
                  {Object.entries({
                    Altura: e.u + "U",
                    Profundidad: e.depth + " mm",
                    Peso: e.kg + " kg",
                    Consumo: e.w + " W",
                    ...(e.n
                      ? { Puertos: e.n + (k === 9 ? " ópticos" : " × RJ45") }
                      : {}),
                    ...(k === 1
                      ? { PoE: (p ? load(r, p.id) : 0) + " / 195 W" }
                      : {}),
                  }).map(([a, b]) => (
                    <div key={a} className="row property">
                      {a}
                      <b className="push">{b}</b>
                    </div>
                  ))}
                  {p && (
                    <button
                      className="row link"
                      onClick={() => go("conexiones/" + p.id)}
                    >
                      <Cable />
                      Conexiones ({links.length})<ArrowRight className="push" />
                    </button>
                  )}
                  {m !== "Examen" && (
                    <div className="advice">
                      <div className="row">
                        <Lightbulb />
                        Recomendación
                      </div>
                      {e.tip}
                    </div>
                  )}
                  <p>{e.info}</p>
                  <button className="link" onClick={() => go("catalogo/" + k)}>
                    Ver ficha técnica <ArrowRight />
                  </button>
                  {p && (
                    <label>
                      Etiqueta
                      <input
                        key={p.id + p.label}
                        placeholder="Ej. SW-01"
                        defaultValue={p.label}
                        onBlur={(v) => {
                          if (v.target.value !== p.label)
                            place({ ...p, label: v.target.value });
                        }}
                      />
                    </label>
                  )}
                  <div className="row">
                    <input
                      aria-label="Unidad inferior"
                      type="number"
                      min="1"
                      max={r.size}
                      value={pos}
                      onChange={(v) => Y(+v.target.value)}
                    />
                    <button
                      className="btn"
                      onClick={() =>
                        place(p ? { ...p, y: pos } : device(k, pos))
                      }
                    >
                      {p ? "Mover" : "Instalar"} en U{pos}
                    </button>
                  </div>
                  <p>
                    Valores de ejemplo · 19″ nominales. Las conexiones de red de
                    servidores salen por el lateral hacia las interfaces
                    traseras.
                  </p>
                </>
              ) : (
                <>
                  <h2>{r.name}</h2>
                  <p>
                    Arrastra un equipo o selecciónalo y pulsa la unidad inferior
                    donde quieras instalarlo.
                  </p>
                  <button className="btn" onClick={() => settings("Ajustes")}>
                    <Settings2 />
                    Ajustes del gabinete
                  </button>
                </>
              )}
            </div>
            <div className="bottom">
              <button className="primary" onClick={assess}>
                <ClipboardCheck />
                Evaluar montaje
              </button>
            </div>
          </section>
        </div>
        <DragOverlay dropAnimation={null}>
          {drag && (
            <div style={{ width: 255, height: 24 * E[drag.k].u }}>
              <Face k={drag.k} />
            </div>
          )}
        </DragOverlay>
      </DndContext>
      {modal && (
        <div className="mask">
          <section className="dialog">
            <div className="row">
              <h2>{modal}</h2>
              <button className="push" title="Cerrar" onClick={() => B("")}>
                <X />
              </button>
            </div>
            {modal === "Proyecto" ? (
              <div className="stack">
                <button onClick={() => settings("Nuevo gabinete")}>
                  <Plus />
                  Nuevo gabinete
                </button>
                <button onClick={() => settings("Ajustes")}>
                  <Settings2 />
                  Ajustes del gabinete
                </button>
                <button onClick={() => go("proyectos")}>
                  <FolderOpen />
                  Mis proyectos
                </button>
                <button
                  onClick={() =>
                    download(
                      "data:application/json;charset=utf-8," +
                        encodeURIComponent(
                          JSON.stringify({ ...r, score: ev.score }, null, 2),
                        ),
                      r.name + ".json",
                    )
                  }
                >
                  <Download />
                  Exportar JSON
                </button>
                <label className="row">
                  <Upload />
                  Importar JSON
                  <input
                    type="file"
                    accept=".json"
                    onChange={async (e) => {
                      try {
                        const file = e.target.files?.[0];
                        if (file) {
                          edit(parse(await file.text()));
                          pick("");
                          B("");
                        }
                      } catch {
                        M(
                          "Proyecto inválido. Revisa el formato y las conexiones.",
                        );
                      }
                    }}
                  />
                </label>
                <button
                  onClick={async () => {
                    try {
                      download(
                        await toPng(
                          document.querySelector<HTMLElement>(".rackwrap")!,
                          {
                            pixelRatio: 2,
                            backgroundColor: "#101620",
                            skipFonts: true,
                          },
                        ),
                        r.name + ".png",
                      );
                    } catch {
                      M("No se pudo exportar. Reduce el zoom.");
                    }
                  }}
                >
                  <Photo />
                  Exportar vista PNG
                </button>
                <button onClick={() => go("informe")}>
                  <Printer />
                  Reporte imprimible
                </button>
                <button
                  onClick={() => {
                    edit({ ...r, items: [], links: [] });
                    pick("");
                    B("");
                  }}
                >
                  <RotateCcw />
                  Vaciar gabinete
                </button>
              </div>
            ) : modal === "Evaluación" ? (
              <Score r={r} need={need} />
            ) : (
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  try {
                    if (!draft.name.trim()) throw Error();
                    parse(JSON.stringify(draft));
                    edit(draft);
                    if (modal === "Guardar proyecto") {
                      save(draft);
                      mark(
                        "proyecto:" + draft.name,
                        "Guardado · " + draft.name,
                      );
                      M("Proyecto guardado localmente");
                    }
                    if (modal === "Nuevo gabinete") {
                      pick("");
                      T("Libre");
                    }
                    B("");
                  } catch {
                    M(
                      "Revisa nombre, límites, peso y espacio de los equipos instalados.",
                    );
                  }
                }}
              >
                <label>
                  Nombre
                  <input
                    required
                    value={draft.name}
                    onChange={(v) => patch({ name: v.target.value })}
                  />
                </label>
                <label>
                  Formato
                  <select
                    value={draft.kind}
                    onChange={(v) => {
                      let kind = v.target.value,
                        [depth, kg, w] = formats[kind];
                      patch({ kind, depth, kg, w });
                    }}
                  >
                    {Object.keys(formats).map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </label>
                <p>
                  Pared para acceso compacto, piso para distribución, abierto
                  para acceso sin puertas y servidores para chasis profundos.
                  42U es frecuente en empresas y no es el máximo universal. 1U =
                  44,45 mm.
                </p>
                <label>
                  Altura en U · elige o escribe (1–80)
                  <input
                    required
                    type="number"
                    list="sizes"
                    min={1}
                    max={80}
                    value={draft.size || ""}
                    onChange={(v) => patch({ size: +v.target.value })}
                  />
                  <datalist id="sizes">
                    {sizes.map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </datalist>
                </label>
                <div className="row">
                  {(["depth", "kg", "w"] as const).map((v, i) => (
                    <label key={v}>
                      {["Fondo útil mm", "Carga kg", "Potencia W"][i]}
                      <input
                        required
                        type="number"
                        min="1"
                        value={draft[v] || ""}
                        onChange={(ev) => patch({ [v]: +ev.target.value })}
                      />
                    </label>
                  ))}
                </div>
                <p>Capacidades de ejemplo. Verifica la ficha del fabricante.</p>
                <label className="row">
                  <input
                    type="checkbox"
                    checked={draft.ground}
                    onChange={(v) => patch({ ground: v.target.checked })}
                  />
                  Puesta a tierra verificada
                </label>
                <label>
                  Descripción
                  <input
                    value={draft.desc}
                    onChange={(v) => patch({ desc: v.target.value })}
                  />
                </label>
                <label>
                  Observaciones
                  <input
                    value={draft.notes}
                    onChange={(v) => patch({ notes: v.target.value })}
                  />
                </label>
                <button className="primary">
                  {modal === "Guardar proyecto"
                    ? "Guardar"
                    : modal === "Nuevo gabinete"
                      ? "Crear gabinete"
                      : "Aplicar cambios"}
                </button>
              </form>
            )}
          </section>
        </div>
      )}
      {msg && (
        <button className="toast" onClick={() => M("")}>
          {msg}
          <X />
        </button>
      )}
    </div>
  );
}
