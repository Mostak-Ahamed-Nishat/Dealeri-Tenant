// Display formatting only. Money arrives from the API as integer poisha (string or number); never use floats for math.
// Digits are always Latin, even inside Bangla text (docs/04 §3). Grouping is South Asian (lakh/crore): 1,23,456.

const grouping = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

export type PoishaInput = bigint | number | string;

export function toPoisha(value: PoishaInput): bigint {
  if (typeof value === "bigint") return value;
  if (typeof value === "number") {
    if (!Number.isSafeInteger(value)) throw new RangeError(`Poisha must be a safe integer: ${value}`);
    return BigInt(value);
  }
  if (!/^-?\d+$/.test(value)) throw new RangeError(`Poisha must be an integer string: "${value}"`);
  return BigInt(value);
}

/** `৳ 12,345.50` — from integer poisha. */
export function formatMoney(value: PoishaInput, { symbol = true }: { symbol?: boolean } = {}): string {
  const poisha = toPoisha(value);
  const negative = poisha < 0n;
  const abs = negative ? -poisha : poisha;
  const taka = grouping.format(abs / 100n);
  const fraction = (abs % 100n).toString().padStart(2, "0");
  return `${negative ? "-" : ""}${symbol ? "৳ " : ""}${taka}.${fraction}`;
}

export interface QuantityLabels {
  pack: string;
  unit: string;
}

/** `2 ctn 5 pcs` — from an integer quantity in base units. Packs are display only. */
export function formatQuantity(baseUnits: number, unitsPerPack: number, labels: QuantityLabels): string {
  if (!Number.isSafeInteger(baseUnits) || !Number.isSafeInteger(unitsPerPack) || unitsPerPack <= 0) {
    throw new RangeError("Quantities must be integers and unitsPerPack must be positive");
  }
  const sign = baseUnits < 0 ? "-" : "";
  const abs = Math.abs(baseUnits);
  const packs = Math.floor(abs / unitsPerPack);
  const units = abs % unitsPerPack;
  if (unitsPerPack === 1) return `${sign}${abs} ${labels.unit}`;
  if (packs === 0) return `${sign}${units} ${labels.unit}`;
  if (units === 0) return `${sign}${packs} ${labels.pack}`;
  return `${sign}${packs} ${labels.pack} ${units} ${labels.unit}`;
}
