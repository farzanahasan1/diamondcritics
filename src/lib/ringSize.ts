// Ring size math for the Ring Size Chart & Finder (and the hand views): US sizes, inside diameter and
// circumference in mm, UK letters and EU (ISO 8653) sizes. US: inside diameter (mm) = 11.63 + 0.8128 × size.
export const US_SIZES = [3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12, 12.5, 13];
/** The standard US → UK conversion jewelers use. */
const UK: Record<number, string> = {
  3: "F½", 3.5: "G½", 4: "H½", 4.5: "I½", 5: "J½", 5.5: "K½", 6: "L½", 6.5: "M½", 7: "N½", 7.5: "O½", 8: "P½", 8.5: "Q½",
  9: "R½", 9.5: "S½", 10: "T½", 10.5: "U½", 11: "V½", 11.5: "W½", 12: "Y", 12.5: "Z", 13: "Z+1",
};
export const diameterMM = (us: number) => 11.63 + 0.8128 * us;
export const circumferenceMM = (us: number) => Math.PI * diameterMM(us);
/** EU / ISO size = inside circumference in mm */
export const euSize = (us: number) => Math.round(circumferenceMM(us));
export const ukSize = (us: number) => UK[Math.round(us * 2) / 2] ?? "—";
/** nearest quarter size from an inside diameter */
export const usFromDiameter = (mm: number) => Math.round(((mm - 11.63) / 0.8128) * 4) / 4;
export const usFromCircumference = (mm: number) => usFromDiameter(mm / Math.PI);
export const sizeLabel = (us: number) => (Number.isInteger(us) ? String(us) : us.toFixed(2).replace(/0$/, "").replace(/\.50$/, ".5"));
export const inches = (mm: number) => mm / 25.4;
/** a size we can show and convert (US 3 to 13) */
export const inRange = (us: number) => us >= 3 && us <= 13;
