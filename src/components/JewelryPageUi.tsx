// Shared pieces for the jewelry calculator pages: a price that opens the closest real piece, and real-piece cards.
import { aff } from "@/components/ShapePageUi";
import { pieceUrl, pieceImg, type Est, type Piece } from "@/lib/jewelryFacts";

const fmt = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const GALLERY = "https://www.bluenile.com/jewelry";
/** a typical price that opens the closest real piece (or the gallery when there is none) */
export function EP({ e, gallery = GALLERY }: { e: Est; gallery?: string }) {
  if (!e) return <>—</>;
  const href = e.top ? pieceUrl(e.top.path) : `${gallery}?a_aid=69d7c31a91b8d&a_cid=55e51e63&chan=Calculator`;
  return <a href={href} {...aff}>{fmt(e.p50)}</a>;
}
/** "low–high" range, linked like EP */
export function ER({ e }: { e: Est }) {
  if (!e) return <>—</>;
  const href = e.top ? pieceUrl(e.top.path) : GALLERY;
  return <><a href={href} {...aff}>{fmt(e.p25)}</a>–<a href={href} {...aff}>{fmt(e.p75)}</a></>;
}
export function PieceCards({ items }: { items: Piece[] }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(170px,1fr))", gap: 12, margin: "0 0 1.25rem" }}>
      {items.filter((b) => b.img).map((b) => (
        <a key={b.path} href={pieceUrl(b.path)} target="_blank" rel="sponsored noopener noreferrer" style={{ border: "1px solid #e7e1d6", borderRadius: 16, overflow: "hidden", background: "#fff", display: "flex", flexDirection: "column", textDecoration: "none", color: "#141414" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={pieceImg(b.img)} alt={b.name} width={400} height={400} loading="lazy" style={{ width: "100%", height: "auto", aspectRatio: "1/1", objectFit: "contain", background: "#faf8f4" }} />
          <span style={{ padding: "10px 12px 12px", fontFamily: "var(--body)", display: "flex", flexDirection: "column", gap: 3 }}>
            <span style={{ fontSize: "0.8rem", fontWeight: 600, lineHeight: 1.3 }}>{b.name.replace(/\s*\(.*\)$/, "")}</span>
            <span style={{ fontSize: "0.72rem", color: "#6b6660" }}>★ {Number(b.rating).toFixed(1)} ({Number(b.reviews).toLocaleString("en-US")} reviews)</span>
            <span style={{ fontSize: "0.9rem", fontWeight: 700, color: "var(--gold)" }}>{fmt(b.price)}</span>
          </span>
        </a>
      ))}
    </div>
  );
}
export { fmt };
