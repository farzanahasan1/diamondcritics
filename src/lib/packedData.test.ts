import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { pack } from "../../scripts/pack-data.mjs";
import { scramble, unpack } from "./packedData";
import PACK from "@/data/data-pack.json";

const ROOT = path.resolve(__dirname, "../..");
const FILES = (PACK as unknown as { f: Record<string, [string, number]> }).f;

describe("packed calculator data", () => {
  it("scramble undoes itself for every length", () => {
    for (const n of [0, 1, 2, 3, 4, 5, 7, 8, 1001]) {
      const a = Uint8Array.from({ length: n }, (_, i) => (i * 37) & 255);
      expect(Array.from(scramble(scramble(a.slice(), 123456789), 123456789))).toEqual(Array.from(a));
    }
  });

  it("every packed file unpacks to exactly the private original", async () => {
    const names = Object.keys(FILES);
    expect(names.length).toBeGreaterThan(40);
    for (const name of names) {
      const [file, key] = FILES[name];
      const original = JSON.parse(fs.readFileSync(path.join(ROOT, "data-private", `${name}.json`), "utf8"));
      const bin = new Uint8Array(fs.readFileSync(path.join(ROOT, "public/d", file)));
      expect(await unpack(bin, key), name).toEqual(original);
    }
  });

  it("packed bytes are not readable JSON", () => {
    const [file] = FILES["natural-stones-round"];
    const head = fs.readFileSync(path.join(ROOT, "public/d", file)).subarray(0, 64).toString("latin1");
    expect(head).not.toMatch(/^\[\[|\{"/);
    expect(head).not.toMatch(/\d{7,9},/);
  });

  it("build script and browser code agree", async () => {
    const json = JSON.stringify({ a: [1, 2, 3], b: "x".repeat(999) });
    expect(await unpack(pack(json, 42), 42)).toEqual(JSON.parse(json));
  });

  it("private-only files are never packed", () => {
    expect(FILES["rapi-prices"]).toBeUndefined();
  });
});
