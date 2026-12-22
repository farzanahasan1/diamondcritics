import type { Metadata } from "next";
import Link from "next/link";
import RingBuilder from "@/components/RingBuilder";
import { NM, LM } from "@/lib/diamondPrice";
import { shapeKit, fmt, pctLess, pctMore, UPDATED } from "@/lib/shapePageKit";
import { priceStone, CM, SM, RM, EM, type StoneSpec } from "@/lib/ringCost";
import { sapphireSearchUrl } from "@/lib/sapphireModel";
import { rubySearchUrl } from "@/lib/rubyModel";
import { emeraldSearchUrl } from "@/lib/emeraldModel";
import { coloredSearchUrl } from "@/lib/coloredModel";
import { AFFILIATE } from "@/lib/priceModel";
import { AnswerBox, Ext, FaqList, Go, H2, H3, P, Para, Quote, Table, Verdict, pageSchema, prose, type Faq } from "@/components/ShapePageUi";
// summary of the 1,356 settings (built by scripts/build-ring-settings.mjs). Imported, not read from disk: the
// Cloudflare worker has no data-private folder at request time, and a missing file fails the build.
import factsJson from "../../../data-private/ring-facts.json";

// Engagement Ring Cost Calculator: the only page that targets "engagement ring cost" keywords. Its story, from our
// data: a ring is a stone plus a setting, and which one costs more flips with the stone you pick. With natural
// diamonds the stone is most of the cost from about 1 carat; with lab-grown diamonds the setting is.
export const dynamic = "force-static";

type Pick = { name: string; style: string; metal: string; price: number; rating: number; reviews: number; url: string; img: string | null };
type Facts = {
  date: string; designs: number; items: number;
  price: { min: number; p10: number; p25: number; median: number; p75: number; p90: number; max: number };
  byStyle: { name: string; designs: number; items: number; min: number; median: number; max: number; byMetal: number[] }[];
  byMetal: { name: string; items: number; median: number }[];
  fit: Record<string, number>;
  platinumPremium: { designs: number; median: number; min: number; max: number };
  goldSamePrice: { same: number; of: number };
  under1500: number; under1000: number;
  topReviewed: Pick[]; cheapestByStyle: (Pick | null)[]; bestByStyle: (Pick | null)[];
};
const F = factsJson as unknown as Facts;

const URL = "https://diamondcritics.com/engagement-ring-cost-calculator";
const FEATURE = "https://diamondcritics.com/images/engagement-ring-cost-calculator.jpg";
const OG = "https://diamondcritics.com/images/og/engagement-ring-cost-calculator.jpg";
const TITLE = "Engagement Ring Cost Calculator: Diamond + Setting, Real Prices";
const DESC = "Engagement ring cost calculator: pick a real setting and a diamond, sapphire, ruby or emerald. See the full ring price and its true size.";
const PUBLISHED = "2026-12-23";
const monthYear = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
const SET_UPDATED = monthYear(F.date);
const IMG = "https://ion.bluenile.com/sets/Jewelry/Photoshoot/Bluenile/";
const img = (p: string | null) => (p ? (p.startsWith("~") ? IMG + p.slice(1) : p) : "");
const setUrl = (path: string) => `https://www.bluenile.com/engagement-rings/${path}?${AFFILIATE}`;
const GALLERY = `https://www.bluenile.com/engagement-rings?${AFFILIATE}`;

// ── numbers ──
const R = shapeKit("round");
const { nat, lab, natUrl, labUrl } = R;
const G = "G", Q = "VS2"; // the grade we price rings at: white in any metal, clean to the eye in most rounds
const SET = F.price.median; // typical setting
const SOL = F.byStyle[0]; // solitaire
const CLASSIC = F.topReviewed[0]; // the most-reviewed setting
const n = (ct: number) => nat(ct, G, Q), l = (ct: number) => lab(ct, G, Q);
const nU = (ct: number) => natUrl(ct, G, Q), lU = (ct: number) => labUrl(ct, G, Q);
const n1 = n(1), l1 = l(1), n2 = n(2), l2 = l(2), n15 = n(1.5);
const T_N1 = n1.typical + SET, T_L1 = l1.typical + SET;
const CARATS = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3];
const share = (stone: number, set = SET) => Math.round((stone / (stone + set)) * 100);
// where the stone starts costing more than the setting
const CROSS_N = CARATS.find((ct) => n(ct).typical > SET) ?? 1;
const CROSS_L = [0.5, 0.75, 1, 1.5, 2, 2.5, 3, 4, 5].find((ct) => l(ct).typical > SET);
// gems at 1 ct (typical quality), same round shape
const base: Omit<StoneSpec, "family"> = { shape: "round", carat: 1, color: G, clarity: Q, kind: "lab", intensity: "Fancy Intense", tier: "p50" };
const gem = (family: StoneSpec["family"], over: Partial<StoneSpec> = {}) => priceStone({ ...base, family, ...over });
const sap1 = gem("sapphire", { color: "blue" }), ruby1 = gem("ruby"), emer1 = gem("emerald"), pink1 = gem("colored", { color: "pink", kind: "lab" }), yel1 = gem("colored", { color: "yellow", kind: "natural", intensity: "Fancy" });
const sapU = sapphireSearchUrl("blue", { shape: "round", carat: 1 }), rubyU = rubySearchUrl({ shape: "round", carat: 1 }), emerU = emeraldSearchUrl({ shape: "round", carat: 1 });
const pinkU = coloredSearchUrl("pink", "lab", { p10: pink1.low, p90: pink1.high }), yelU = coloredSearchUrl("yellow", "natural", { p10: yel1.low, p90: yel1.high });
// budgets, with the most-reviewed solitaire
const fitN = (b: number) => R.biggest(b - CLASSIC.price, "natural", G, Q, 0.3, 5);
const fitL = (b: number) => R.biggest(b - CLASSIC.price, "lab", G, Q, 0.3, 5);
const ctTxt = (x: { ct: number; capped: boolean }) => (x.ct === 0 ? "—" : x.capped ? "5+ ct" : `${x.ct.toFixed(2)} ct`);
const BUDGETS = [2000, 3000, 5000, 7500, 10000, 15000, 20000];
const B = Object.fromEntries([1000, ...BUDGETS].map((b) => [b, { n: fitN(b), l: fitL(b) }])) as Record<number, { n: { ct: number; capped: boolean }; l: { ct: number; capped: boolean } }>;
const PLAT = Math.round(F.platinumPremium.median * 100);
const styleRow = (name: string) => F.byStyle.find((s) => s.name === name)!;
const HALO = styleRow("Halo"), THREE = styleRow("Three Stone"), PAVE = styleRow("Pavé"), SIDE = styleRow("Side Stone"), VINT = styleRow("Vintage"), DES = styleRow("Designer");
const TOTAL_STONES = NM.total + LM.total + SM.total + RM.total + EM.total + CM.total;

export const metadata: Metadata = {
  title: { absolute: TITLE }, description: DESC, alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESC, url: URL, type: "website", siteName: "Diamond Critics", images: [{ url: OG, width: 1500, height: 1000, alt: "Engagement ring cost calculator: build a ring from a real setting and a center stone" }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: [OG] },
};

const FAQS: Faq[] = [
  { q: "How much does an engagement ring cost?", a: `A 1 carat natural diamond ring costs about ${fmt(T_N1)} with a typical setting. The same ring with a lab-grown diamond costs about ${fmt(T_L1)}. Settings alone run from ${fmt(F.price.min)}, and the middle one costs ${fmt(SET)}.`, urls: [nU(1), lU(1), F.cheapestByStyle[0] ? setUrl(F.cheapestByStyle[0].url) : GALLERY, GALLERY] },
  { q: "How do you calculate engagement ring cost?", a: `Add the center stone to the setting. A 1 carat G VS2 round costs about ${fmt(n1.typical)} natural or ${fmt(l1.typical)} lab-grown. A typical setting adds ${fmt(SET)}. The calculator above does this live for real settings.`, urls: [nU(1), lU(1), GALLERY] },
  { q: "How much should you spend on an engagement ring?", a: `Spend what you can pay without debt; no rule fits everyone. ${fmt(5000)} buys a ${ctTxt(B[5000].n)} natural round in a classic solitaire. The same budget buys a ${ctTxt(B[5000].l)} lab-grown diamond.`, urls: [null] },
  { q: "What is the 3 month salary ring rule?", a: "It says to spend three months of pay on the ring. Diamond advertising created it, not financial planners. Pick a number you can pay in cash, then split it between stone and setting." },
  { q: "Is $5,000 a good amount for an engagement ring?", a: `Yes. ${fmt(5000)} buys a ${ctTxt(B[5000].n)} natural G VS2 round in the most-reviewed solitaire. With a lab-grown diamond, it buys ${ctTxt(B[5000].l)}.`, urls: [null] },
  { q: "Is $3,000 too cheap for an engagement ring?", a: `No. ${fmt(3000)} buys a ${ctTxt(B[3000].n)} natural round in a classic solitaire. A lab-grown diamond gets you ${ctTxt(B[3000].l)} for the same money.`, urls: [null] },
  { q: "Is $1,000 too cheap for an engagement ring?", a: `It's tight but possible. The lowest-priced setting we found costs ${fmt(F.price.min)}, which leaves little for the stone. A lab-grown diamond or a simple band fits best at this budget.`, urls: [GALLERY] },
  { q: "Is $10,000 a lot for an engagement ring?", a: `It's a generous budget. ${fmt(10000)} buys a ${ctTxt(B[10000].n)} natural G VS2 round in a classic solitaire. Lab-grown, it buys a ${ctTxt(B[10000].l)} stone.`, urls: [null] },
  { q: "Is $20,000 too much for an engagement ring?", a: `Only if it strains your budget. ${fmt(20000)} buys a ${ctTxt(B[20000].n)} natural round with a classic solitaire. At that size, the stone is over 90% of the cost.`, urls: [null] },
  { q: "How big of a ring can you get for $5,000?", a: `About ${ctTxt(B[5000].n)} in a natural G VS2 round, with a ${fmt(CLASSIC.price)} solitaire. Pick lab-grown and the same budget reaches ${ctTxt(B[5000].l)}.`, urls: [setUrl(CLASSIC.url)] },
  { q: "How much does an engagement ring setting cost?", a: `The middle setting in our check costs ${fmt(SET)}. Solitaires start at ${fmt(SOL.min)}, and halos run about ${fmt(HALO.median)}. Platinum adds about ${PLAT}% to the same design.`, urls: [GALLERY, F.cheapestByStyle[0] ? setUrl(F.cheapestByStyle[0].url) : GALLERY, F.bestByStyle[3] ? setUrl(F.bestByStyle[3].url) : GALLERY] },
  { q: "How much does a 1 carat engagement ring cost?", a: `About ${fmt(T_N1)} with a natural diamond and a typical setting. With lab-grown it's about ${fmt(T_L1)}. In a ${fmt(CLASSIC.price)} solitaire, natural comes to ${fmt(n1.typical + CLASSIC.price)}.`, urls: [nU(1), lU(1), setUrl(CLASSIC.url), nU(1)] },
  { q: "How much does a 2 carat engagement ring cost?", a: `About ${fmt(n2.typical + SET)} with a natural G VS2 round and a typical setting. Lab-grown brings it to about ${fmt(l2.typical + SET)}.`, urls: [nU(2), lU(2)] },
  { q: "How much does a lab grown engagement ring cost?", a: `About ${fmt(T_L1)} for 1 carat with a typical setting, and ${fmt(l2.typical + SET)} for 2 carats. The setting is most of that cost.`, urls: [lU(1), lU(2)] },
  { q: "Is a platinum engagement ring worth the extra cost?", a: `Platinum costs about ${PLAT}% more than 14K white gold for the same design. It stays white and wears well. White gold looks the same at first but needs replating over time.` },
  { q: "How much should I spend on an engagement ring if I make $60,000?", a: `One month of pay is ${fmt(5000)}. That buys a ${ctTxt(B[5000].n)} natural round in a classic solitaire. Choose a number you can pay without debt.`, urls: [null] },
  { q: "How much does an engagement ring cost per carat?", a: `It depends on size. A 1 carat natural round runs about ${fmt(n1.typical)} per carat; a 2 carat runs ${fmt(n2.typical / 2)} per carat. Lab-grown runs ${fmt(l1.typical)} per carat at 1 carat.`, urls: [nU(1), nU(2), lU(1)] },
];
const STEPS = [
  { name: "Pick the center stone", text: "Choose natural or lab-grown diamond, a colored diamond, sapphire, ruby or emerald. Then its grade or quality." },
  { name: "Pick the shape and carat", text: "Choose one of 10 shapes and slide to the carat weight. The size in millimeters updates as you go." },
  { name: "Pick a real setting", text: "Filter by style and metal. Every setting is a real ring with its own price and photo." },
  { name: "Read the full ring price", text: "See the total and how it splits between stone and setting. Then view the ring at true size and shop real stones." },
];
const schema = pageSchema({
  url: URL, title: TITLE, desc: DESC, feature: FEATURE, published: PUBLISHED, modified: F.date > NM.newestPriceDate ? F.date : NM.newestPriceDate,
  about: ["Engagement ring cost", "Engagement ring setting cost", "Diamond price", "Lab-grown diamond", "Sapphire", "Ruby", "Emerald"],
  tool: { name: "Engagement Ring Cost Calculator", alternateName: ["Engagement ring price calculator", "Engagement ring cost estimator", "Ring cost calculator", "Engagement ring budget calculator"],
    description: "Build an engagement ring from a real setting and a center stone, and see the full price, the ring at true size, and real listings.",
    featureList: ["Prices a ring as center stone plus a real setting", `${F.designs} real setting designs in ${F.items.toLocaleString("en-US")} metal versions`, "Natural and lab-grown diamonds, colored diamonds, sapphires, rubies and emeralds", "True-size view on a hand by ring size", "Budget fit: the biggest stone your budget buys", "Shareable ring link"] },
  dataset: { name: "Engagement ring setting and center stone prices", description: `${F.items.toLocaleString("en-US")} engagement ring settings checked ${SET_UPDATED}, and ${TOTAL_STONES.toLocaleString("en-US")} diamond and gemstone listings.`,
    variables: ["setting style", "metal", "setting price", "center stone type", "shape", "carat", "color", "clarity", "ring total"] },
  faqs: FAQS, howTo: { name: "How to use the engagement ring cost calculator", steps: STEPS }, crumb: "Engagement Ring Cost Calculator",
});

const card: React.CSSProperties = { border: "1px solid #e7e1d6", borderRadius: 16, overflow: "hidden", background: "#fff", display: "flex", flexDirection: "column", textDecoration: "none", color: "#141414" };

export default function EngagementRingCostCalculatorPage() {
  const best = F.bestByStyle.filter((x): x is Pick => !!x && !!x.img).slice(0, 6);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      {/* light header, its own look */}
      <div style={{ background: "linear-gradient(180deg,#f7f4ee 0%,#f3eee5 100%)", padding: "3rem 0 2.25rem", borderBottom: "1px solid #ebe4d8" }}>
        <div style={{ maxWidth: 1240, margin: "0 auto", padding: "0 1.5rem" }}>
          <nav aria-label="Breadcrumb" style={{ fontFamily: "var(--body)", fontSize: "0.72rem", color: "#8a847b", marginBottom: "1.5rem" }}>
            <Link href="/" style={{ color: "#8a847b" }}>Home</Link> / <Link href="/calculators" style={{ color: "#8a847b" }}>Calculators</Link> / Engagement Ring Cost Calculator
          </nav>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "2rem", alignItems: "flex-end", justifyContent: "space-between" }}>
            <div style={{ maxWidth: 720 }}>
              <p style={{ fontFamily: "var(--body)", fontSize: "0.68rem", letterSpacing: "0.16em", textTransform: "uppercase", color: "#a8864a", fontWeight: 700, marginBottom: "0.9rem" }}>Build a ring · real prices · {UPDATED}</p>
              <h1 style={{ fontFamily: "var(--heading)", fontWeight: 300, fontSize: "clamp(2.4rem,6vw,4.6rem)", lineHeight: 1.02, letterSpacing: "-0.03em", color: "#141414", margin: "0 0 1rem" }}>
                Engagement Ring Cost Calculator
                <span style={{ display: "block", fontSize: "0.38em", lineHeight: 1.35, color: "#5d5850", marginTop: "0.7rem", letterSpacing: 0 }}>Pick a real setting and a center stone. See what the whole ring costs.</span>
              </h1>
              <p style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "#4a463f", lineHeight: 1.75, margin: 0 }}>
                A 1 carat natural diamond engagement ring costs about <P v={T_N1} href={nU(1)} /> with a typical setting. With a lab-grown diamond it&apos;s about <P v={T_L1} href={lU(1)} />. Build yours below, from {F.items.toLocaleString("en-US")} real settings.
              </p>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, auto)", gap: "0.5rem 1.75rem", fontFamily: "var(--body)" }}>
              {[[F.items.toLocaleString("en-US"), "real settings"], [TOTAL_STONES.toLocaleString("en-US"), "stones priced"], ["6", "stone types"]].map(([v, k]) => (
                <div key={k}><div style={{ fontFamily: "var(--heading)", fontWeight: 300, fontSize: "1.9rem", lineHeight: 1, color: "#141414" }}>{v}</div><div style={{ fontSize: "0.7rem", color: "#7c766d", marginTop: 4 }}>{k}</div></div>
              ))}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: "1.75rem", fontFamily: "var(--body)" }}>
            <div style={{ width: 34, height: 34, borderRadius: "50%", background: "#141414", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.8rem", fontWeight: 600 }}>F</div>
            <div style={{ fontSize: "0.78rem", color: "#5d5850", lineHeight: 1.4 }}><Link href="/about-farzana" style={{ color: "#141414", fontWeight: 600 }}>Farzana Hasan</Link>, Diamond Expert<br />Settings checked {SET_UPDATED}</div>
          </div>
        </div>
      </div>

      <div style={{ background: "#f3eee5", padding: "1.5rem 0 3rem" }}>
        <div style={{ maxWidth: 1240, margin: "0 auto", padding: "0 1.5rem" }}>
          <RingBuilder updated={UPDATED} settingsDate={SET_UPDATED}
            fallback={{ name: CLASSIC.name, style: 0, price: CLASSIC.price, img: img(CLASSIC.img), url: CLASSIC.url, rating: CLASSIC.rating, reviews: CLASSIC.reviews }} />
        </div>
      </div>

      <div style={{ background: "#fff", padding: "2.5rem 0 5rem" }}>
        <div style={prose}>
          <AnswerBox title="Engagement ring cost, quick">
            <li>A 1 carat natural ring costs about <P v={T_N1} href={nU(1)} />; lab-grown, about <P v={T_L1} href={lU(1)} />.</li>
            <li>The middle setting costs <P v={SET} href={GALLERY} />. Solitaires start at <P v={SOL.min} href={F.cheapestByStyle[0] ? setUrl(F.cheapestByStyle[0].url) : GALLERY} />.</li>
            <li>Platinum costs about {PLAT}% more than gold for the same design.</li>
            <li>With lab-grown diamonds, the setting is the bigger cost{CROSS_L ? ` up to about ${CROSS_L} carats` : ""}.</li>
          </AnswerBox>

          <H2>How Much Does an Engagement Ring Cost?</H2>
          <Para>A 1 carat natural diamond engagement ring costs about <P v={T_N1} href={nU(1)} />. That&apos;s a G color, VS2 clarity round for <P v={n1.typical} href={nU(1)} />, plus a typical setting at <P v={SET} href={GALLERY} />. The same ring with a lab-grown diamond costs about <P v={T_L1} href={lU(1)} />.</Para>
          <Para>The stone you pick moves the price most. Here is one ring, a 1 carat round in a typical setting, with six different center stones.</Para>
          <Table head={["Center stone (1 ct round)", "Stone", "Ring total", "What this means"]}
            rows={[
              ["Natural diamond, G VS2", <P key="s" v={n1.typical} href={nU(1)} />, <P key="t" v={T_N1} href={nU(1)} />, "The classic choice. Holds some value over time."],
              ["Lab-grown diamond, G VS2", <P key="s" v={l1.typical} href={lU(1)} />, <P key="t" v={T_L1} href={lU(1)} />, "Same look and hardness. The setting is now most of the cost."],
              ...(sap1.ok ? [["Blue sapphire, typical", <P key="s" v={sap1.typical} href={sapU} />, <P key="t" v={sap1.typical + SET} href={sapU} />, "Hard enough for daily wear. Color matters more than size."]] : []),
              ...(ruby1.ok ? [["Ruby, typical", <P key="s" v={ruby1.typical} href={rubyU} />, <P key="t" v={ruby1.typical + SET} href={rubyU} />, "Fine red costs more than most diamonds this size."]] : []),
              ...(emer1.ok ? [["Emerald, typical", <P key="s" v={emer1.typical} href={emerU} />, <P key="t" v={emer1.typical + SET} href={emerU} />, "Softer. Pick a protective setting, like a halo or bezel."]] : []),
              ...(pink1.ok ? [["Lab pink diamond, intense", <P key="s" v={pink1.typical} href={pinkU} />, <P key="t" v={pink1.typical + SET} href={pinkU} />, "Color for little money. Natural pinks cost many times more."]] : []),
              ...(yel1.ok ? [["Natural yellow diamond, fancy", <P key="s" v={yel1.typical} href={yelU} />, <P key="t" v={yel1.typical + SET} href={yelU} />, "The most affordable natural color."]] : []),
            ]} />
          <Verdict>For the biggest look per dollar, lab-grown wins by far. For a natural stone, a sapphire costs {sap1.ok ? `${pctLess(sap1.typical, n1.typical)}% less than a diamond at 1 carat` : "less than a diamond"}. Use the calculator to swap stones on the same ring.</Verdict>
          <Quote>When I price a ring with a client, I start with the total they&apos;re happy with. Then I split it. The split changes everything about which stone makes sense.</Quote>

          <H2>Engagement Ring Cost by Carat</H2>
          <Para>Here is the full ring at each size, with a G VS2 round and a typical <P v={SET} href={GALLERY} /> setting. Natural prices climb fast with size; lab-grown prices barely move. Our <Go href="/diamond-prices">diamond prices</Go> page tracks the stones alone.</Para>
          <Table head={["Carat", "Natural ring", "Lab-grown ring", "Natural stone share", "What this means"]}
            rows={CARATS.map((ct) => {
              const a = n(ct), b = l(ct);
              return [`${ct} ct`, <P key="n" v={a.typical + SET} href={nU(ct)} />, <P key="l" v={b.typical + SET} href={lU(ct)} />, `${share(a.typical)}%`,
                ct < CROSS_N ? "The setting still costs more than the stone." : ct <= 1 ? "The stone now leads the cost." : ct < 2 ? "Each step up adds thousands." : "Almost all of the price is the stone."];
            })} />
          <Verdict>A natural 1.5 carat ring costs <P v={n15.typical + SET} href={nU(1.5)} />, {pctMore(n15.typical + SET, T_N1)}% more than 1 carat. A 0.90 carat looks the same as 1 carat once set and costs <P v={n(0.9).typical + SET} href={nU(0.9)} />.</Verdict>

          <H2>Lab Grown Engagement Ring Cost vs Natural</H2>
          <Para>A lab-grown 1 carat ring costs about <P v={T_L1} href={lU(1)} />, {pctLess(T_L1, T_N1)}% less than natural. At 2 carats the gap is wider: <P v={l2.typical + SET} href={lU(2)} /> against <P v={n2.typical + SET} href={nU(2)} />. Lab-grown diamonds are real diamonds, made above ground.</Para>
          <Para>The catch is resale. Lab-grown prices keep falling as more labs open, so a lab stone resells for little. Natural holds more of its value. Our guide to <Go href="/lab-grown-vs-natural-diamond-price">lab grown vs natural diamond price</Go> covers the trade-off.</Para>
          <Verdict>Pick lab-grown for size and budget. Pick natural if lasting value or origin matters to you. With lab-grown, spend the savings on the setting; it&apos;s now most of the ring.</Verdict>
          <Quote>I&apos;ve compared lab and natural stones side by side for clients. Nobody can tell them apart by eye. What differs is what each will be worth in ten years.</Quote>

          <H2>Engagement Ring Setting Cost by Style and Metal</H2>
          <Para>A setting costs <P v={F.price.min} href={F.cheapestByStyle[0] ? setUrl(F.cheapestByStyle[0].url) : GALLERY} /> to <P v={F.price.max} href={GALLERY} />, and the middle one costs <P v={SET} href={GALLERY} />. That&apos;s from {F.items.toLocaleString("en-US")} real settings in {F.designs} designs, checked {SET_UPDATED}. Style moves the price more than metal does.</Para>
          <Table head={["Style", "Designs", "From", "Typical (14K)", "Platinum", "What this means"]}
            rows={F.byStyle.filter((s) => s.name !== "Men's").map((s, k) => {
              const c = F.cheapestByStyle[F.byStyle.indexOf(s)], b = F.bestByStyle[F.byStyle.indexOf(s)];
              return [s.name, String(s.designs), c ? <P key="c" v={s.min} href={setUrl(c.url)} /> : fmt(s.min), b ? <P key="t" v={s.byMetal[0]} href={setUrl(b.url)} /> : fmt(s.byMetal[0]), <P key="pt" v={s.byMetal[3]} href={GALLERY} />,
                ["The lowest cost, and the stone takes center stage.", "Small diamonds on the band add sparkle for a few hundred more.", "Bigger accent stones. A step up in price.", "Makes the center look bigger. Costs more and needs care.", "Two side stones add size and price.", "Detail work like milgrain, at a middle price.", "Signature designs. You pay for the name and the work."][k]];
            })} />
          <Verdict>A solitaire is the lowest-cost way to a beautiful ring, from <P v={SOL.min} href={F.cheapestByStyle[0] ? setUrl(F.cheapestByStyle[0].url) : GALLERY} />. A halo or three stone setting costs about {fmt(HALO.median - SOL.median)} to {fmt(THREE.median - SOL.median)} more.</Verdict>

          <H3>Platinum vs Gold Engagement Ring Cost</H3>
          <Para>Platinum costs about {PLAT}% more than 14K white gold for the same design. We checked {F.platinumPremium.designs} designs sold in both. White, yellow and rose gold cost the same in {F.goldSamePrice.same} of {F.goldSamePrice.of} designs. So pick the gold color you love; it won&apos;t change the price.</Para>
          <Para>Platinum is denser and naturally white, so it never needs replating. White gold gets a rhodium coat that wears off over a few years.</Para>

          <H3>Solitaire vs Halo vs Three Stone Setting Cost</H3>
          <Para>The typical solitaire costs <P v={SOL.median} href={GALLERY} />, a halo <P v={HALO.median} href={GALLERY} /> and a three stone <P v={THREE.median} href={GALLERY} />. Pavé sits at <P v={PAVE.median} href={GALLERY} />, side stone at <P v={SIDE.median} href={GALLERY} />, vintage at <P v={VINT.median} href={GALLERY} /> and designer at <P v={DES.median} href={GALLERY} />. These are the best-reviewed settings in each style:</Para>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(170px,1fr))", gap: 12, margin: "0 0 1.25rem" }}>
            {best.map((b) => (
              <a key={b.url} href={setUrl(b.url)} target="_blank" rel="sponsored noopener noreferrer" style={card}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img(b.img)} alt={`${b.name}, ${b.style.toLowerCase()} engagement ring setting in ${b.metal}`} width={400} height={400} loading="lazy" style={{ width: "100%", height: "auto", aspectRatio: "1/1", objectFit: "contain", background: "#faf8f4" }} />
                <span style={{ padding: "10px 12px 12px", fontFamily: "var(--body)", display: "flex", flexDirection: "column", gap: 3 }}>
                  <span style={{ fontSize: "0.66rem", letterSpacing: "0.1em", textTransform: "uppercase", color: "#a8864a", fontWeight: 700 }}>{b.style}</span>
                  <span style={{ fontSize: "0.8rem", fontWeight: 600, lineHeight: 1.3 }}>{b.name.replace(/\s*\(.*\)$/, "")}</span>
                  <span style={{ fontSize: "0.72rem", color: "#6b6660" }}>★ {b.rating.toFixed(1)} ({b.reviews.toLocaleString("en-US")} reviews)</span>
                  <span style={{ fontSize: "0.9rem", fontWeight: 700, color: "var(--gold)" }}>{fmt(b.price)}</span>
                </span>
              </a>
            ))}
          </div>
          <Verdict>The most-reviewed setting is the <a href={setUrl(CLASSIC.url)} target="_blank" rel="sponsored noopener noreferrer" style={{ color: "var(--gold)" }}>{CLASSIC.name.replace(/ Engagement Ring$/, "")}</a>. It has {CLASSIC.reviews.toLocaleString("en-US")} reviews and costs <P v={CLASSIC.price} href={setUrl(CLASSIC.url)} />. Simple settings sell the most for a reason: they suit every stone.</Verdict>

          <H2>Engagement Ring Cost Breakdown: Diamond vs Setting</H2>
          <Para>With natural diamonds, the stone passes the setting&apos;s cost at about {CROSS_N} carat. With lab-grown diamonds, the setting costs more {CROSS_L ? `until about ${CROSS_L} carats` : "at every size we price"}. That flips where your money should go.</Para>
          <Table head={["Carat", "Natural: stone share", "Lab-grown: stone share", "What this means"]}
            rows={[0.5, 1, 1.5, 2, 3].map((ct) => [`${ct} ct`, <span key="n">{share(n(ct).typical)}% (<P v={n(ct).typical} href={nU(ct)} />)</span>, <span key="l">{share(l(ct).typical)}% (<P v={l(ct).typical} href={lU(ct)} />)</span>,
              ct <= 0.5 ? "Small natural stones: the setting leads the cost." : ct === 1 ? "Natural: the stone is now most of it. Lab: still the setting." : ct < 3 ? "Natural: nearly all stone. Lab: closing in." : "Natural is almost all stone."])} />
          <Verdict>Going natural? Save on the setting and put the money in the stone. Going lab-grown? The stone is cheap, so a better setting is where your budget shows.</Verdict>

          <H2>How Much Should You Spend on an Engagement Ring?</H2>
          <Para>Spend what you can pay without debt. Then see what it buys. This table pairs a G VS2 round with the most-reviewed setting. That&apos;s the {CLASSIC.name.replace(/ Engagement Ring$/, "")} at <P v={CLASSIC.price} href={setUrl(CLASSIC.url)} />.</Para>
          <Table head={["Total budget", "Natural diamond", "Lab-grown diamond", "What this means"]}
            rows={BUDGETS.map((b) => [fmt(b), B[b].n.ct ? <a key="n" href={nU(B[b].n.ct)} target="_blank" rel="sponsored noopener noreferrer" style={{ color: "var(--gold)" }}>{ctTxt(B[b].n)}</a> : "—", B[b].l.ct ? <a key="l" href={lU(B[b].l.capped ? 5 : B[b].l.ct)} target="_blank" rel="sponsored noopener noreferrer" style={{ color: "var(--gold)" }}>{ctTxt(B[b].l)}</a> : "—",
              b <= 3000 ? "Natural stays under 1 carat. Lab-grown goes big." : b <= 7500 ? "Natural reaches 1 carat and a bit beyond." : b <= 10000 ? "A natural 1.5 carat comes into range." : "Natural reaches 2 carats."])} />
          <Verdict>{fmt(5000)} is the budget where a natural 1 carat fits with a classic setting. Below that, lab-grown gives far more size. Real picks: <Go href="/blue-nile-engagement-rings-under-5000">engagement rings under $5,000</Go>.</Verdict>
          <Quote>I&apos;ve watched couples stretch for a natural 1 carat and carry the debt for years. A 0.90 carat in a simple solitaire looks the same and leaves money for the wedding.</Quote>

          <H2>The 3 Months Salary Engagement Ring Rule</H2>
          <Para>The rule says to spend three months of pay. Diamond advertising created it, not financial planners. Earlier ads suggested one month, then two.</Para>
          <Para>Here is what it means in real money. At {fmt(60000)} a year, three months is {fmt(15000)}. That buys a {ctTxt(B[15000].n)} natural round with a classic setting. One month, {fmt(5000)}, still buys {ctTxt(B[5000].n)}.</Para>
          <Verdict>Skip the rule. Set a number you can pay in cash, and let the calculator show the best ring for it.</Verdict>

          <H2>How to Use the Engagement Ring Cost Calculator</H2>
          <ol style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "#333", lineHeight: 1.8, paddingLeft: "1.25rem", marginBottom: "1rem" }}>
            {STEPS.map((s) => <li key={s.name} style={{ marginBottom: "0.5rem" }}><strong>{s.name}.</strong> {s.text}</li>)}
          </ol>
          <Para>Check any diamond&apos;s grade on its report at <Ext href="https://www.gia.edu/report-check-landing">GIA Report Check</Ext> or <Ext href="https://www.igi.org/">IGI</Ext>. For a stone on its own, use our <Go href="/diamond-price-calculator">diamond price calculator</Go> or <Go href="/lab-diamond-price-calculator">lab diamond price calculator</Go>.</Para>

          <H2>Frequently Asked Questions</H2>
          <FaqList faqs={FAQS} />

          <H2>Expert Summary</H2>
          <Para><Go href="/about-farzana">Farzana Hasan, diamond expert</Go>, says to set the total first, then split it. With natural diamonds, put most of it in the stone. With lab-grown, the setting is where it shows. A 1 carat natural ring costs about <P v={T_N1} href={nU(1)} /> today.</Para>

          <H2>See Also</H2>
          <ul style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "#333", lineHeight: 1.8, paddingLeft: "1.25rem" }}>
            <li><Go href="/diamond-price-calculator">Diamond price calculator</Go></li>
            <li><Go href="/lab-diamond-price-calculator">Lab diamond price calculator</Go></li>
            <li><Go href="/colored-diamond-price-calculator">Colored diamond price calculator</Go></li>
            <li><Go href="/sapphire-value-calculator">Sapphire value calculator</Go></li>
            <li><Go href="/ruby-value-calculator">Ruby value calculator</Go></li>
            <li><Go href="/emerald-value-calculator">Emerald value calculator</Go></li>
            <li><Go href="/diamond-prices">Diamond prices today</Go></li>
            <li><Go href="/blue-nile-solitaire-engagement-ring-review">Solitaire engagement ring review</Go></li>
            <li><Go href="/calculators">All calculators</Go></li>
          </ul>
        </div>
      </div>
    </>
  );
}
