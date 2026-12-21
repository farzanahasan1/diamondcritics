import type { Metadata } from "next";
import Link from "next/link";
import DiamondCalculator from "@/components/DiamondCalculator";
import { NM, LM, monthYear, priceAny } from "@/lib/diamondPrice";

// Shape price vs round at 1 carat G-VS1 natural, from the live model (the old fixed percentages had gone stale)
const ROUND_1CT = priceAny({ origin: "natural", shape: "round", carat: 1, color: "G", clarity: "VS1" }).typical;
const vsRound = (shape: string) => {
  const d = priceAny({ origin: "natural", shape, carat: 1, color: "G", clarity: "VS1" }).typical / ROUND_1CT - 1;
  return Math.abs(d) < 0.05 ? "About the same" : d < 0 ? `~${Math.round(-d * 100)}% less` : `~${Math.round(d * 100)}% more`;
};

// The calculator runs on the natural and lab price models (src/lib/diamondPrice.ts); every count and accuracy figure here comes from them.
const acc = (m: typeof NM) => ({ n: m.total, medianErrorPct: Math.round(m.accuracy.medianError * 1000) / 10, coveragePct: Math.round(m.accuracy.coverageP10P90 * 100) });
const NAT = acc(NM), LABM = acc(LM);
const TOTAL = (NAT.n + LABM.n).toLocaleString("en-US");
const ROUNDED = `${(Math.floor((NAT.n + LABM.n) / 1000) * 1000).toLocaleString("en-US")}+`;
const ACCURACY_ANSWER = `We tested the model on real listings it had never seen. For lab-grown stones, the typical estimate was within ${LABM.medianErrorPct}% of the real price, and ${LABM.coveragePct}% of real prices landed inside the range shown. For natural stones, the typical gap was ${NAT.medianErrorPct}%, and ${NAT.coveragePct}% landed inside the range. That's why the calculator shows a price range, not one number.`;
const MARKUP_ANSWER = "The result is a typical retail price. It comes from real listings at a major online retailer, so the retailer's margin is already included. Prices elsewhere can be higher or lower for the same grade.";
const UPDATE_ANSWER = "We retrain the model whenever we add new price checks. The calculator shows the date of the newest prices it uses, and lab-grown prices get the most weight on recent checks because they fall fastest.";
// 0.90–0.99 ct G-VS1 rounds: average price per carat vs a 1.00 ct, from the live model
const nat1 = (ct: number, shape = "round") => priceAny({ origin: "natural", shape, carat: ct, color: "G", clarity: "VS1" }).typical;
const UNDER1_PCT = Math.round((1 - Array.from({ length: 10 }, (_, k) => nat1((90 + k) / 100) / ((90 + k) / 100)).reduce((a, b) => a + b, 0) / 10 / nat1(1)) * 100);
// lab vs natural at 1 carat G-VS1, across the shapes we price
const LAB_LESS = ["round", "oval", "cushion", "emerald", "pear", "princess", "radiant", "marquise", "asscher", "heart"].map((sh) => Math.round((1 - priceAny({ origin: "lab", shape: sh, carat: 1, color: "G", clarity: "VS1" }).typical / nat1(1, sh)) * 100));
// Facts for the 4Cs and magic-number tables (natural round, 1 ct G-VS1 unless noted), from the live model
const rnd = (ct: number, color = "G", clarity = "VS1", cut?: string) => priceAny({ origin: "natural", shape: "round", carat: ct, color, clarity, ...(cut ? { cut } : {}) }).typical;
const pctOff = (a: number, b: number) => Math.round((1 - a / b) * 100);
const CUT_DROP = pctOff(rnd(1, "G", "VS1", "Good"), rnd(1, "G", "VS1", "Ideal"));
const J_OF_D = Math.round((rnd(1, "J") / rnd(1, "D")) * 100), GH_SAVE = [pctOff(rnd(1, "G"), rnd(1, "D")), pctOff(rnd(1, "H"), rnd(1, "D"))];
const SI1_OF_IF = Math.round((rnd(1, "G", "SI1") / rnd(1, "G", "IF")) * 100);
const SIZE_X = Math.round(rnd(2) / rnd(0.5));
const SAVE_09 = pctOff(rnd(0.9), rnd(1));
// average price across the under-size band vs the magic size itself
const bandSave = (a: number, b: number, m: number) => { const xs: number[] = []; for (let c = a; c <= b + 1e-9; c = Math.round((c + 0.01) * 100) / 100) xs.push(rnd(c)); return pctOff(xs.reduce((x, y) => x + y, 0) / xs.length, rnd(m)); };
const MAGIC: [string, string, number, string][] = [
  ["0.50ct", "0.44–0.49ct", bandSave(0.44, 0.49, 0.5), "Ideal for smaller solitaires and stackable bands."],
  ["1.00ct", "0.90–0.96ct", bandSave(0.9, 0.96, 1), "Best value tier. Near-identical visual size for a fraction of the price."],
  ["1.50ct", "1.40–1.47ct", bandSave(1.4, 1.47, 1.5), "Sweet spot if you want the 1.5ct look."],
  ["2.00ct", "1.88–1.95ct", bandSave(1.88, 1.95, 2), "Major savings at the 2ct cliff. Visual difference is under 0.2mm."],
];
const MAGIC_LO = Math.min(...MAGIC.map((m) => m[2])), MAGIC_HI = Math.max(...MAGIC.map((m) => m[2]));
const JUMP_ANSWER = `Many people shop by round numbers, so prices tend to step up at 1.00ct, 1.50ct and 2.00ct. In our data, 0.90–0.99ct G-VS1 rounds cost about ${UNDER1_PCT}% less per carat than 1.00ct stones. If a slightly smaller size works for you, look just under the round number.`;
const LAB_ANSWER = `Lab-grown diamonds are made in a factory, and production keeps getting cheaper. Natural diamonds are limited by what is mined. A 1 carat G-VS1 lab-grown stone costs ${Math.min(...LAB_LESS)}% to ${Math.max(...LAB_LESS)}% less than natural, depending on shape.`;
const APPRAISAL_ANSWER = "No. It gives a typical retail price for research. An insurance appraisal needs a qualified appraiser to inspect the actual stone. Use the calculator to sanity-check an appraisal or a quote.";
const VALUE_ANSWER = "For most people: an Excellent or Ideal cut, G or H color in white metal, and VS1 or VS2 clarity in brilliant shapes like round, oval and cushion. Step cuts like emerald and asscher need VS1 or better. Use the calculator to see what each step up costs.";
// Shape price vs round in words ("31% less", "about the same", "7% more"), from the live model
const vsRoundWord = (shape: string) => {
  const d = priceAny({ origin: "natural", shape, carat: 1, color: "G", clarity: "VS1" }).typical / ROUND_1CT - 1;
  return Math.abs(d) < 0.05 ? "about the same" : d < 0 ? `${Math.round(-d * 100)}% less` : `${Math.round(d * 100)}% more`;
};
const SHAPE_ANSWER = `Often, but not always. In our data, a 1 carat G-VS1 round costs about ${"$" + Math.round(ROUND_1CT).toLocaleString("en-US")}. A cushion costs ${vsRoundWord("cushion")}, an oval ${vsRoundWord("oval")}, and a pear ${vsRoundWord("pear")}. Cutting a round wastes the most rough diamond, which pushes its price up.`;
const FLUOR_ANSWER = "The calculator focuses on the 4Cs. Fluorescence still moves price. Strong blue fluorescence in D–F color stones often cuts the price 10–15%, because it can look hazy. In I–J color, medium blue can make the stone look whiter.";
// One list for the visible FAQ and the FAQPage schema, so the two always match
const FAQS: { q: string; a: string }[] = [
  { q: "How accurate is this diamond price calculator?", a: ACCURACY_ANSWER },
  { q: "Why does the diamond price per carat jump at 1.00ct?", a: JUMP_ANSWER },
  { q: "Does the calculator include retail markups?", a: MARKUP_ANSWER },
  { q: "Why are lab-grown diamond prices so much lower than natural?", a: LAB_ANSWER },
  { q: "Are round diamonds more expensive than other shapes?", a: SHAPE_ANSWER },
  { q: "Does the calculator account for fluorescence?", a: FLUOR_ANSWER },
  { q: "Can I use this for insurance appraisal?", a: APPRAISAL_ANSWER },
  { q: "What is the best 4Cs combination for value?", a: VALUE_ANSWER },
  { q: "How often are the diamond prices updated?", a: UPDATE_ANSWER },
];

const TITLE = "Diamond Price Calculator — Get Your True Market Value in Seconds";
const DESC =
  `Estimate any diamond's price by shape, carat, color and clarity. Built on ${ROUNDED} real certified listings, natural and lab-grown, by Farzana Hasan.`;
const URL = "https://diamondcritics.com/diamond-price-calculator";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  alternates: { canonical: URL },
  openGraph: {
    title: `${TITLE} | Diamond Critics`,
    description: DESC,
    url: URL,
    type: "website",
    siteName: "Diamond Critics",
    images: [
      {
        url: "https://diamondcritics.com/images/og/diamond-price-calculator.jpg",
        width: 1500,
        height: 1000,
        alt: "Diamond price calculator tool — fair market value estimator by Diamond Critics",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESC,
    images: ["https://diamondcritics.com/images/og/diamond-price-calculator.jpg"],
  },
};

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "@id": `${URL}#tool`,
      "image": "https://diamondcritics.com/images/diamond-price-calculator.jpg",
      "name": "Diamond Price Calculator",
      "url": URL,
      "description":
        "Free diamond price calculator that estimates fair market value for any natural or lab-grown diamond by shape, carat weight, cut, color, and clarity.",
      "applicationCategory": "FinanceApplication",
      "browserRequirements": "Requires JavaScript",
      "operatingSystem": "Web Browser",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
      },
      "featureList": [
        "Natural diamond pricing",
        "Lab-grown diamond pricing",
        "10 diamond shapes",
        "4Cs calibration (cut, color, clarity, carat)",
        `Model trained on ${ROUNDED} real certified listings`,
        "Live certified inventory match",
      ],
      "author": {
        "@type": "Person",
        "name": "Farzana Hasan",
        "url": "https://diamondcritics.com/about-farzana",
        "jobTitle": "Diamond Expert",
      },
      "datePublished": "2024-06-01",
      "dateModified": "2026-11-12",
    },
    {
      "@type": "FAQPage",
      "@id": `${URL}#faq`,
      "mainEntity": FAQS.map(({ q, a }) => ({ "@type": "Question", "name": q, "acceptedAnswer": { "@type": "Answer", "text": a } })),
    },
    {
      "@type": "HowTo",
      "@id": `${URL}#howto`,
      "name": "How to Calculate Diamond Price Using the Diamond Critics Tool",
      "description":
        "Step-by-step guide to getting an accurate fair market value estimate for any diamond.",
      "step": [
        {
          "@type": "HowToStep",
          "position": 1,
          "name": "Select Origin: Natural or Lab-Grown",
          "text": "Choose Natural for a mined geological diamond or Lab-Grown for a CVD/HPHT manufactured diamond. This is the single biggest price driver — natural diamonds carry a scarcity premium that lab-grown cannot match.",
        },
        {
          "@type": "HowToStep",
          "position": 2,
          "name": "Choose Diamond Shape",
          "text": "Select from 10 shapes: Round, Princess, Cushion, Oval, Emerald, Pear, Asscher, Heart, Radiant, or Marquise. Round Brilliant commands the highest rate-per-carat; fancy shapes offer better value-per-millimeter.",
        },
        {
          "@type": "HowToStep",
          "position": 3,
          "name": "Set Carat Weight",
          "text": `Use the slider to set exact carat weight. Watch for exponential price jumps at magic numbers: 0.50ct, 1.00ct, 1.50ct, and 2.00ct. Buying at 0.90ct instead of 1.00ct saves about ${SAVE_09}% for nearly identical visual size.`,
        },
        {
          "@type": "HowToStep",
          "position": 4,
          "name": "Calibrate the 4Cs",
          "text": "Enter the exact grades from your GIA certificate: Cut (Excellent/Very Good/Good), Color (D through J), Clarity (IF through SI1). Use the calculator to find the value sweet spot where beauty and price intersect for your budget.",
        },
      ],
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://diamondcritics.com",
        },
        { "@type": "ListItem", "position": 2, "name": "Calculators", "item": "https://diamondcritics.com/calculators" },
        {
          "@type": "ListItem",
          "position": 3,
          "name": "Diamond Price Calculator",
          "item": URL,
        },
      ],
    },
  ],
};

// ─── Shared style tokens ───────────────────────────────────────────────────────
const prose = { maxWidth: "860px", margin: "0 auto", padding: "0 2rem" };
const h2Style: React.CSSProperties = {
  fontFamily: "var(--body)",
  fontSize: "clamp(1.35rem, 2.5vw, 1.65rem)",
  fontWeight: 700,
  color: "#111",
  letterSpacing: "-0.02em",
  marginBottom: "1rem",
  marginTop: "2.5rem",
};
const h3Style: React.CSSProperties = {
  fontFamily: "var(--body)",
  fontSize: "1.1rem",
  fontWeight: 700,
  color: "#111",
  marginBottom: "0.6rem",
  marginTop: "1.75rem",
};
const pStyle: React.CSSProperties = {
  fontFamily: "var(--body)",
  fontSize: "1rem",
  color: "#333",
  lineHeight: 1.8,
  marginBottom: "1rem",
};
const quoteStyle: React.CSSProperties = {
  borderLeft: "3px solid var(--gold)",
  padding: "1rem 1.5rem",
  margin: "2rem 0",
  background: "#fafaf8",
};

export default function DiamondPriceCalculatorPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      {/* ── Hero ── */}
      <div style={{ background: "#141414", padding: "4rem 0 3.5rem" }}>
        <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 2rem" }}>
          <nav aria-label="Breadcrumb" style={{ fontFamily: "var(--body)", fontSize: "0.7rem", color: "rgba(255,255,255,0.4)", marginBottom: "1.25rem" }}>
            <Link href="/" style={{ color: "rgba(255,255,255,0.4)" }}>Home</Link> / <Link href="/calculators" style={{ color: "rgba(255,255,255,0.4)" }}>Calculators</Link> / Diamond Price Calculator
          </nav>
          <p style={{ fontFamily: "var(--body)", fontSize: "0.68rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "1rem" }}>
            Free Diamond Analytics Tool
          </p>
          <h1 style={{ fontFamily: "var(--heading)", fontWeight: 300, color: "#fff", fontSize: "clamp(2.2rem, 5vw, 4rem)", lineHeight: 1.05, letterSpacing: "-0.025em", maxWidth: "700px", marginBottom: "1.25rem" }}>
            Diamond Price Calculator
          </h1>
          <p style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "rgba(255,255,255,0.55)", lineHeight: 1.75, maxWidth: "560px", marginBottom: "2rem" }}>
            Enter shape, carat, color and clarity to get a typical retail price range. It&apos;s built on {TOTAL} real certified listings, natural and lab-grown.
          </p>
          <div style={{ borderTop: "1px solid #333", paddingTop: "1.5rem", display: "flex", alignItems: "center", gap: "16px" }}>
            <div style={{ width: "36px", height: "36px", background: "var(--gold)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--body)", fontSize: "0.8rem", fontWeight: 600, color: "#fff", flexShrink: 0 }}>F</div>
            <div>
              <p style={{ fontFamily: "var(--heading)", fontSize: "0.9rem", fontWeight: 300, color: "#fff" }}>Farzana Hasan</p>
              <p style={{ fontFamily: "var(--body)", fontSize: "0.68rem", color: "rgba(255,255,255,0.4)" }}>Diamond Expert · DiamondCritics.com</p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Calculator ── */}
      <div style={{ background: "#f6f4ef" }}>
        <DiamondCalculator />
      </div>

      {/* ── Content ── */}
      <div style={{ background: "#fff", padding: "3.5rem 0 5rem" }}>
        <div style={prose}>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/diamond-price-calculator.jpg" alt="Diamond price calculator showing round brilliant diamonds" width={1500} height={1000} loading="lazy" style={{ width: "100%", height: "auto", display: "block", marginBottom: "2.5rem" }} />

          {/* TL;DR */}
          <div style={{ background: "#fafaf8", border: "1px solid #e8e4dc", borderTop: "3px solid var(--gold)", padding: "1.5rem 1.75rem", marginBottom: "2.5rem" }}>
            <p style={{ fontFamily: "var(--body)", fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "0.5rem" }}>
              60-Second Summary
            </p>
            <p style={{ fontFamily: "var(--body)", fontSize: "1rem", fontWeight: 700, color: "#111", marginBottom: "0.75rem" }}>
              What this calculator tells you — and what to do next
            </p>
            <ul style={{ fontFamily: "var(--body)", fontSize: "0.95rem", color: "#333", lineHeight: 1.75, paddingLeft: "1.25rem" }}>
              <li>Your result is a <strong>typical retail price range</strong> from real listings. About 8 in 10 real stones fall inside it.</li>
              <li>The single biggest lever: <strong>Natural vs Lab-Grown</strong>. A 1 carat G-VS1 lab diamond costs {Math.min(...LAB_LESS)}–{Math.max(...LAB_LESS)}% less than natural, depending on shape.</li>
              <li>Stay just under round numbers. In our data, 0.90–0.99ct G-VS1 rounds cost about {UNDER1_PCT}% less per carat than 1.00ct stones.</li>
              <li><strong>G color + VS2 clarity + Excellent cut</strong> is the value sweet spot for most people. It looks clean and sparkles at its best.</li>
              <li>After you calculate, use the button under your result to see every stone that fits, or browse <a href="https://www.bluenile.com/diamonds?a_aid=69d7c31a91b8d&a_cid=55e51e63&chan=Calculator" target="_blank" rel="sponsored noopener noreferrer" style={{ color: "var(--gold)" }}>certified inventory</a> directly.</li>
            </ul>
          </div>

          {/* How to Use */}
          <h2 style={h2Style}>How to Use the Diamond Price Calculator</h2>
          <p style={pStyle}>
            Getting a reliable price estimate takes under 60 seconds. The key is using the exact grades from a <strong>GIA or AGS grading report</strong> — not the retailer&apos;s verbal description. Here is the professional workflow.
          </p>

          <h3 style={h3Style}>Step 1 — Set Origin: Natural or Lab-Grown</h3>
          <p style={pStyle}>
            This is the single most important variable. Natural diamonds carry a geological scarcity premium that no manufactured stone can replicate. As of the current market cycle, natural diamonds are priced as finite geological assets. Lab-grown diamonds are priced on energy and CVD/HPHT technology costs. The price gap between the two is at a historic high. For a full financial breakdown, read our guide on <Link href="/lab-grown-vs-natural-diamond-price" style={{ color: "var(--gold)" }}>lab-grown vs natural diamond prices</Link>.
          </p>

          <h3 style={h3Style}>Step 2 — Choose Your Shape</h3>
          <p style={pStyle}>
            Shape affects both the visual spread and the rate-per-carat. <Link href="/round-cut-diamond" style={{ color: "var(--gold)" }}>Round Brilliant</Link> is the most expensive per carat because cutting it wastes the most rough diamond. <Link href="/oval-cut-diamond" style={{ color: "var(--gold)" }}>Oval</Link> and <Link href="/marquise-cut-diamond" style={{ color: "var(--gold)" }}>Marquise</Link> cut diamonds appear 10–20% larger than a Round of the same carat weight, giving excellent visual impact for the price.
          </p>
          <p style={pStyle}>
            Step cuts like <Link href="/emerald-cut-diamond" style={{ color: "var(--gold)" }}>Emerald</Link> and <Link href="/asscher-cut-diamond" style={{ color: "var(--gold)" }}>Asscher</Link> demand higher clarity grades (VS1 or above) because their open facets act like windows — inclusions are far more visible than in a <Link href="/cushion-cut-diamond" style={{ color: "var(--gold)" }}>Cushion</Link> or <Link href="/radiant-cut-diamond" style={{ color: "var(--gold)" }}>Radiant</Link> that hides clarity with crushed-ice scintillation.
          </p>

          <h3 style={h3Style}>Step 3 — Dial in Carat Weight</h3>
          <p style={pStyle}>
            Move the slider and watch how price changes at the magic numbers. The <strong>Scarcity Power Principle</strong> governs carat pricing: as diamonds grow larger, gem-quality rough becomes exponentially rarer. In our data, a natural 2.00ct costs about 5 to 7 times a 1.00ct of the same grade, not double. See our <Link href="/diamond-size-chart" style={{ color: "var(--gold)" }}>diamond size chart</Link> to understand how carat weight translates to millimeter spread across different shapes.
          </p>

          <h3 style={h3Style}>Step 4 — Calibrate the 4Cs</h3>
          <p style={pStyle}>
            Enter the exact grades from your GIA certificate. Our engine rewards the value sweet spots — combinations where visual beauty exceeds the certificate price. For a deep education on how each grade affects both beauty and market value, our <Link href="/diamond-4cs" style={{ color: "var(--gold)" }}>Diamond 4Cs guide</Link> covers every variable with current data. The <Link href="/diamond-cut-guide" style={{ color: "var(--gold)" }}>cut guide</Link> is especially important: a D-IF diamond looks flat if the cut is poor.
          </p>

          <blockquote style={quoteStyle}>
            <p style={{ fontFamily: "var(--body)", fontSize: "0.95rem", color: "#333", lineHeight: 1.7, marginBottom: "0.5rem" }}>
              &ldquo;The secret to a professional audit is understanding the Paper vs Eye gap. A diamond price calculator gives you the market truth on paper, but my goal is to help you find the stone that out-performs its price tag in person — the ones where the light performance makes the number feel irrelevant.&rdquo;
            </p>
            <p style={{ fontFamily: "var(--body)", fontSize: "0.78rem", color: "var(--gold)", fontWeight: 600 }}>
              Farzana Hasan, Lead Diamond Critic
            </p>
          </blockquote>

          {/* 4Cs Price Impact Table */}
          <h2 style={h2Style}>The 4Cs Price Impact: What Each Variable Costs You</h2>
          <p style={pStyle}>
            Not all grading variables carry equal financial weight. Here is exactly how much each factor moves the needle on a 1.00ct natural round diamond, plus the smart buyer&apos;s verdict on each.
          </p>

          <div style={{ overflowX: "auto", marginBottom: "1.5rem" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "var(--body)", fontSize: "0.88rem" }}>
              <thead>
                <tr style={{ background: "#111", color: "#fff" }}>
                  <th style={{ padding: "10px 14px", textAlign: "left", fontWeight: 600 }}>4C Variable</th>
                  <th style={{ padding: "10px 14px", textAlign: "left", fontWeight: 600 }}>Price Range Impact</th>
                  <th style={{ padding: "10px 14px", textAlign: "left", fontWeight: 600 }}>Top Grade Premium</th>
                  <th style={{ padding: "10px 14px", textAlign: "left", fontWeight: 600 }}>What This Means for You</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Cut (Ideal → Good)", `~${CUT_DROP}% price drop`, "Ideal = 100% baseline", "The cheapest C to get right. A poorly cut D-IF looks dull, so buy Excellent or Ideal."],
                  ["Color (D → J)", `~${100 - J_OF_D}% price range`, `D = 100%, J = ${J_OF_D}%`, `G–H is the sweet spot. Looks colorless in white gold, saves ${GH_SAVE[0]}–${GH_SAVE[1]}% vs D.`],
                  ["Clarity (IF → SI1)", `~${100 - SI1_OF_IF}% price range`, `IF = 100%, SI1 = ${SI1_OF_IF}%`, "VS2 is eye-clean. No need to pay the IF museum-grade premium for a wearable ring."],
                  ["Carat Weight (0.5 → 2.0ct)", `About ${SIZE_X}x the price`, "Jumps at magic numbers", `Stay under magic numbers: 0.90ct instead of 1.00ct saves about ${SAVE_09}% for the same visual spread.`],
                ].map(([v, r, t, w], i) => (
                  <tr key={i} style={{ background: i % 2 === 0 ? "#fafaf8" : "#fff", borderBottom: "1px solid #eee" }}>
                    <td style={{ padding: "10px 14px", fontWeight: 600, color: "#111" }}>{v}</td>
                    <td style={{ padding: "10px 14px", color: "#555" }}>{r}</td>
                    <td style={{ padding: "10px 14px", color: "#555" }}>{t}</td>
                    <td style={{ padding: "10px 14px", color: "#333" }}>{w}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Carat Magic Numbers */}
          <h2 style={h2Style}>The Magic Number Strategy: How to Save {MAGIC_LO}–{MAGIC_HI}% on Carat Weight</h2>
          <p style={pStyle}>
            Pros hunt for what we call <strong>Under-Sizes</strong>. Most people want a full 1.00ct. In our data, 0.90–0.96ct stones trade about {MAGIC[1][2]}% below 1.00ct stones. The physical size difference between a 0.95ct and a 1.00ct Round Brilliant is less than 0.1mm in diameter — invisible to the naked eye when set in a ring.
          </p>
          <p style={pStyle}>
            The same principle applies at every magic number. Use the calculator to compare a 0.90ct vs 1.00ct with identical 4Cs — the gap will show you exactly how many dollars you save by staying under the cliff. The savings are real and they are significant.
          </p>

          <div style={{ overflowX: "auto", marginBottom: "1.5rem" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "var(--body)", fontSize: "0.88rem" }}>
              <thead>
                <tr style={{ background: "#111", color: "#fff" }}>
                  <th style={{ padding: "10px 14px", textAlign: "left", fontWeight: 600 }}>Magic Number</th>
                  <th style={{ padding: "10px 14px", textAlign: "left", fontWeight: 600 }}>Under-Size Sweet Spot</th>
                  <th style={{ padding: "10px 14px", textAlign: "left", fontWeight: 600 }}>Typical Savings</th>
                  <th style={{ padding: "10px 14px", textAlign: "left", fontWeight: 600 }}>What This Means</th>
                </tr>
              </thead>
              <tbody>
                {MAGIC.map(([m, u, sv, w]) => [m, u, `About ${sv}%`, w]).map(([m, u, s, w], i) => (
                  <tr key={i} style={{ background: i % 2 === 0 ? "#fafaf8" : "#fff", borderBottom: "1px solid #eee" }}>
                    <td style={{ padding: "10px 14px", fontWeight: 600, color: "#111" }}>{m}</td>
                    <td style={{ padding: "10px 14px", color: "#555" }}>{u}</td>
                    <td style={{ padding: "10px 14px", color: "#555" }}>{s}</td>
                    <td style={{ padding: "10px 14px", color: "#333" }}>{w}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Shape Premium Hierarchy */}
          <h2 style={h2Style}>Shape Price Hierarchy: Which Diamond Shapes Give the Best Value</h2>
          <p style={pStyle}>
            Every diamond shape has a different <strong>yield from the rough</strong> — the percentage of original crystal preserved after cutting. Shapes with lower yield require more raw material, driving up the price-per-carat. Demand matters too, so the gap between shapes moves over time. The table below uses our live 1 carat G-VS1 natural prices. Refer to our <Link href="/diamond-shapes-guide" style={{ color: "var(--gold)" }}>complete diamond shapes guide</Link> for detailed proportions and style comparisons.
          </p>

          <div style={{ overflowX: "auto", marginBottom: "1.5rem" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "var(--body)", fontSize: "0.88rem" }}>
              <thead>
                <tr style={{ background: "#111", color: "#fff" }}>
                  <th style={{ padding: "10px 14px", textAlign: "left", fontWeight: 600 }}>Shape</th>
                  <th style={{ padding: "10px 14px", textAlign: "left", fontWeight: 600 }}>Price vs Round (1 ct G-VS1)</th>
                  <th style={{ padding: "10px 14px", textAlign: "left", fontWeight: 600 }}>Visual Size Bonus</th>
                  <th style={{ padding: "10px 14px", textAlign: "left", fontWeight: 600 }}>What This Means</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Round Brilliant", `Baseline (${"$" + Math.round(ROUND_1CT).toLocaleString("en-US")})`, "—", "Max brilliance. Highest resale liquidity. The shape every other one is priced against."],
                  ["Princess", vsRound("princess"), "Similar spread", "Best for square settings. Modern geometric look."],
                  ["Cushion", vsRound("cushion"), "Slightly larger face-up", "Romantic, vintage appeal. See our cushion vs round guide."],
                  ["Oval", vsRound("oval"), "+10–15% larger face-up", "Looks bigger for its weight. Makes fingers look slender. Very popular right now."],
                  ["Emerald", vsRound("emerald"), "Longer face-up", "Step-cut glamour. Demands VS1+ clarity due to open facets."],
                  ["Pear", vsRound("pear"), "+15% elongation", "Unique hybrid. Slimming on the finger."],
                  ["Marquise", vsRound("marquise"), "+20% larger face-up", "Maximum elongation. Dramatic silhouette."],
                  ["Radiant", vsRound("radiant"), "Compact spread", "Crushed-ice brilliance. Hides inclusions well — allows SI1 at this shape."],
                  ["Asscher", vsRound("asscher"), "Smaller face-up", "Art Deco step cut. Hall-of-mirrors effect. Needs high clarity."],
                  ["Heart", vsRound("heart"), "Varies by ratio", "Novelty shape. Lower resale liquidity. Best as a sentimental gift."],
                ].map(([s, p, v, w], i) => (
                  <tr key={i} style={{ background: i % 2 === 0 ? "#fafaf8" : "#fff", borderBottom: "1px solid #eee" }}>
                    <td style={{ padding: "10px 14px", fontWeight: 600, color: "#111" }}>{s}</td>
                    <td style={{ padding: "10px 14px", color: "#555" }}>{p}</td>
                    <td style={{ padding: "10px 14px", color: "#555" }}>{v}</td>
                    <td style={{ padding: "10px 14px", color: "#333" }}>{w}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={pStyle}>
            Want one shape priced in detail? Try our <Link href="/round-diamond-price-calculator" style={{ color: "var(--gold)" }}>round diamond price calculator</Link>, <Link href="/oval-diamond-price-calculator" style={{ color: "var(--gold)" }}>oval diamond price calculator</Link> or <Link href="/pear-diamond-price-calculator" style={{ color: "var(--gold)" }}>pear diamond price calculator</Link>. We also have a <Link href="/cushion-cut-diamond-price-calculator" style={{ color: "var(--gold)" }}>cushion cut diamond price calculator</Link> and an <Link href="/emerald-cut-diamond-price-calculator" style={{ color: "var(--gold)" }}>emerald cut diamond price calculator</Link>. Shopping for a heart shape? Try the <Link href="/heart-diamond-price-calculator" style={{ color: "var(--gold)" }}>heart diamond price calculator</Link>. For a square shape, use the <Link href="/princess-cut-diamond-price-calculator" style={{ color: "var(--gold)" }}>princess cut diamond price calculator</Link>. For a rectangle with sparkle, try the <Link href="/radiant-cut-diamond-price-calculator" style={{ color: "var(--gold)" }}>radiant cut diamond price calculator</Link>. Each one uses that shape&apos;s own listings. For lab-grown stones, try the <Link href="/lab-diamond-price-calculator" style={{ color: "var(--gold)" }}>lab diamond price calculator</Link>. For pink, yellow or blue, use the <Link href="/colored-diamond-price-calculator" style={{ color: "var(--gold)" }}>colored diamond price calculator</Link>. For a square step cut, use the <Link href="/asscher-cut-diamond-price-calculator" style={{ color: "var(--gold)" }}>asscher cut diamond price calculator</Link>. For a long, pointed shape, use the <Link href="/marquise-diamond-price-calculator" style={{ color: "var(--gold)" }}>marquise diamond price calculator</Link>.
          </p>

          {/* Natural vs Lab */}
          <h2 style={h2Style}>Natural vs Lab-Grown: The 2-Category Price Reality</h2>
          <p style={pStyle}>
            Our calculator treats natural and lab-grown as two entirely separate economic categories. They are not competing products — they serve different financial purposes.
          </p>

          <h3 style={h3Style}>Natural Diamonds: The Finite Store of Value</h3>
          <p style={pStyle}>
            Natural diamonds are billions of years old and exist in a fixed quantity. As major mines deplete, the cost of extraction rises and the supply of gem-quality rough contracts. When you calculate the price of a natural stone, you are looking at an asset tied to genuine geological scarcity. High-quality naturals — specifically those with Triple Excellent GIA scores — show strong price resilience. For natural stone pricing by cut grade, see our <Link href="/diamond-cut-guide" style={{ color: "var(--gold)" }}>diamond cut guide</Link>.
          </p>

          <h3 style={h3Style}>Lab-Grown Diamonds: The Utility Purchase</h3>
          <p style={pStyle}>
            Lab-grown diamonds are physically and chemically identical to natural stones. The difference is economic origin. Because they are manufactured, their diamond price follows the technology curve — downward as production efficiency improves. We classify lab-grown as <em>Utility Assets</em>: they give maximum visual size for minimum spend, but they carry no long-term store-of-value characteristic. Use the calculator to verify you are paying the current manufactured benchmark, not an inflated retail markup.
          </p>
          <p style={pStyle}>
            For what stones typically resell for, check our <Link href="/diamond-resale-value-calculator" style={{ color: "var(--gold)" }}>Diamond Resale Value Calculator</Link>. It shows the resale gap between natural and lab-grown, with sources.
          </p>

          <blockquote style={quoteStyle}>
            <p style={{ fontFamily: "var(--body)", fontSize: "0.95rem", color: "#333", lineHeight: 1.7, marginBottom: "0.5rem" }}>
              &ldquo;If a lab-grown quote sits far above the calculator&apos;s range, ask why. I&apos;ve seen lab stones quoted at natural-diamond prices. Run the numbers before you sign anything.&rdquo;
            </p>
            <p style={{ fontFamily: "var(--body)", fontSize: "0.78rem", color: "var(--gold)", fontWeight: 600 }}>
              Farzana Hasan, Lead Diamond Critic
            </p>
          </blockquote>

          {/* Cut Deep Dive */}
          <h2 style={h2Style}>Cut Quality: The Variable That Overrides Everything Else</h2>
          <p style={pStyle}>
            Cut is the only 4C where human craftsmanship affects the diamond&apos;s visual performance. A D-Flawless diamond looks like a dull piece of glass with a poor cut. A well-cut G-VS2 beats it every time in real life. The price gap is small, so cut is the cheapest C to get right.
          </p>
          <p style={pStyle}>
            When you drop from Ideal to Good cut, you save only about {CUT_DROP}% on price. You give up a lot of sparkle for that. The economics do not favor it. For a detailed breakdown of proportion targets like table %, depth %, and crown angles, our <Link href="/diamond-cut-guide" style={{ color: "var(--gold)" }}>cut grade guide</Link> explains exactly what numbers to insist on from your seller.
          </p>

          {/* Color Deep Dive */}
          <h2 style={h2Style}>Color Grading: Where Your Money Is Going</h2>
          <p style={pStyle}>
            The <Link href="/diamond-color-scale" style={{ color: "var(--gold)" }}>diamond color scale</Link> runs from D (colorless) to Z (light yellow). D is the mathematical perfection baseline, but it is rare and expensive. The practical truth: G and H color diamonds appear colorless to the naked eye when set in white gold or platinum. The difference between a D and a G in terms of appearance is invisible without a comparison loupe.
          </p>
          <p style={pStyle}>
            For specific color grades: our guide on <Link href="/d-color-diamond" style={{ color: "var(--gold)" }}>D color diamonds</Link>, <Link href="/e-color-diamond" style={{ color: "var(--gold)" }}>E color diamonds</Link>, and <Link href="/f-color-diamond" style={{ color: "var(--gold)" }}>F color diamonds</Link> covers the colorless tier. For value, our <Link href="/g-color-diamond" style={{ color: "var(--gold)" }}>G color</Link> and <Link href="/h-color-diamond" style={{ color: "var(--gold)" }}>H color</Link> guides show exactly what you get for giving up the top tier.
          </p>

          {/* Clarity Deep Dive */}
          <h2 style={h2Style}>Clarity: Don&apos;t Pay for What You Can&apos;t See</h2>
          <p style={pStyle}>
            The Diamond Critics philosophy on clarity is simple: <em>never pay for a clarity grade your eye cannot verify.</em> An Internally Flawless (IF) diamond is a museum-grade asset. A VS1 or VS2 diamond is <strong>eye-clean</strong> — no inclusions visible to the naked eye at standard viewing distance. Our <Link href="/diamond-clarity-chart" style={{ color: "var(--gold)" }}>diamond clarity chart</Link> maps out exactly where the eye-clean threshold falls for each shape.
          </p>
          <p style={pStyle}>
            Step-cut shapes (Emerald, Asscher) are the exception. Their large, open facets act like windows into the stone — inclusions visible under 10× magnification often become visible to the naked eye in these shapes. For step cuts, target VS1 at minimum.
          </p>

          {/* Fluorescence */}
          <h2 style={h2Style}>Fluorescence: The Price Modifier Most People Miss</h2>
          <p style={pStyle}>
            Fluorescence is not graded in the 4Cs but it moves the price meaningfully. In D–F color diamonds, Strong Blue fluorescence typically causes a 10–15% price discount because it can create a hazy or milky appearance in direct sunlight. In I–J color stones, Medium Blue fluorescence can actually improve appearance — making the stone appear whiter — which allows you to buy a lower color grade for less money with no visual penalty.
          </p>
          <p style={pStyle}>
            If you find a stone priced well below the calculator&apos;s range with strong fluorescence, it may be a legitimate value buy. Request ASET or Idealscope imagery to verify there is no haziness before committing.
          </p>

          {/* Where to Buy */}
          <h2 style={h2Style}>Where to Find Stones Below the Typical Price</h2>
          <p style={pStyle}>
            Once you have your target price from the calculator, the next step is finding certified stones at that number in live market inventory. The largest certified inventory with live pricing is searchable by all 4Cs filters.
          </p>

          <div style={{ background: "#fafaf8", border: "1px solid #e8e4dc", padding: "1.5rem 1.75rem", marginBottom: "1.5rem" }}>
            <p style={{ fontFamily: "var(--body)", fontSize: "0.9rem", fontWeight: 700, color: "#111", marginBottom: "0.75rem" }}>
              Search Live Diamond Inventory by Shape →
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
              {[
                ["Round", "round-cut"], ["Oval", "oval-cut"], ["Cushion", "cushion-cut"], ["Emerald", "emerald-cut"],
                ["Pear", "pear-shaped"], ["Marquise", "marquise-cut"], ["Princess", "princess-cut"], ["Radiant", "radiant-cut"],
              ].map(([label, shape]) => (
                <a
                  key={shape}
                  href={`https://www.bluenile.com/diamonds?Shape=${shape}&a_aid=69d7c31a91b8d&a_cid=55e51e63&chan=Calculator`}
                  target="_blank"
                  rel="sponsored noopener noreferrer"
                  style={{
                    display: "inline-block",
                    padding: "6px 14px",
                    background: "#111",
                    color: "#fff",
                    fontFamily: "var(--body)",
                    fontSize: "0.78rem",
                    fontWeight: 600,
                    textDecoration: "none",
                    letterSpacing: "0.04em",
                  }}
                >
                  {label} →
                </a>
              ))}
            </div>
            <p style={{ fontFamily: "var(--body)", fontSize: "0.78rem", color: "#777", marginTop: "0.75rem" }}>
              Every stone has a grading report. Filter by cut, color, clarity and carat to find stones below the typical price.
            </p>
          </div>

          <p style={pStyle}>
            For a full review of where Diamond Critics recommends purchasing — including which retailers price most competitively — see our <Link href="/category/diamond-retailer-reviews" style={{ color: "var(--gold)" }}>diamond retailer reviews</Link>.
          </p>

          <blockquote style={quoteStyle}>
            <p style={{ fontFamily: "var(--body)", fontSize: "0.95rem", color: "#333", lineHeight: 1.7, marginBottom: "0.5rem" }}>
              &ldquo;After running the calculator, compare plenty of stones in your range. Prices for the same grade vary more than you&apos;d think. Two natural 1.50ct G-VS1 cushions in our data were $6,720 apart.&rdquo;
            </p>
            <p style={{ fontFamily: "var(--body)", fontSize: "0.78rem", color: "var(--gold)", fontWeight: 600 }}>
              Farzana Hasan, Lead Diamond Critic
            </p>
          </blockquote>

          {/* Methodology */}
          <h2 style={h2Style}>Calculator Methodology: How We Build the Price Estimate</h2>
          <p style={pStyle}>
            The calculator uses a price model trained on {TOTAL} real certified diamond listings we checked ourselves: {NAT.n.toLocaleString("en-US")} natural and {LABM.n.toLocaleString("en-US")} lab-grown, across 10 shapes. Natural and lab-grown stones each get their own model, because their prices behave very differently.
          </p>
          <p style={pStyle}>
            The model learns how price changes with carat weight, color, clarity and shape. Two safety rules sit on top: a better grade never costs less than a worse one, and a bigger stone never costs less than a smaller one. Where our data is thin, the result is marked as a rough estimate. Lab-grown stones below G color are one example.
          </p>
          <p style={pStyle}>
            We tested it on listings it had never seen. Lab-grown estimates were typically within {LABM.medianErrorPct}% of the real price, and natural estimates within {NAT.medianErrorPct}%. Natural prices vary more for the same grade, so the natural range is wider. Natural prices were last checked in {monthYear(NM.newestPriceDate)}, lab-grown prices in {monthYear(LM.newestPriceDate)}.
          </p>

          {/* FAQ */}
          <h2 style={h2Style}>Frequently Asked Questions</h2>

          {FAQS.map(({ q, a }, i) => (
            <div key={i} style={{ marginBottom: "1.25rem", borderBottom: "1px solid #eee", paddingBottom: "1.25rem" }}>
              <h3 style={{ ...h3Style, marginTop: 0 }}>{q}</h3>
              <p style={{ ...pStyle, marginBottom: 0 }}>{a}</p>
            </div>
          ))}

          {/* See Also */}
          <h2 style={h2Style}>See Also</h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem 1.5rem", fontFamily: "var(--body)", fontSize: "0.9rem" }}>
            {[
              ["/diamond-resale-value-calculator", "Diamond Resale Value Calculator"],
              ["/round-diamond-price-calculator", "Round Diamond Price Calculator"],
              ["/oval-diamond-price-calculator", "Oval Diamond Price Calculator"],
              ["/cushion-cut-diamond-price-calculator", "Cushion Cut Diamond Price Calculator"],
              ["/pear-diamond-price-calculator", "Pear Diamond Price Calculator"],
              ["/heart-diamond-price-calculator", "Heart Diamond Price Calculator"],
              ["/princess-cut-diamond-price-calculator", "Princess Cut Diamond Price Calculator"],
              ["/radiant-cut-diamond-price-calculator", "Radiant Cut Diamond Price Calculator"],
              ["/asscher-cut-diamond-price-calculator", "Asscher Cut Diamond Price Calculator"],
              ["/marquise-diamond-price-calculator", "Marquise Diamond Price Calculator"],
              ["/emerald-cut-diamond-price-calculator", "Emerald Cut Diamond Price Calculator"],
              ["/lab-diamond-price-calculator", "Lab Diamond Price Calculator"],
              ["/colored-diamond-price-calculator", "Colored Diamond Price Calculator"],
              ["/diamond-4cs", "The Diamond 4Cs Explained"],
              ["/diamond-prices", "Current Diamond Prices"],
              ["/diamond-cut-guide", "Diamond Cut Grade Guide"],
              ["/diamond-color-scale", "Diamond Color Scale"],
              ["/diamond-clarity-chart", "Diamond Clarity Chart"],
              ["/diamond-size-chart", "Diamond Size Chart"],
              ["/diamond-shapes-guide", "All Diamond Shapes Guide"],
              ["/lab-grown-vs-natural-diamond-price", "Lab-Grown vs Natural Price"],
              ["/round-cut-diamond", "Round Cut Diamond Guide"],
              ["/oval-cut-diamond", "Oval Cut Diamond Guide"],
              ["/emerald-cut-diamond", "Emerald Cut Diamond Guide"],
              ["/cushion-cut-diamond", "Cushion Cut Diamond Guide"],
              ["/d-color-diamond", "D Color Diamond"],
              ["/f-color-diamond", "F Color Diamond"],
              ["/category/diamond-retailer-reviews", "Diamond Retailer Reviews"],
            ].map(([href, label]) => (
              <Link
                key={href}
                href={href}
                style={{ color: "var(--gold)", textDecoration: "none", lineHeight: 1.6 }}
              >
                → {label}
              </Link>
            ))}
          </div>

        </div>
      </div>
    </>
  );
}
