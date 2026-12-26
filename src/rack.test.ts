import { test, expect } from "vitest";
import {
  template,
  fit,
  device,
  empty,
  check,
  totals,
  parse,
  grade,
  subnet,
  evaluation,
  route,
  load,
} from "./engine";
import { designs } from "./model";
import { questions } from "./Quiz";
test("altura y ocupación", () => {
  expect(totals(template()).u).toBe(11);
  expect(fit(empty(4), device(15, 2))).toMatch(/Fuera/);
});
test("superposición", () =>
  expect(fit(template(), device(1, 11))).toMatch(/Superposición/));
test("movimiento propio", () => {
  let r = template();
  expect(fit(r, { ...r.items[5], y: 9 })).toBe("");
});
test("límites de carga y fondo", () => {
  expect(fit(empty(12, "De pared"), device(5, 1))).toMatch(/Fondo/);
  expect(fit({ ...empty(), kg: 1 }, device(5, 1))).toMatch(/Carga/);
});
test("medios y puertos ocupados", () => {
  let r = template();
  expect(check(r, "PC", "d2/RJ451", "RJ45")).toMatch(/ocupado/);
  expect(check(r, "PC", "ISP", "RJ45")).toMatch(/incompatible/);
  expect(check(r, "PC", "d2/RJ4511", "RJ45")).toBe("");
});
test("ruta eléctrica", () => {
  let r = template();
  expect(route(r, "d2", true)).toEqual(["d2", "d6", "d7", "Circuito"]);
  expect(check(r, "d6/OUT8", "d7/IN1", "Alimentación")).toBeTruthy();
});
test("presupuesto PoE", () => {
  let r = template();
  r.links = Array.from({ length: 6 }, (_, i) => ({
    type: "PoE",
    color: "#000000",
    a: "d2/RJ45" + (i + 1),
    b: "pd" + i,
  }));
  expect(load(r, "d2")).toBe(180);
  expect(check(r, "d2/RJ457", "AP", "PoE")).toMatch(/insuficiente/);
});
test("prefijos y bordes", () => {
  expect(subnet("192.168.1.70", 26)).toMatchObject({
    Red: "192.168.1.64",
    Broadcast: "192.168.1.127",
    Hosts: 62,
  });
  expect(subnet("1.2.3.4", 31)?.Hosts).toBe(2);
  expect(subnet("1.2.3.4", 32)?.Hosts).toBe(1);
  expect(subnet("256.1.1.2", 24)).toBeNull();
});
test("banco y calificación", () => {
  expect(grade(["a", "x"], ["a", "b"])).toBe(50);
  expect(new Set(questions.map((q) => q.q)).size).toBeGreaterThanOrEqual(200);
  for (let q of questions)
    expect(new Set(q.choices).size).toBe(q.choices.length);
});
test("evaluación", () => {
  expect(evaluation(empty()).score).toBe(0);
  expect(evaluation(template()).score).toBe(100);
  expect(evaluation(template(11)).score).toBeLessThan(100);
});
test("importación rechaza posiciones imposibles", () => {
  let r = template();
  r.items[0].y = 100;
  expect(() => parse(JSON.stringify(r))).toThrow();
});
designs.forEach((d, i) =>
  test("JSON · " + d.name, () => {
    let r = template(i);
    expect(parse(JSON.stringify(r))).toEqual(r);
  }),
);
import { internetDemo } from "./engine";
test("trazado de extremo a extremo con continuidad real del panel", () => {
  let r = internetDemo();
  expect(route(r)).toEqual(["PC", "d0", "d2", "d3", "d4", "ont", "ISP"]);
  expect(parse(JSON.stringify(r))).toEqual(r);
  r.links = r.links.filter((l) => l.a !== "d0/RJ451");
  expect(route(r)).toEqual([]);
});
test("saturación PoE con terminales disponibles", () => {
  let r = template();
  for (let [i, b] of [
    "Cámara",
    "AP",
    "Cámara 2",
    "Cámara 3",
    "Cámara 4",
    "Cámara 5",
  ].entries()) {
    let a = "d2/RJ45" + (16 + i);
    expect(check(r, a, b, "PoE")).toBe("");
    r.links.push({ a, b, type: "PoE", color: "#ffffff" });
  }
  expect(check(r, "d2/RJ4522", "Cámara 6", "PoE")).toMatch(/insuficiente/);
});
