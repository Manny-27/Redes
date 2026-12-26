import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Boxes,
  LayoutDashboard,
  BookOpen,
  Server,
  Cable,
  Network,
  Building2,
  Calculator,
  Stethoscope,
  ListChecks,
  GraduationCap,
  Layers,
  BookA,
  ChartNoAxesCombined,
  LibraryBig,
  Images,
  PanelsTopLeft,
  Search,
  Sun,
  Moon,
  Menu,
  FolderOpen,
  ChevronRight,
  PanelLeft,
  Box,
  Command,
  X,
} from "lucide-react";
import "@fontsource-variable/inter";
import "@xyflow/react/dist/style.css";
import "./style.css";
import { useLab, go } from "./store";
import { catalog } from "./model";
import { Studio } from "./Studio";
import { Connections } from "./Connections";
import { Study } from "./Study";
import { lessons, terms } from "./content";
export const nav = [
  ["inicio", "Panel de inicio", LayoutDashboard, "Academia"],
  ["curso", "Fundamentos", BookOpen],
  ["catalogo", "Componentes", Boxes],
  ["gabinete", "Gabinete", Server, "Simuladores"],
  ["conexiones", "Conexiones", Cable],
  ["cableado", "Cableado", Network],
  ["edificio", "MDF e IDF", Building2],
  ["diagnostico", "Diagnóstico", Stethoscope],
  ["disenos", "Diseños", PanelsTopLeft, "Recursos"],
  ["galeria", "Galería", Images],
  ["calculadoras", "Calculadoras", Calculator],
  ["glosario", "Glosario", BookA],
  ["material", "Material de estudio", LibraryBig],
  ["ejercicios", "Ejercicios", ListChecks, "Evaluación"],
  ["quiz", "Quiz y exámenes", GraduationCap],
  ["tarjetas", "Flashcards", Layers],
  ["progreso", "Mi progreso", ChartNoAxesCombined],
  ["proyectos", "Mis proyectos", FolderOpen],
] as const;
function App() {
  const { light, last } = useLab(),
    [hash, H] = useState(location.hash.slice(1) || last),
    [menu, M] = useState(false),
    [q, Q] = useState(""),
    [search, S] = useState(false);
  let [id, arg] = hash.split("/"),
    idx = nav.findIndex((n) => n[0] === id);
  if (idx < 0) {
    idx = 0;
    if (id !== "informe") id = "inicio";
  }
  useEffect(() => {
    function change() {
      let h = location.hash.slice(1) || "inicio";
      H(h);
      M(false);
      S(false);
      window.scrollTo(0, 0);
      if (!/^(inicio|progreso)/.test(h)) useLab.setState({ last: h });
    }
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") {
        S(false);
        M(false);
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        S(true);
      }
    }
    window.addEventListener("hashchange", change);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("hashchange", change);
      window.removeEventListener("keydown", key);
    };
  }, []);
  const group = nav
    .slice(0, idx + 1)
    .filter((n) => n[3])
    .at(-1)?.[3];
  return (
    <div className={"app " + (light ? "light " : "") + (menu ? "toggle" : "")}>
      <aside>
        <div className="brand">
          <span className="logo">
            <Layers size={25} />
          </span>
          RackLab <b>PRO</b>
        </div>
        <nav>
          {nav.map(([k, t, I, g]) => (
            <React.Fragment key={k}>
              {g && <small>{g}</small>}
              <a
                href={"#" + k}
                className={id === k ? "current" : ""}
                onClick={() => M(false)}
              >
                <I />
                {t}
              </a>
            </React.Fragment>
          ))}
        </nav>
        <a className="profile" href="#progreso">
          <strong>RL</strong>
          <div>
            Mi progreso<em>Perfil local</em>
          </div>
          <ChevronRight />
        </a>
      </aside>
      {menu && <div className="shade" onClick={() => M(false)} />}
      <main>
        <header>
          <button aria-label="Navegación" onClick={() => M(!menu)}>
            <PanelLeft className="desktop" />
            <Menu className="mobile" />
          </button>
          <span className="crumb">
            {group} <ChevronRight size={14} />
          </span>
          {nav[idx][1]}
          <div className="grow" />
          <button className="searchbar" onClick={() => S(true)}>
            <Search /> <span>Buscar en RackLab</span>
            <kbd>Ctrl K</kbd>
          </button>
          <button
            title="Cambiar tema"
            onClick={() => useLab.setState({ light: !light })}
          >
            {light ? <Moon /> : <Sun />}
          </button>
          <a className="folder" href="#proyectos" title="Mis proyectos">
            <FolderOpen />
          </a>
        </header>
        {id === "gabinete" ? (
          <Studio key={hash} mode={arg} />
        ) : id === "conexiones" ? (
          <Connections />
        ) : (
          <Study key={hash} id={id} arg={arg} />
        )}
      </main>
      {search && (
        <div className="mask" onMouseDown={() => S(false)}>
          <section className="dialog" onMouseDown={(e) => e.stopPropagation()}>
            <div className="row">
              <Search />
              <input
                className="grow"
                autoFocus
                placeholder="Buscar secciones, lecciones y términos"
                value={q}
                onChange={(e) => Q(e.target.value)}
              />
              <button onClick={() => S(false)}>
                <X />
              </button>
            </div>
            {[
              ...nav.map((n) => [n[1], n[0]]),
              ...lessons.map((l, i) => [l.title, "curso/" + i]),
              ...catalog.map((e, i) => [e.name, "catalogo/" + i]),
              ...terms.map((t, i) => [t[0], "glosario/" + i]),
            ]
              .filter(([t]) => t.toLowerCase().includes(q.toLowerCase()))
              .slice(0, 20)
              .map(([t, k]) => (
                <button
                  className="result"
                  key={k}
                  onClick={() => {
                    go(k);
                    S(false);
                  }}
                >
                  <Box />
                  {t}
                </button>
              ))}
            <p>Prueba con «VLAN», «Switch» o «Cableado».</p>
          </section>
        </div>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
