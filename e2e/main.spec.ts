import { test, expect } from "@playwright/test";
test("simulador · arrastrar, guardar, recargar, exportar", async ({
  page: p,
}) => {
  await p.goto("/");
  await p.locator(".rack").waitFor();
  await p.screenshot({ path: "../../work/desktop.png" });
  await p.getByTitle("Más opciones").click();
  await p.getByText("Nuevo gabinete", { exact: true }).click();
  await p.getByText("Crear gabinete").click();
  await expect(p.locator(".slot")).toHaveCount(42);
  let a = (await p.locator(".part").first().boundingBox())!,
    b = (await p.locator(".slot").first().boundingBox())!;
  await p.mouse.move(a.x + 55, a.y + 25);
  await p.mouse.down();
  await p.mouse.move(b.x + 90, b.y + 10, { steps: 20 });
  await p.mouse.up();
  await p.waitForTimeout(120);
  await expect(p.locator(".placed")).toHaveCount(1);
  await p.getByText("Guardar proyecto", { exact: true }).click();
  await p.getByText("Guardar", { exact: true }).click();
  await p.reload();
  await expect(p.locator(".placed")).toHaveCount(1);
  await p.getByTitle("Más opciones").click();
  for (let name of ["Exportar JSON", "Exportar vista PNG"]) {
    const [d] = await Promise.all([
      p.waitForEvent("download", { timeout: 9000 }),
      p.getByText(name).click(),
    ]);
    expect(await d.failure()).toBeNull();
  }
  await p.goto("/#proyectos");
  await expect(p.getByText("Cargar proyecto")).toBeVisible();
});
test("conectar y desconectar", async ({ page: p }) => {
  await p.goto("/#conexiones");
  let selects = p.locator("select");
  await selects.first().selectOption("PC");
  await selects.last().selectOption("d2/RJ4515");
  await p.getByText("Conectar", { exact: true }).click();
  await expect(p.getByText("Conexión registrada")).toBeVisible();
  await p.getByTitle("Desconectar").last().click();
});
test("cable, diagnóstico, evaluación, progreso", async ({ page: p }) => {
  await p.goto("/#cableado");
  for (let i = 0; i < 8; i++) {
    let pins = p.locator(".pin button"),
      labels = await pins.allTextContents(),
      j = labels.findIndex(
        (x) =>
          x.slice(1) ===
          [
            "Blanco/naranja",
            "Naranja",
            "Blanco/verde",
            "Azul",
            "Blanco/azul",
            "Verde",
            "Blanco/marrón",
            "Marrón",
          ][i],
      );
    if (i !== j) {
      await pins.nth(i).click();
      await pins.nth(j).click();
    }
  }
  await p.getByText("Probar terminación").click();
  await expect(p.getByText(/Terminación correcta/)).toBeVisible();
  await p.goto("/#diagnostico");
  await p.locator("select").last().selectOption("0");
  await p.getByText("Aplicar corrección").click();
  await expect(p.getByText(/Caso resuelto/)).toBeVisible();
  await p.goto("/#quiz");
  await p.locator("select").last().selectOption("Cableado");
  await p.getByText("Comenzar").click();
  for (let i = 0; i < 10; i++) {
    await p.locator(".answer").first().click();
    await p
      .getByText(i === 9 ? "Finalizar" : "Siguiente", { exact: true })
      .click();
  }
  await p.goto("/#progreso");
  await p.reload();
  await expect(p.getByText(/Resuelto · PC/)).toBeVisible();
});
test("navegación móvil y recursos", async ({ page: p }) => {
  let errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.setViewportSize({ width: 390, height: 844 });
  for (let k of [
    "gabinete",
    "curso",
    "catalogo",
    "galeria",
    "disenos",
    "conexiones",
    "cableado",
    "edificio",
    "ejercicios",
    "quiz",
    "calculadoras",
    "diagnostico",
    "informe",
    "material",
    "tarjetas",
    "glosario",
    "inicio",
  ]) {
    await p.goto("/#" + k);
    await p.waitForTimeout(220);
    await expect(p.locator("h1").first()).toBeVisible();
    if (k === "gabinete") await p.screenshot({ path: "../../work/mobile.png" });
    expect
      .soft(await p.evaluate(() => document.documentElement.scrollWidth), k)
      .toBeLessThanOrEqual(390);
  }
  expect(errors).toEqual([]);
});
test("mover servidor 2U, deshacer, rehacer e importar archivo", async ({
  page: p,
}) => {
  await p.goto("/");
  let server = p
    .locator(".placed")
    .filter({ has: p.locator('[aria-label^="Servidor 2U"]') });
  let a = (await server.boundingBox())!,
    b = (await p.getByLabel("U 7", { exact: true }).boundingBox())!;
  await p.mouse.move(a.x + 30, a.y + 30);
  await p.mouse.down();
  await p.mouse.move(b.x + 100, b.y + 18, { steps: 18 });
  await p.mouse.up();
  await p.waitForTimeout(120);
  await expect(p.locator('.placed .hardware[aria-label*="U7 ·"]')).toHaveCount(
    1,
  );
  await p.keyboard.press("Control+z");
  await expect(p.locator('.placed .hardware[aria-label*="U10 ·"]')).toHaveCount(
    1,
  );
  await p.keyboard.press("Control+y");
  await expect(p.locator('.placed .hardware[aria-label*="U7 ·"]')).toHaveCount(
    1,
  );
  await p.getByTitle("Más opciones").click();
  let [download] = await Promise.all([
    p.waitForEvent("download"),
    p.getByText("Exportar JSON").click(),
  ]);
  await p.getByText("Vaciar gabinete").click();
  await expect(p.locator(".placed")).toHaveCount(0);
  await p.getByTitle("Más opciones").click();
  await p.locator("input[type=file]").setInputFiles(await download.path());
  await expect(p.locator(".placed")).toHaveCount(8);
  await p.getByText("Evaluar montaje").click();
  await expect(p.getByText("Evaluación · 100/100")).toBeVisible();
});
test("catálogo, curso, navegación con tema claro y en tableta", async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 1024, height: 768 });
  await p.goto("/#catalogo/1");
  await p.getByTitle("Cambiar tema").click();
  await expect(p.getByText(/Switch PoE 24P/).first()).toBeVisible();
  await p.getByText(/Mini quiz/).click();
  await p.locator(".answer").first().click();
  await p.goto("/#curso/17");
  await p.getByText("Completar y continuar").click();
  await p.goto("/#gabinete");
  await p.locator(".rack").waitFor();
  await expect(p.locator(".light")).toHaveCount(1);
  await p.screenshot({ path: "../../work/tablet.png" });
  await p.goto("/#conexiones");
  await p.getByText("Recorrido del PC").click();
  await p.getByText("Cargar ejemplo PC → ISP").click();
  await expect(p.getByText(/PC → Patch panel/)).toBeVisible();
});
