import {
  catalog as E,
  colors,
  designs,
  formats,
  type Rack,
  type RackPlacement,
  type Cable,
  type EquipmentPort,
  type ValidationRule,
} from "./model";
export const seq = (n: number) => Array.from({ length: n }, (_, i) => i);
export function empty(size = 42, kind = "De piso"): Rack {
  const [depth, kg, w] = formats[kind];
  return {
    name: "Mi gabinete",
    kind,
    size,
    depth,
    kg,
    w,
    items: [],
    links: [],
    ground: false,
    desc: "",
    notes: "",
    date: new Date().toISOString(),
  };
}
export const device = (
  k: number,
  y: number,
  id = crypto.randomUUID().toString(),
): RackPlacement => ({ k, y, id, label: "", on: true });
export function totals(r: Rack) {
  const sum = (f: "kg" | "w" | "u") =>
    r.items.reduce((s, p) => s + E[p.k][f], 0);
  const u = sum("u");
  return {
    u,
    kg: sum("kg"),
    w: sum("w") + r.links.filter((l) => l.type === "PoE").length * 30,
    free: r.size - u,
    pct: Math.round((100 * u) / r.size),
  };
}
export function fit(r: Rack, p: RackPlacement) {
  const e = E[p.k],
    end = p.y + e.u - 1,
    others = r.items.filter((i) => i.id !== p.id);
  if (p.y < 1 || end > r.size || !Number.isInteger(p.y))
    return "Fuera de los rieles. Elige una U inferior que deje sitio a toda la altura.";
  if (others.some((i) => i.y <= end && i.y + E[i.k].u > p.y))
    return "Superposición. Libera las unidades ocupadas o cambia la posición.";
  if (e.depth > r.depth)
    return "Fondo insuficiente. El chasis no cabe. Selecciona un gabinete más profundo.";
  if (totals({ ...r, items: others }).kg + e.kg > r.kg)
    return "Carga estructural excedida. Reduce el peso o selecciona mayor capacidad.";
  return "";
}
export function ports(p: RackPlacement): EquipmentPort[] {
  const { k, id } = p,
    e = E[k],
    out: EquipmentPort[] = [];
  function add(type: string, n = 1, rate = 0) {
    for (let i = 1; i <= n; i++)
      out.push({ id: id + "/" + type + i, type, rate });
  }
  if (k === 9) {
    add("LC", 8, 10);
    add("SC", 4, 1);
  } else if (e.n) {
    add("RJ45", e.n, 1);
    if (k === 0 || k === 19) add("IDC", e.n, 1);
    if ([1, 8, 14].includes(k)) {
      add("LC", 2, 10);
      add("DAC", 2, 10);
    }
    if (k === 16) add("SC", 1, 1);
    if (e.w) add("Consola");
  }
  if (e.w || k === 7) add("IN", k === 21 ? 2 : 1);
  if ([6, 7, 21].includes(k)) add("OUT", k === 21 ? 1 : 8);
  add("Tierra", k === 20 ? 12 : 1);
  return out;
}
export const external: Record<string, string> = {
  PC: "RJ45",
  ISP: "SC",
  Cámara: "PoE",
  AP: "PoE",
  "Cámara 2": "PoE",
  "Cámara 3": "PoE",
  "Cámara 4": "PoE",
  "Cámara 5": "PoE",
  "Cámara 6": "PoE",
  Circuito: "OUT",
  "Circuito B": "OUT",
  Terminal: "Consola",
  Edificio: "Tierra",
};
export function allPorts(r: Rack) {
  return [
    ...r.items.flatMap(ports),
    ...Object.entries(external).map(([id, type]) => ({
      id,
      type,
      rate: ["RJ45", "PoE", "SC"].includes(type) ? 1 : 0,
    })),
  ];
}
export const owner = (r: Rack, a: string) =>
  r.items.find((i) => i.id === a.split("/")[0]);
export function label(r: Rack, a: string) {
  let p = owner(r, a);
  return p
    ? (p.label || E[p.k].name + " U" + p.y) + " · " + a.split("/")[1]
    : a;
}
export function check(r: Rack, a: string, b: string, c: Cable) {
  let list = allPorts(r),
    x = list.find((p) => p.id === a),
    y = list.find((p) => p.id === b);
  if (!x || !y || !(c in colors)) return "Puerto o medio desconocido.";
  if (a.split("/")[0] === b.split("/")[0])
    return "Bucle local. Elige otro dispositivo.";
  if (r.links.some((l) => [l.a, l.b].some((t) => t === a || t === b)))
    return "Puerto ocupado. Desconecta el cable anterior para evitar una doble asignación.";
  if (x.rate && y.rate && x.rate !== y.rate)
    return "Velocidad incompatible. Iguala los perfiles de ambos extremos.";
  if (c === "Alimentación") {
    if (x.type !== "OUT" || y.type !== "IN")
      return "Alimentación incorrecta. Conecta una salida OUT a una entrada IN.";
    let path = [b.split("/")[0]];
    for (const id of path) {
      if (id === a.split("/")[0])
        return "Circuito circular. Revisa el origen de energía.";
      for (const l of r.links)
        if (
          l.type === c &&
          l.a.startsWith(id + "/") &&
          !path.includes(l.b.split("/")[0])
        )
          path.push(l.b.split("/")[0]);
    }
    return "";
  }
  if (c === "PoE") {
    if (owner(r, a)?.k !== 1 || x.type !== "RJ45" || y.type !== "PoE")
      return "Conecta RJ45 del switch PoE a una cámara o AP compatible.";
    if (load(r, a) + 30 > 195)
      return "Presupuesto PoE insuficiente. Reparte los dispositivos entre switches.";
    return "";
  }
  if (
    c === "RJ45" &&
    [x.type, y.type].includes("IDC") &&
    [x.type, y.type].includes("RJ45")
  )
    return "";
  const t = c === "Uplink" ? "RJ45" : c;
  return x.type === t && y.type === t
    ? ""
    : "Medio incompatible. Usa dos puertos " +
        t +
        " del mismo perfil y comprueba los transceptores.";
}
export const load = (r: Rack, a: string) =>
  r.links.filter(
    (l) => l.type === "PoE" && l.a.split("/")[0] === a.split("/")[0],
  ).length * 30;
export const active = (r: Rack, a: string) => owner(r, a)?.on ?? true;
export function route(r: Rack, start = "PC", energy = false) {
  let todo: [string[], string][] = [[[start], start]],
    seen = new Set<string>();
  for (let [path, entry] of todo) {
    let id = path.at(-1)!;
    let panel = [0, 19].includes(owner(r, id)?.k ?? -1);
    let node = panel ? entry : id;
    if (seen.has(node) || !active(r, id)) continue;
    seen.add(node);
    const mate =
      panel && entry.includes("/")
        ? entry.includes("IDC")
          ? entry.replace("/IDC", "/RJ45")
          : entry.replace("/RJ45", "/IDC")
        : "";
    if (energy ? id.startsWith("Circuito") : id === "ISP") return path;
    for (let { a, b, type } of r.links) {
      if (
        energy
          ? type !== "Alimentación"
          : ["Alimentación", "Tierra", "Consola"].includes(type)
      )
        continue;
      let x = a.split("/")[0],
        y = b.split("/")[0];
      if (y === id && (!mate || b === mate)) todo.push([[...path, x], a]);
      else if (!energy && x === id && (!mate || a === mate))
        todo.push([[...path, y], b]);
    }
  }
  return [];
}
export function evaluation(r: Rack, need: number[] = []) {
  const t = totals(r),
    has = (k: number) => r.items.some((p) => p.k === k),
    powered = r.items.filter((p) => E[p.k].w || p.k === 7),
    data = r.links.filter(
      (l) => !["Tierra", "Alimentación", "Consola"].includes(l.type),
    ),
    ok = r.items.length > 0;
  const rules: ValidationRule[] = [];
  function add(title: string, max: number, test: boolean, why: string) {
    rules.push({ title, max, ok: ok && test, why });
  }
  add(
    "Selección de equipos",
    15,
    need.length
      ? need.every(
          (k, i) =>
            r.items.filter((x) => x.k === k).length >=
            need.slice(0, i + 1).filter((x) => x === k).length,
        )
      : r.items.some((p) => E[p.k].group === "Red") &&
          r.items.some((p) => E[p.k].group === "Cableado"),
    "Revisa el inventario del objetivo. En libre combina acceso y terminación para distribuir la red.",
  );
  add(
    "Distribución física",
    15,
    t.free >= r.size * 0.1 && !r.items.some((p) => fit(r, p)),
    t.free === 0
      ? "Sin espacio libre. Amplía el rack para permitir cambios."
      : "Reserva orientativa del 10 % para ampliar sin reinstalar equipos.",
  );
  add(
    "Cableado y organización",
    15,
    has(2) && data.length > 0,
    "Los cables sin guía pueden tensar conectores. Añade un organizador y conecta datos.",
  );
  const overloaded = r.items.some(
    (p) =>
      p.k === 6 &&
      powered
        .filter((i) => route(r, i.id, true).includes(p.id) && p.id !== i.id)
        .reduce((s, i) => s + E[i.k].w + load(r, i.id), 0) > 900,
  );
  add(
    "Energía",
    15,
    t.w <= r.w &&
      !overloaded &&
      powered.length > 0 &&
      powered.every((i) => route(r, i.id, true).length > 0),
    overloaded || t.w > r.w
      ? "Sobrecarga. Una protección podría cortar el servicio. Reparte cargas y verifica límites en W y VA."
      : "Hay cargas sin ruta activa. Traza desde el circuito hacia UPS, PDU y entradas IN para evitar cortes.",
  );
  add(
    "Compatibilidad",
    10,
    data.length > 0 &&
      data.every((l) => active(r, l.a) && active(r, l.b)) &&
      r.items
        .filter((p) => E[p.k].n > 0 && E[p.k].w > 0)
        .every((p) =>
          data.some((l) => [l.a, l.b].some((a) => a.startsWith(p.id + "/"))),
        ),
    "Hay equipos de red sin enlace de datos o con extremos apagados. Verifica medio, alimentación y estado de puertos.",
  );
  add(
    "Ventilación y estabilidad",
    10,
    !r.items.some(
      (p) => [6, 15].includes(p.k) && p.y > Math.max(2, r.size / 3),
    ) && t.free > 0,
    "Carga alta o rack lleno. Baja baterías y UPS para reducir vuelco y comprueba flujo de aire y paneles ciegos.",
  );
  add(
    "Puesta a tierra",
    10,
    r.ground,
    "Una unión sin verificar puede dejar diferencias de potencial. Solicita verificación profesional y regístrala en Ajustes.",
  );
  add(
    "Documentación",
    10,
    r.items.every((i) => i.label.trim()) && !!r.desc.trim(),
    "Sin etiquetas o descripción se dificulta localizar fallas. Identifica equipos y documenta el proyecto.",
  );
  return { rules, score: rules.reduce((s, x) => s + (x.ok ? x.max : 0), 0) };
}
export function template(index = 3) {
  let d = designs[index],
    r = empty(
      d.size,
      index < 2 ? "De pared" : index === 6 ? "Servidores" : "De piso",
    );
  r.desc = d.goal;
  r.name = d.name;
  r.ground = index !== 11;
  let y = d.size + 1;
  d.parts.forEach((k, i) => {
    y -= E[k].u;
    if (index !== 11 && k === 6)
      y =
        1 +
        (d.parts.slice(i + 1).includes(6) ? 3 : d.parts.includes(15) ? 4 : 0);
    if (k === 15) y = 1;
    if (index === 3) y = [18, 17, 16, 14, 13, 10, 5, 1][i];
    let p = device(k, y, "d" + i);
    p.label = ["PP", "SW", "ORG", "RTR", "FW", "SRV", "UPS", "PDU"][k] || "EQ";
    p.label += "-" + String(i + 1).padStart(2, "0");
    r.items.push(p);
  });
  function link(a: string, b: string, type: Cable, color = colors[type]) {
    if (!check(r, a, b, type)) r.links.push({ a, b, type, color });
  }
  const of = (k: number) => r.items.filter((i) => i.k === k);
  const sw = r.items.find((p) => [1, 8, 17, 18].includes(p.k)),
    panel = of(0)[0],
    ups = of(6),
    pdu = of(7)[0],
    ats = of(21)[0];
  if (sw && panel)
    seq(sw.k === 17 ? 7 : 8).forEach((i) =>
      link(
        panel.id + "/RJ45" + (i + 1),
        sw.id + "/RJ45" + (i + 1),
        "RJ45",
        i < 4 ? "#298bff" : i < 6 ? "#16cebd" : "#f4ac36",
      ),
    );

  if (sw && of(3)[0])
    link(of(3)[0].id + "/RJ451", sw.id + "/RJ45" + E[sw.k].n, "Uplink");
  if (of(3)[0] && of(4)[0])
    link(of(3)[0].id + "/RJ452", of(4)[0].id + "/RJ451", "RJ45");
  if (sw) {
    r.items
      .filter((i) => [5, 10, 11].includes(i.k))
      .forEach((p, j) =>
        link(sw.id + "/RJ45" + (12 + j), p.id + "/RJ451", "RJ45"),
      );
    if (index === 2) link(sw.id + "/RJ4519", "Cámara", "PoE");
  }
  if (of(9)[0] && of(14)[0])
    link(of(9)[0].id + "/LC1", of(14)[0].id + "/LC1", "LC");
  ups.forEach((u, i) => {
    link(i ? "Circuito B" : "Circuito", u.id + "/IN1", "Alimentación");
    if (ats) link(u.id + "/OUT1", ats.id + "/IN" + (i + 1), "Alimentación");
  });
  link(
    ats || ups.length ? (ats || ups[0]).id + "/OUT1" : "Circuito",
    pdu.id + "/IN1",
    "Alimentación",
  );
  r.items
    .filter((i) => E[i.k].w && ![6, 21].includes(i.k))
    .forEach((p, i) =>
      link(pdu.id + "/OUT" + (i + 1), p.id + "/IN1", "Alimentación"),
    );
  return r;
}
export function internetDemo() {
  const r = template(3),
    ont = device(16, 12, "ont");
  ont.label = "ONT-01";
  r.items.push(ont);
  r.name = "Oficina con Internet";
  for (const [a, b, type] of [
    ["PC", "d0/IDC1", "RJ45"],
    ["ISP", "ont/SC1", "SC"],
    ["ont/RJ451", "d4/RJ452", "RJ45"],
    ["d6/OUT6", "ont/IN1", "Alimentación"],
  ] as const) {
    if (!check(r, a, b, type))
      r.links.push({ a, b, type, color: colors[type] });
  }
  return r;
}
export function parse(raw: string): Rack {
  let r: Rack = JSON.parse(raw);
  function bad(): never {
    throw Error(
      "Archivo incompatible. Usa un proyecto JSON exportado desde RackLab.",
    );
  }
  if (
    typeof r.kind !== "string" ||
    !Object.hasOwn(formats, r.kind) ||
    !Number.isInteger(r.size) ||
    r.size < 1 ||
    r.size > 80 ||
    ![r.w, r.depth, r.kg].every((v) => Number.isFinite(v) && v > 0) ||
    ![r.name, r.desc, r.notes, r.date].every((s) => typeof s === "string") ||
    typeof r.ground !== "boolean" ||
    !Array.isArray(r.items) ||
    !Array.isArray(r.links)
  )
    bad();
  let out = { ...r, items: [] as RackPlacement[], links: [] as Rack["links"] };
  for (let p of r.items) {
    if (
      !Number.isInteger(p.k) ||
      !E[p.k] ||
      typeof p.label !== "string" ||
      typeof p.on !== "boolean" ||
      typeof p.id !== "string" ||
      !/^[\w-]+$/.test(p.id) ||
      Object.hasOwn(external, p.id) ||
      owner(out, p.id) ||
      fit(out, p)
    )
      bad();
    out.items.push(p);
  }
  for (let l of r.links) {
    if (
      typeof l.type !== "string" ||
      typeof l.color !== "string" ||
      !Object.hasOwn(colors, l.type) ||
      !/^#[a-f0-9]{6}$/i.test(l.color) ||
      check(out, l.a, l.b, l.type)
    )
      bad();
    out.links.push(l);
  }
  return out;
}
export function subnet(ip: string, p: number) {
  let a = ip.split(".");
  if (
    a.length !== 4 ||
    a.some((x) => !/^\d{1,3}$/.test(x) || +x > 255) ||
    !Number.isInteger(p) ||
    p < 0 ||
    p > 32
  )
    return null;
  let n = a.reduce((s, x) => s * 256 + Number(x), 0),
    block = 2 ** (32 - p),
    net = Math.floor(n / block) * block,
    end = net + block - 1;
  let fmt = (x: number) =>
    seq(4)
      .map((i) => (x >>> (24 - 8 * i)) & 255)
      .join(".");
  return {
    Red: fmt(net),
    Máscara: fmt(2 ** 32 - block),
    Broadcast: p >= 31 ? "No aplica" : fmt(end),
    Primero: fmt(net + Number(p < 31)),
    Último: fmt(end - Number(p < 31)),
    Hosts: p >= 31 ? block : block - 2,
    Binario: n.toString(2).padStart(32, "0").match(/.{8}/g)?.join("."),
  };
}
export const grade = (answers: string[], key: string[]) =>
  Math.round(
    (100 * key.filter((v, i) => v === answers[i]).length) / key.length,
  );
