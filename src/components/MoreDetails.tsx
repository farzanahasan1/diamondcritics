"use client";
// "More details" panel for natural diamonds: fluorescence, polish, symmetry, depth %, table % and ratio.
// Collapsed by default. Each detail shows its own price effect for this exact pick, measured from real stones.
import { FLUORS, FINISH, type DetailEffect, type DetailModel, type Group } from "@/lib/detailModel";

export type DetText = { fluor: string; polish: string; sym: string; depth: string; table: string; ratio: string };
export const EMPTY_DET: DetText = { fluor: "", polish: "", sym: "", depth: "", table: "", ratio: "" };
// a typed number counts only inside a real-world range (anything else is a typo, not a diamond)
export const NUM_LIMITS = { depth: [40, 90], table: [40, 90], ratio: [0.9, 3] } as const;
export const parseNum = (g: "depth" | "table" | "ratio", t: string): number | undefined => {
  const v = parseFloat(t.replace(",", "."));
  return v >= NUM_LIMITS[g][0] && v <= NUM_LIMITS[g][1] ? v : undefined;
};
export const hasRatio = (shape: string) => shape !== "round";

const HELP: Record<Group, string> = {
  fluor: "A glow under UV light. You rarely see it in daylight.",
  polish: "How smooth the facet surfaces are.",
  sym: "How evenly the facets line up.",
  depth: "Total depth ÷ width, from the grading report.",
  table: "Top facet width ÷ stone width.",
  ratio: "Length ÷ width. Higher means longer and slimmer.",
};
const NAME: Record<Group, string> = { fluor: "Fluorescence", polish: "Polish", sym: "Symmetry", depth: "Depth %", table: "Table %", ratio: "Ratio (L/W)" };

export default function MoreDetails({ shape, shapeName, text, setText, open, setOpen, model, effect }: {
  shape: string; shapeName: string; text: DetText; setText: (t: DetText) => void; open: boolean; setOpen: (o: boolean) => void;
  model: DetailModel | null; effect: DetailEffect | null;
}) {
  const isNum = (g: Group): g is "depth" | "table" | "ratio" => g === "depth" || g === "table" || g === "ratio";
  // details that count: chosen buttons and numbers inside the real-world range (a ratio on a round is ignored)
  const given = (Object.keys(text) as Group[]).filter((g) => text[g] !== "" && (g !== "ratio" || hasRatio(shape)) && (!isNum(g) || parseNum(g, text[g]) !== undefined));
  const set = (g: Group, v: string) => setText({ ...text, [g]: v });
  const R = model?.ranges[shape];
  const knots = model?.knots[shape];
  const plural = `${shapeName.toLowerCase()}s`;
  // one detail's effect, said plainly
  const said = (g: Group): { t: string; c: string } | null => {
    if (text[g] === "") return null;
    if (isNum(g) && parseNum(g, text[g]) === undefined) return { t: `Enter a number from ${NUM_LIMITS[g][0]} to ${NUM_LIMITS[g][1]}.`, c: "#b3261e" };
    if (!effect) return null;
    if (isNum(g)) {
      const v = parseNum(g, text[g])!;
      const ks = knots?.[g];
      if (ks && (v < ks[0] || v > ks[ks.length - 1]) && effect.parts[g] != null) return { t: `Unusual for ${plural}. Priced as the nearest usual value: ${vs(effect.parts[g]!, "typical")}.`, c: "#a05a00" };
    }
    const p = effect.parts[g];
    if (p === undefined) return null;
    if (p === null) return { t: `No clear price effect on ${plural} in our data. It still filters the stones.`, c: "#888" };
    return { t: `${vs(p, `a typical ${shapeName.toLowerCase()} with your 4Cs`)}.`, c: Math.abs(p) < 0.015 ? "#888" : p < 0 ? "#2e7d32" : "#a05a00" };
  };
  const total = effect && given.length ? Math.exp(effect.ln) - 1 : null;

  return (
    <div style={{ marginTop: "1.35rem", border: "1px solid #eee", background: "#fafaf8" }}>
      <button type="button" aria-expanded={open} aria-controls="dc-more" onClick={() => setOpen(!open)}
        style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", padding: "14px 16px", minHeight: "44px", background: "transparent", border: "none", cursor: "pointer", textAlign: "left", fontFamily: "var(--body)" }}>
        <span>
          <span style={{ display: "block", fontSize: "0.68rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.14em", color: "#555" }}>
            More details <span style={{ color: "#999", fontWeight: 500, letterSpacing: "0.08em" }}>· optional</span>
          </span>
          <span style={{ display: "block", fontSize: "0.76rem", color: "#888", marginTop: "3px" }}>
            {given.length ? `${given.length} set · ${total === null ? "loading…" : vs(total, "typical")}` : hasRatio(shape) ? "Fluorescence, polish, symmetry, depth, table, ratio" : "Fluorescence, polish, symmetry, depth, table"}
          </span>
        </span>
        <span aria-hidden="true" style={{ fontSize: "1.1rem", color: "#555", transform: open ? "rotate(180deg)" : "none", transition: "transform .15s" }}>▾</span>
      </button>

      {open && (
        <div id="dc-more" style={{ padding: "0 16px 16px" }}>
          {!model && <p className="dcu-help" style={{ marginTop: 0 }}>Loading detail prices…</p>}
          <p style={{ fontSize: "0.76rem", color: "#666", lineHeight: 1.5, margin: "0 0 0.25rem" }}>
            Copy these from the grading report, or set what you&apos;d shop for. They can move the price, and they narrow the stones the button finds.
          </p>

          <Row label={NAME.fluor} help={HELP.fluor} said={said("fluor")}>
            <div style={{ display: "grid", gridTemplateColumns: "0.8fr 0.95fr 0.95fr 1.25fr 1.1fr", gap: "4px" }}>
              {["", ...FLUORS].map((f) => (
                <button key={f || "any"} type="button" aria-pressed={text.fluor === f} onClick={() => set("fluor", f)} className="dcu-btn" style={{ padding: "8px 0", minWidth: 0, fontSize: "clamp(0.68rem, 3vw, 0.78rem)" }}>{f || "Any"}</button>
              ))}
            </div>
          </Row>

          {(["polish", "sym"] as const).map((g) => (
            <Row key={g} label={NAME[g]} help={HELP[g]} said={said(g)}>
              <div style={{ display: "grid", gridTemplateColumns: "0.7fr 1.1fr 1.15fr 0.8fr", gap: "4px" }}>
                {["", ...FINISH].map((f) => (
                  <button key={f || "any"} type="button" aria-pressed={text[g] === f} onClick={() => set(g, f)} className="dcu-btn" style={{ padding: "8px 0", minWidth: 0, whiteSpace: "nowrap", fontSize: "clamp(0.68rem, 3vw, 0.78rem)" }}>{f || "Any"}</button>
                ))}
              </div>
            </Row>
          ))}

          <div style={{ display: "grid", gridTemplateColumns: `repeat(${hasRatio(shape) ? 3 : 2}, minmax(0,1fr))`, gap: "8px", marginTop: "1rem" }}>
            {(["depth", "table", "ratio"] as const).filter((g) => g !== "ratio" || hasRatio(shape)).map((g) => (
              <label key={g} style={{ display: "block", minWidth: 0 }}>
                <span style={{ display: "block", fontSize: "0.68rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.1em", color: "#666", marginBottom: "4px", whiteSpace: "nowrap" }}>{NAME[g]}</span>
                <input inputMode="decimal" value={text[g]} onChange={(e) => set(g, e.target.value.replace(/[^0-9.,]/g, "").slice(0, 6))}
                  placeholder={R?.[g] ? String(R[g]![1]) : g === "ratio" ? "1.40" : "62"} aria-label={`${NAME[g]}, optional`}
                  style={{ width: "100%", boxSizing: "border-box", minHeight: "44px", padding: "8px 10px", border: "1px solid #ddd", background: "#fff", fontSize: "1rem", fontFamily: "var(--body)" }} />
                {R?.[g] && <span style={{ display: "block", fontSize: "0.68rem", color: "#999", marginTop: "4px", lineHeight: 1.35 }}>Most: {R[g]![0]}–{R[g]![2]}</span>}
              </label>
            ))}
          </div>
          {(["depth", "table", "ratio"] as const).filter((g) => g !== "ratio" || hasRatio(shape)).map((g) => { const s = said(g); return s ? <p key={g} style={{ fontSize: "0.74rem", color: s.c, lineHeight: 1.45, margin: "0.45rem 0 0" }}><strong style={{ color: "#555" }}>{NAME[g]}:</strong> {s.t}</p> : null; })}

          {given.length > 0 && (
            <div style={{ marginTop: "1rem", paddingTop: "0.85rem", borderTop: "1px solid #eee", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", flexWrap: "wrap" }}>
              <p style={{ fontSize: "0.8rem", color: "#333", margin: 0, lineHeight: 1.45 }}>
                {total === null ? "Loading…" : <>Together: <strong>{vs(total, "typical")}</strong>{effect && effect.band < 0.995 ? `, with a ${Math.round((1 - effect.band) * 100)}% tighter range` : ""}.</>}
              </p>
              <button type="button" onClick={() => setText(EMPTY_DET)} style={{ background: "none", border: "none", padding: "6px 0", minHeight: "32px", color: "#141414", textDecoration: "underline", fontSize: "0.78rem", cursor: "pointer" }}>Clear details</button>
            </div>
          )}
          <p style={{ fontSize: "0.68rem", color: "#999", lineHeight: 1.5, margin: "0.75rem 0 0" }}>
            {model ? `Measured on ${model.stones.toLocaleString("en-US")} natural diamonds with full grading details. In our tests, details cut the typical miss from ${Math.round(model.accuracy.anyCut[0] * 1000) / 10}% to ${Math.round(model.accuracy.anyCut[1] * 1000) / 10}%.` : ""}
          </p>
        </div>
      )}
    </div>
  );
}

// "12% less than typical" / "About the same as typical" (rounds to whole percent)
export const vs = (p: number, what: string) => (Math.round(Math.abs(p) * 100) === 0 ? `About the same as ${what}` : `${Math.round(Math.abs(p) * 100)}% ${p < 0 ? "less" : "more"} than ${what}`);

function Row({ label, help, said, children }: { label: string; help: string; said: { t: string; c: string } | null; children: React.ReactNode }) {
  return (
    <div style={{ marginTop: "1rem" }}>
      <span style={{ display: "block", fontSize: "0.68rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.1em", color: "#666", marginBottom: "6px" }}>{label}</span>
      {children}
      <p style={{ fontSize: "0.74rem", color: said ? said.c : "#888", lineHeight: 1.45, margin: "0.45rem 0 0" }}>{said ? said.t : help}</p>
    </div>
  );
}
