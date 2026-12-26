import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { BD_DIVISIONS, districtsOf } from "./bd-areas";

describe("BD_DIVISIONS", () => {
  it("has the 8 divisions and 64 districts", () => {
    expect(BD_DIVISIONS).toHaveLength(8);
    expect(BD_DIVISIONS.flatMap((d) => d.districts)).toHaveLength(64);
  });

  it("has unique division keys and unique district keys inside a division", () => {
    expect(new Set(BD_DIVISIONS.map((d) => d.key)).size).toBe(8);
    for (const d of BD_DIVISIONS) expect(new Set(d.districts.map((x) => x.key)).size).toBe(d.districts.length);
  });

  it("returns the districts of a division and nothing for an unknown one", () => {
    expect(districtsOf("dhaka").some((d) => d.key === "gazipur")).toBe(true);
    expect(districtsOf("atlantis")).toEqual([]);
  });

  // Drift guard: runs when the sibling backend repo is checked out next to this one.
  const source = path.resolve(process.cwd(), "../backend/src/modules/tenancy/bd-areas.json");
  it.skipIf(!existsSync(source))("matches the backend list it was copied from", () => {
    const json = JSON.parse(readFileSync(source, "utf8")) as {
      divisions: { key: string; districts: { key: string }[] }[];
    };
    expect(BD_DIVISIONS.map((d) => [d.key, d.districts.map((x) => x.key)])).toEqual(
      json.divisions.map((d) => [d.key, d.districts.map((x) => x.key)]),
    );
  });
});
