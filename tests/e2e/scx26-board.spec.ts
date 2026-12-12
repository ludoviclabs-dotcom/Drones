import AxeBuilder from "@axe-core/playwright";
import { expect, test, type ConsoleMessage, type Page } from "@playwright/test";

/**
 * Planche SCX26 — version statique interactive, un repère de bout en bout.
 *
 * La planche est documentaire : pas de scène 3D à ce stade. Le repère posé sur
 * le visuel et le bouton de la liste ouvrent la même fiche `pont-hangar`, et
 * la sélection vit dans l'adresse (`?repere=`).
 */

const ROUTE = "/hud/scx26";
const DEEP_LINK = `${ROUTE}?repere=pont-hangar`;
const TITLE = "SCX26 — Le navire comme plateforme de drones";
const ATTRIBUTION = "Concept Naval Group · Reconstruction non officielle Panoplie";

const experience = (page: Page) => page.locator("#scx26-experience");
const visual = (page: Page) => page.locator("[data-scx26-visual]");
const marker = (page: Page) =>
  page.locator('button[data-scx26-marker="pont-hangar"]');
const listButton = (page: Page) =>
  page.locator('button[data-repere="pont-hangar"]');
const fiche = (page: Page) => page.locator("#fiche-pont-hangar");
const overview = (page: Page) => page.locator("[data-scx26-overview]");

function isLocalVercelTelemetry(message: ConsoleMessage) {
  const url = message.location().url;
  return (
    message.type() === "error" &&
    (url.includes("/_vercel/insights/") ||
      url.includes("/_vercel/speed-insights/"))
  );
}

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" && !isLocalVercelTelemetry(message)) {
      errors.push(message.text());
    }
  });
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}

/** Ouvre la planche et attend que React ait pris la main sur les boutons. */
async function open(page: Page, url: string = ROUTE) {
  await page.goto(url);
  await page.waitForFunction(() => {
    const button = document.querySelector('button[data-repere="pont-hangar"]');
    return (
      button !== null &&
      Object.keys(button).some((key) => key.startsWith("__reactProps"))
    );
  });
}

async function expectOpen(page: Page) {
  await expect(fiche(page)).toBeVisible();
  await expect(overview(page)).toBeHidden();
  await expect(listButton(page)).toHaveAttribute("aria-expanded", "true");
  await expect(marker(page)).toHaveAttribute("aria-expanded", "true");
  await expect(experience(page)).toHaveAttribute("data-scx26-repere", "pont-hangar");
}

async function expectClosed(page: Page) {
  await expect(fiche(page)).toBeHidden();
  await expect(overview(page)).toBeVisible();
  await expect(listButton(page)).toHaveAttribute("aria-expanded", "false");
  await expect(marker(page)).toHaveAttribute("aria-expanded", "false");
  await expect(experience(page)).toHaveAttribute("data-scx26-repere", "none");
}

async function expectNoSeriousViolation(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(
    results.violations
      .filter(
        (violation) =>
          violation.impact === "serious" || violation.impact === "critical",
      )
      .map((violation) => `${violation.id} : ${violation.help}`),
  ).toEqual([]);
}

test.describe("Planche SCX26 — repère « Pont et hangar »", () => {
  test("se rend côté serveur avec son en-tête et la fiche dans le HTML", async ({
    page,
    request,
  }) => {
    const response = await request.get(ROUTE);
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(html).toContain(TITLE);
    expect(html).toContain(ATTRIBUTION);
    expect(html).toContain("BreadcrumbList");
    expect(html).toContain("Ce qui reste à confirmer");

    await open(page);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(TITLE);
    await expect(page.getByText(ATTRIBUTION)).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      /\/hud\/scx26$/,
    );
    await expect(
      page.getByRole("navigation", { name: "Fil d’Ariane" }).getByRole("link", {
        name: "Planches techniques",
      }),
    ).toHaveAttribute("href", "/hud");
  });

  test("s’ouvre sur la vue d’ensemble, sans thème vide ni lien de référence inventé", async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await open(page);
    await expectClosed(page);

    // Le visuel est une vraie image chargée, décrite, et le repère y est posé.
    await expect(visual(page)).toHaveAttribute("data-scx26-visual", "image");
    const image = visual(page).locator("img");
    await expect(image).toHaveAttribute("alt", /trois-quarts arrière/);
    await expect
      .poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0);
    await expect(marker(page)).toBeVisible();

    // Une fiche inactive est retirée de l'affichage, pas rendue transparente.
    await expect(fiche(page)).toHaveCSS("display", "none");

    for (const name of ["Surface", "Sous-marin", "Vue statique", "Recentrer"]) {
      await expect(page.getByRole("button", { name })).toHaveCount(0);
    }
    await expect(page.getByText("Voir le visuel de référence")).toHaveCount(0);
    await expect(page.locator("canvas")).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test("le repère du visuel et le bouton de la liste pilotent la même fiche", async ({
    page,
  }) => {
    await open(page);

    await listButton(page).click();
    await expectOpen(page);
    await expect(page).toHaveURL(/\/hud\/scx26\?repere=pont-hangar$/);

    const article = fiche(page);
    await expect(article.getByRole("heading", { level: 3 })).toContainText(
      "Pont et hangar",
    );
    await expect(article).toContainText("Air · Architecture embarquée");
    await expect(
      article.getByRole("heading", { name: "Ce que montre la reconstruction" }),
    ).toBeVisible();
    await expect(
      article.getByRole("heading", { name: "Ce qui reste à confirmer" }),
    ).toBeVisible();
    await expect(
      article.getByRole("heading", { name: "Source et méthode" }),
    ).toBeVisible();
    // Les limites sont lisibles d'emblée, hors de tout volet repliable.
    await expect(article.locator("[data-scx26-limits]")).toBeVisible();
    await expect(article.locator("details")).toHaveCount(0);
    await expect(article).toContainText(
      "Reconstruction non officielle Panoplie · Maquette du 18 novembre 2026",
    );

    // Le repère du visuel referme la fiche ouverte depuis la liste…
    await marker(page).click();
    await expectClosed(page);
    await expect(page).toHaveURL(/\/hud\/scx26$/);

    // … et la rouvre ; Échap revient à la vue d'ensemble.
    await marker(page).click();
    await expectOpen(page);
    await page.keyboard.press("Escape");
    await expectClosed(page);
  });

  test("se parcourt au clavier, du visuel à la liste", async ({ page }) => {
    await open(page);

    await marker(page).focus();
    await page.keyboard.press("Tab");
    await expect(listButton(page)).toBeFocused();

    await page.keyboard.press("Enter");
    await expectOpen(page);
    // Le focus ne saute pas : la fiche suit le bouton dans l'ordre de lecture.
    await expect(listButton(page)).toBeFocused();

    await page.keyboard.press("Space");
    await expectClosed(page);

    await page.keyboard.press("Shift+Tab");
    await expect(marker(page)).toBeFocused();
    await page.keyboard.press("Space");
    await expectOpen(page);
  });

  test("un lien direct ouvre la fiche ; une valeur inconnue revient à la vue d’ensemble", async ({
    page,
  }) => {
    const errors = collectErrors(page);

    await open(page, DEEP_LINK);
    await expectOpen(page);

    await open(page, `${ROUTE}?repere=inconnu`);
    await expectClosed(page);
    // La sélection suivante remplace la valeur inconnue dans l'adresse.
    await listButton(page).click();
    await expectOpen(page);
    await expect(page).toHaveURL(/\/hud\/scx26\?repere=pont-hangar$/);

    // Précédent / Suivant du navigateur : la planche suit l'adresse.
    await open(page, ROUTE);
    await page.evaluate(() =>
      window.history.pushState(null, "", "?repere=pont-hangar"),
    );
    await page.goBack();
    await expectClosed(page);
    await page.goForward();
    await expectOpen(page);

    expect(errors).toEqual([]);
  });

  test("la fiche entre en fondu de 180 ms, sans déplacement", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await open(page);
    await listButton(page).click();

    const article = fiche(page);
    await expect(article).toHaveCSS("animation-name", "scx26-fiche-in");
    await expect(article).toHaveCSS("animation-duration", "0.18s");
    await expect(article).toHaveCSS("transform", "none");
    await expect(article).toHaveCSS("opacity", "1");
  });

  test("en mouvement réduit, la fiche s’affiche sans animation", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page);
    await listButton(page).click();

    const article = fiche(page);
    await expect(article).toBeVisible();
    await expect(article).toHaveCSS("animation-name", "none");
    await expect(article).toHaveCSS("opacity", "1");
  });

  test("sur ordinateur, le visuel est à gauche et la fiche à droite", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await open(page, DEEP_LINK);
    await expectOpen(page);

    const visualBox = (await visual(page).boundingBox())!;
    const ficheBox = (await fiche(page).boundingBox())!;
    expect(ficheBox.x).toBeGreaterThanOrEqual(visualBox.x + visualBox.width);
  });

  test("sur mobile, visuel puis fiche dans le fil de la page, sans panneau superposé", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await open(page);

    await marker(page).click();
    await expectOpen(page);

    const visualBox = (await visual(page).boundingBox())!;
    const listBox = (await listButton(page).boundingBox())!;
    const ficheBox = (await fiche(page).boundingBox())!;
    expect(listBox.y).toBeGreaterThanOrEqual(visualBox.y + visualBox.height);
    expect(ficheBox.y).toBeGreaterThanOrEqual(listBox.y + listBox.height);
    await expect(fiche(page)).toHaveCSS("position", "static");

    // Le repère tient dans le visuel et offre une cible tactile de 44 px.
    const markerBox = (await marker(page).boundingBox())!;
    expect(markerBox.height).toBeGreaterThanOrEqual(44);
    expect(markerBox.x).toBeGreaterThanOrEqual(visualBox.x);
    expect(markerBox.x + markerBox.width).toBeLessThanOrEqual(
      visualBox.x + visualBox.width,
    );

    // Aucun débordement horizontal de la page.
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      ),
    ).toBeLessThanOrEqual(0);
  });

  test("sans WebGL, la fiche reste accessible", async ({ page }) => {
    const errors = collectErrors(page);
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
        configurable: true,
        value(this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
          if (/webgl/i.test(type)) return null;
          return Reflect.apply(original, this, [type, ...rest]);
        },
      });
    });
    await open(page);
    await listButton(page).click();
    await expectOpen(page);
    await expect(fiche(page)).toContainText("Ce qui reste à confirmer");
    expect(errors).toEqual([]);
  });

  test("ne présente aucune violation d’accessibilité sérieuse, fiche fermée puis ouverte", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page);
    await expectNoSeriousViolation(page);
    await listButton(page).click();
    await expectOpen(page);
    await expectNoSeriousViolation(page);
  });
});

test.describe("Planche SCX26 — sans JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("la fiche est affichée d’emblée, les limites comprises", async ({ page }) => {
    await page.goto(ROUTE);
    await expect(fiche(page)).toBeVisible();
    await expect(fiche(page).locator("[data-scx26-limits]")).toBeVisible();
    await expect(overview(page)).toBeHidden();
  });
});
