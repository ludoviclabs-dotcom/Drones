import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { hudBoardBySlug } from "@/data/hud/boards";
import {
  SCX26_BOARD,
  SCX26_REPERES,
  SCX26_REPERE_IDS,
  SCX26_THEMES,
  SCX26_VISUAL,
  repereFromSearch,
  scx26FicheId,
  scx26RepereById,
  searchWithRepere,
} from "@/data/hud/scx26";

const ROOT = process.cwd();

describe("planche SCX26 — données", () => {
  it("est référencée au registre et sa page porte l’attribution", () => {
    const board = hudBoardBySlug("scx26");
    expect(board?.href).toBe("/hud/scx26");
    const page = join(ROOT, "src/app/hud/scx26/page.tsx");
    expect(existsSync(page)).toBe(true);
    const source = readFileSync(page, "utf8");
    expect(source).toContain("SCX26_BOARD.attribution");
    expect(SCX26_BOARD.attribution).toBe(
      "Concept Naval Group · Reconstruction non officielle Panoplie",
    );
  });

  it("décrit chaque repère déclaré, une seule fois", () => {
    expect(SCX26_REPERES.map((repere) => repere.id)).toEqual([...SCX26_REPERE_IDS]);
    const numbers = SCX26_REPERES.map((repere) => repere.number);
    expect(new Set(numbers).size).toBe(numbers.length);
  });

  it.each(SCX26_REPERES)("$id a une fiche complète", (repere) => {
    for (const field of [
      repere.title,
      repere.section,
      repere.shortLabel,
      repere.intro,
      repere.reconstruction,
      repere.limits,
      repere.source,
    ]) {
      expect(field.trim().length).toBeGreaterThan(0);
    }
    expect(SCX26_THEMES[repere.theme]).toBeTruthy();
    expect(scx26RepereById(repere.id)).toBe(repere);
    expect(scx26FicheId(repere.id)).toBe(`fiche-${repere.id}`);
  });

  it.each(SCX26_REPERES)("$id reste dans le cadre du visuel", (repere) => {
    for (const value of [repere.marker.x, repere.marker.y]) {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(100);
    }
  });

  it.each(SCX26_REPERES)(
    "$id ne cite un visuel de référence que s’il est renseigné en entier",
    (repere) => {
      if (repere.reference === null) return;
      expect(repere.reference.href.trim().length).toBeGreaterThan(0);
      expect(repere.reference.caption.trim().length).toBeGreaterThan(0);
    },
  );

  it("n’annonce un visuel que s’il existe dans public/", () => {
    if (SCX26_VISUAL === null) return;
    expect(existsSync(join(ROOT, "public", SCX26_VISUAL.src))).toBe(true);
    expect(SCX26_VISUAL.alt.length).toBeGreaterThan(20);
  });
});

describe("planche SCX26 — lien direct", () => {
  it("lit le repère demandé par l’adresse", () => {
    expect(repereFromSearch("?repere=pont-hangar")).toBe("pont-hangar");
    expect(repereFromSearch("?vue=arriere&repere=pont-hangar")).toBe("pont-hangar");
  });

  it("ignore une valeur absente, vide ou inconnue", () => {
    expect(repereFromSearch("")).toBeNull();
    expect(repereFromSearch("?repere=")).toBeNull();
    expect(repereFromSearch("?repere=inconnu")).toBeNull();
    expect(repereFromSearch("?repere=PONT-HANGAR")).toBeNull();
    expect(repereFromSearch("?repere=__proto__")).toBeNull();
    expect(scx26RepereById(null)).toBeUndefined();
  });

  it("écrit la sélection sans toucher aux autres paramètres", () => {
    expect(searchWithRepere("", "pont-hangar")).toBe("?repere=pont-hangar");
    expect(searchWithRepere("?vue=arriere", "pont-hangar")).toBe(
      "?vue=arriere&repere=pont-hangar",
    );
    expect(searchWithRepere("?repere=pont-hangar", null)).toBe("");
    expect(searchWithRepere("?repere=inconnu&vue=arriere", null)).toBe("?vue=arriere");
  });
});
