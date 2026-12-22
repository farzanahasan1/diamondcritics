// Shared data helpers + page frame for the per-color diamond price calculator pages.
import Link from "next/link";
import ColoredDiamondCalculator from "@/components/ColoredDiamondCalculator";
import cModel from "@/data/colored-model.json";
import { fullFacts } from "@/lib/coloredFacts";
import {
  coloredBand, coloredSearchUrl, coloredStoneUrl, hasEstimate, caratRange, modifiersFor,
  COLOR_LABEL, COLORED_PAGES, type ColoredModel, type ColoredStone, type ColorKey, type Kind, type KindFacts,
} from "@/lib/coloredModel";
import { prose, h2Style, h3Style, pStyle, gold, aff, Quote, Table, chunks, Hero, AUTHOR, PUBLISHER } from "@/components/CalcPageParts";

export const CM = cModel as unknown as ColoredModel;
export const fmt = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
export const fmtK = (n: number) => (n >= 1e6 ? "$" + (n / 1e6).toFixed(1).replace(/\.0$/, "") + "M" : n >= 1000 ? "$" + Math.round(n / 1000) + "K" : "$" + Math.round(n));
export const pct = (r: number) => Math.round(Math.abs(r) * 100);
export const monthYear = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
export const UPDATED = monthYear(CM.newestPriceDate);
export const HUB = "/colored-diamond-price-calculator";

type Opt = { intensity?: string; clarity?: string; shape?: string; modifier?: string };

/** Everything a color page needs: reference grades (the most common in our data), bands, links, real stones. */
export function kit(color: ColorKey) {
  const facts = (k: Kind): KindFacts => fullFacts(CM, color, k === "lab" ? "Lab" : "Natural");
  const top = (l?: [string, number][]) => (l ?? [])[0]?.[0] ?? "";
  const ref = (k: Kind) => {
    const f = facts(k);
    return { intensity: top(f.intensities), clarity: (f.clarities ?? []).find(([c]) => c !== "CO")?.[0] ?? "VS1", shape: top(f.shapes) || "Round", modifier: modifiersFor(CM, color, k)[0] ?? "" };
  };
  const RN = ref("natural"), RL = ref("lab");
  const nat = (ct: number, o: Opt = {}) => coloredBand(CM, { color, kind: "natural", carat: ct, ...RN, ...o });
  const lab = (ct: number, o: Opt = {}) => coloredBand(CM, { color, kind: "lab", carat: ct, ...RL, ...o });
  const natUrl = coloredSearchUrl(color, "natural"), labUrl = coloredSearchUrl(color, "lab");
  const S = (s?: ColoredStone, label = true) => s
    ? <a href={coloredStoneUrl(s[10])} {...aff}>{label ? `${s[2].toFixed(2)} ct ${s[3]} ${s[4]} ${s[6]}, ${s[5] === "CO" ? "color-only report" : s[5]} — ` : ""}{fmt(s[8])}</a>
    : <span style={{ color: "#999" }}>None for sale at this size</span>;
  const EN = ({ v, b }: { v: number; b?: { p10: number; p90: number } }) => <a href={coloredSearchUrl(color, "natural", b)} {...aff}>{fmt(v)}</a>;
  const EL = ({ v, b }: { v: number; b?: { p10: number; p90: number } }) => <a href={coloredSearchUrl(color, "lab", b)} {...aff}>{fmt(v)}</a>;
  const ex = (k: Kind, key: string) => facts(k).examples?.[key];
  /** First real example found among these keys. */
  const exAny = (k: Kind, keys: string[]) => keys.map((x) => ex(k, x)).find(Boolean);
  const count = (k: Kind, what: "intensities" | "clarities" | "shapes" | "hues", key: string) => (facts(k)[what] ?? []).find(([x]) => x === key)?.[1] ?? 0;
  return {
    color, L: COLOR_LABEL[color], l: COLOR_LABEL[color].toLowerCase(), NAT: facts("natural"), LAB: facts("lab"), RN, RL,
    hasNat: hasEstimate(CM, color, "natural"), hasLab: hasEstimate(CM, color, "lab"),
    natRange: caratRange(CM, color, "natural"), labRange: caratRange(CM, color, "lab"),
    nat, lab, natUrl, labUrl, S, EN, EL, ex, exAny, count,
    acc: { nat: CM.natural.accuracy.byColor[color], lab: CM.lab.accuracy.byColor[color] },
  };
}

export interface FAQ { q: string; a: string; link?: "nat" | "lab" }

/** Page frame: schema, breadcrumbs, hero, calculator, image, body, how-to, recent update, FAQs, See Also. */
export function ColoredPageShell(p: {
  color: ColorKey; slug: string; title: string; desc: string; hook: string; intro: React.ReactNode;
  about: string[]; faqs: FAQ[]; steps: { name: string; text: string }[]; children: React.ReactNode;
  start?: Partial<Record<Kind, { clarity?: string; modifier?: string }>>; defaultKind?: Kind;
  noEstimateNote?: Partial<Record<string, React.ReactNode>>; stepsQuote?: React.ReactNode; datePublished?: string;
}) {
  const K = kit(p.color);
  const V = ["pink", "red", "yellow", "blue", "green", "purple", "orange", "brown", "gray"].indexOf(p.color); // varies shared wording per page
  const URL = `https://diamondcritics.com/${p.slug}`;
  const FEATURE = `https://diamondcritics.com/images/${p.slug}.jpg`;
  const name = `${K.L} Diamond Price Calculator`;
  const nN = K.NAT.n ?? 0, nL = K.LAB.n ?? 0, nAll = (nN + nL).toLocaleString("en-US");
  const published = p.datePublished ?? "2026-12-15";
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      PUBLISHER, AUTHOR,
      { "@type": "WebPage", "@id": `${URL}#page`, url: URL, name: p.title, description: p.desc, isPartOf: { "@type": "WebSite", name: "Diamond Critics", url: "https://diamondcritics.com" },
        primaryImageOfPage: { "@type": "ImageObject", url: FEATURE, width: 1500, height: 1000 }, author: { "@id": AUTHOR["@id"] }, publisher: { "@id": PUBLISHER["@id"] },
        datePublished: published, dateModified: CM.newestPriceDate, inLanguage: "en-US", mainEntity: { "@id": `${URL}#tool` } },
      { "@type": "Article", "@id": `${URL}#article`, headline: p.title, description: p.desc, image: FEATURE, author: { "@id": AUTHOR["@id"] }, publisher: { "@id": PUBLISHER["@id"] },
        datePublished: published, dateModified: CM.newestPriceDate, mainEntityOfPage: { "@id": `${URL}#page` }, about: p.about },
      { "@type": "WebApplication", "@id": `${URL}#tool`, name, alternateName: [`${K.L} Diamond Value Calculator`, `${K.L} Diamond Price Chart`], url: URL,
        description: `Free calculator that prices natural and lab-grown ${K.l} diamonds from ${nAll} real retail listings.`,
        applicationCategory: "FinanceApplication", operatingSystem: "Web Browser", browserRequirements: "Requires JavaScript", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [`${K.L} diamond price by intensity, hue, shape, carat and clarity`, "Natural and lab-grown", "Price per carat", "Other colors side by side", "Price quote checker", `Real ${K.l} diamonds near your pick`, `${K.L} diamond price chart`],
        author: { "@id": AUTHOR["@id"] }, publisher: { "@id": PUBLISHER["@id"] }, image: FEATURE, datePublished: published, dateModified: CM.newestPriceDate },
      { "@type": "Dataset", "@id": `${URL}#data`, name: `${K.L} Diamond Retail Price Snapshot`,
        description: `${nAll} natural and lab-grown ${K.l} diamond retail listings with carat, intensity, hue, clarity, shape, grading lab and price, checked on ${UPDATED}.`,
        creator: { "@id": PUBLISHER["@id"] }, url: URL, temporalCoverage: CM.newestPriceDate, isAccessibleForFree: true, license: "https://creativecommons.org/licenses/by/4.0/",
        variableMeasured: ["carat weight", "color intensity", "hue", "clarity", "shape", "grading lab", "price (USD)"] },
      { "@type": "FAQPage", "@id": `${URL}#faq`, mainEntity: p.faqs.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
      { "@type": "HowTo", "@id": `${URL}#howto`, name: `How to Check a ${K.L} Diamond's Price`, totalTime: "PT1M", step: p.steps.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.name, text: s.text, url: `${URL}#calculator` })) },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://diamondcritics.com" },
        { "@type": "ListItem", position: 2, name: "Calculators", item: "https://diamondcritics.com/calculators" },
        { "@type": "ListItem", position: 3, name: "Colored Diamond Price Calculator", item: `https://diamondcritics.com${HUB}` },
        { "@type": "ListItem", position: 4, name, item: URL },
      ] },
    ],
  };
  const others = (Object.keys(COLORED_PAGES) as ColorKey[]).filter((c) => c !== p.color);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Hero
        crumbs={[{ name: "Home", href: "/" }, { name: "Calculators", href: "/calculators" }, { name: "Colored Diamond Price Calculator", href: HUB }, { name }]}
        kicker={`${nAll} real ${K.l} diamonds · Updated ${UPDATED}`} h1={name} hook={p.hook} intro={p.intro}
      />
      <div style={{ background: "#f6f4ef" }}>
        <ColoredDiamondCalculator fixedColor={p.color} defaultKind={p.defaultKind ?? (K.hasNat ? "natural" : "lab")} start={p.start} noEstimateNote={p.noEstimateNote} />
      </div>
      <div style={{ background: "#fff", padding: "3.5rem 0 5rem" }}>
        <div style={prose}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/images/${p.slug}.jpg`} alt={`${name} showing natural and lab ${K.l} diamond prices by carat`} width={1500} height={1000} loading="lazy" style={{ width: "100%", height: "auto", display: "block", marginBottom: "2.5rem" }} />

          {p.children}

          <h2 style={h2Style}>How to Buy {/^[AEIOU]/.test(K.L) ? "an" : "a"} {K.L} Diamond: {p.steps.length} Steps</h2>
          <ol style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            {p.steps.map((s) => <li key={s.name} style={{ marginBottom: "0.5rem" }}><strong>{s.name}.</strong> {s.text}</li>)}
          </ol>
          <p style={pStyle}>{[
            <>Before you pay, verify the report. GIA numbers check out on <a key="g" href="https://www.gia.edu/report-check-landing" target="_blank" rel="noopener noreferrer" style={gold}>GIA Report Check</a>, and IGI numbers on the <a key="i" href="https://www.igi.org/verify-your-report/" target="_blank" rel="noopener noreferrer" style={gold}>IGI website</a>.</>,
            <>The report is your proof. Type the number into <a key="g" href="https://www.gia.edu/report-check-landing" target="_blank" rel="noopener noreferrer" style={gold}>GIA Report Check</a> or the <a key="i" href="https://www.igi.org/verify-your-report/" target="_blank" rel="noopener noreferrer" style={gold}>IGI report lookup</a> and match every grade.</>,
            <>Never skip the paperwork. A real {K.l} diamond comes with a report you can look up on <a key="g" href="https://www.gia.edu/report-check-landing" target="_blank" rel="noopener noreferrer" style={gold}>GIA</a> or <a key="i" href="https://www.igi.org/verify-your-report/" target="_blank" rel="noopener noreferrer" style={gold}>IGI</a>.</>,
            <>One minute of checking saves a costly mistake. Enter the report number at <a key="g" href="https://www.gia.edu/report-check-landing" target="_blank" rel="noopener noreferrer" style={gold}>GIA Report Check</a> or on the <a key="i" href="https://www.igi.org/verify-your-report/" target="_blank" rel="noopener noreferrer" style={gold}>IGI site</a>.</>,
          ][V % 4]} {[
            `For a natural ${K.l} diamond, the report must say natural color.`,
            `Look for the words "natural color" on any mined ${K.l} stone.`,
            `If the stone is sold as natural, the color origin line should say so.`,
            `A treated or lab ${K.l} costs far less, so the color origin line matters most.`,
          ][(V + 1) % 4]}</p>
          {p.stepsQuote && <Quote>{p.stepsQuote}</Quote>}

          <h2 style={h2Style}>Recent Update — {UPDATED}</h2>
          <p style={pStyle}>
            {[
              `This month we priced ${nAll} ${K.l} diamonds: ${nN.toLocaleString("en-US")} natural and ${nL.toLocaleString("en-US")} lab-grown. Every number on this page comes from that scan.`,
              `Our ${UPDATED} scan covered ${nAll} ${K.l} diamonds, ${nN.toLocaleString("en-US")} natural and ${nL.toLocaleString("en-US")} lab-grown. The calculator and tables now use those prices.`,
              `We refreshed this page with ${nAll} ${K.l} diamonds for sale in ${UPDATED}. That's ${nN.toLocaleString("en-US")} natural and ${nL.toLocaleString("en-US")} lab-grown stones.`,
              `New data this month: ${nAll} ${K.l} diamonds, split ${nN.toLocaleString("en-US")} natural and ${nL.toLocaleString("en-US")} lab-grown. The model behind the calculator was rebuilt from them.`,
            ][V % 4]}
          </p>
          {((K.hasNat && K.acc.nat && K.acc.nat.tested >= 10) || (K.hasLab && K.acc.lab && K.acc.lab.tested >= 10)) && (
            <p style={pStyle}>
              {["To test accuracy, we hid some stones from the model and priced them blind.", "We test the estimates on stones the model never saw.", "To keep it honest, we checked the model against stones it hadn't seen.", "Accuracy check: we priced held-back stones without showing the model their prices."][V % 4]}
              {K.hasNat && K.acc.nat && K.acc.nat.tested >= 10 ? ` Natural ${K.l} estimates missed by ${pct(K.acc.nat.medianError)}% on a typical stone.` : ""}
              {K.hasLab && K.acc.lab && K.acc.lab.tested >= 10 ? ` Lab ${K.l} estimates missed by ${pct(K.acc.lab.medianError)}%.` : ""}
            </p>
          )}

          <h2 style={h2Style}>Frequently Asked Questions</h2>
          {p.faqs.map((f) => (
            <div key={f.q}>
              <h3 style={h3Style}>{f.q}</h3>
              {chunks(f.a).map((c, i) => <p key={i} style={pStyle}>{f.link && i === 0 ? <FirstLinked text={c} url={f.link === "lab" ? K.labUrl : K.natUrl} /> : c}</p>)}
            </div>
          ))}

          <h2 style={h2Style}>See Also</h2>
          <ul style={{ ...pStyle, paddingLeft: "1.25rem" }}>
            <li><Link href={HUB} style={gold}>Colored Diamond Price Calculator</Link> — every color side by side</li>
            {others.map((c) => <li key={c}><Link href={COLORED_PAGES[c]!} style={gold}>{COLOR_LABEL[c]} Diamond Price Calculator</Link></li>)}
            <li><Link href="/lab-diamond-price-calculator" style={gold}>Lab Diamond Price Calculator</Link></li>
            <li><Link href="/diamond-price-calculator" style={gold}>Diamond Price Calculator</Link> — white diamonds</li>
            <li><Link href="/diamond-color-scale" style={gold}>Diamond Color Scale</Link></li>
            <li><Link href="/calculators" style={gold}>All Calculators</Link></li>
          </ul>
          <p style={{ ...pStyle, fontSize: "0.85rem", color: "#777" }}>
            {[
              `All prices are asking prices for loose ${K.l} diamonds in certified retail inventory, checked ${UPDATED}. Use them as a guide; an appraisal is a separate service.`,
              `These ${K.l} diamond prices come from certified retail listings checked in ${UPDATED}. They show the market, not a formal appraisal.`,
              `Figures reflect loose-stone retail prices from our ${UPDATED} scan of certified ${K.l} diamonds. Treat them as market guidance, not an appraisal.`,
              `We list retail asking prices for loose ${K.l} diamonds as of ${UPDATED}. They guide a fair price but don't replace an appraisal.`,
            ][V % 4]} We earn a commission on stone links, at no extra cost to you.
          </p>
        </div>
      </div>
    </>
  );
}

/** Only the first $ amount becomes an affiliate link (keeps FAQ link density sensible). */
function FirstLinked({ text, url }: { text: string; url: string }) {
  const m = text.match(/\$[\d,]+/);
  if (!m || m.index === undefined) return <>{text}</>;
  return <>{text.slice(0, m.index)}<a href={url} {...aff}>{m[0]}</a>{text.slice(m.index + m[0].length)}</>;
}

export function metaFor(slug: string, title: string, desc: string, color: string) {
  const URL = `https://diamondcritics.com/${slug}`, OG = `https://diamondcritics.com/images/og/${slug}.jpg`;
  return {
    title: { absolute: title }, description: desc, alternates: { canonical: URL },
    openGraph: { title, description: desc, url: URL, type: "website" as const, siteName: "Diamond Critics", images: [{ url: OG, width: 1500, height: 1000, alt: `${color} diamond price calculator with natural and lab ${color.toLowerCase()} diamond prices` }] },
    twitter: { card: "summary_large_image" as const, title, description: desc, images: [OG] },
  };
}

export { prose, h2Style, h3Style, pStyle, gold, aff, Quote, Table };
export { Ext, Summary } from "@/components/CalcPageParts";
