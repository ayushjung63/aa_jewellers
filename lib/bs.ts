import NepaliDate from "nepali-date-converter";

export const BS_MONTHS = ["Baisakh", "Jestha", "Ashar", "Shrawan", "Bhadra", "Ashwin", "Kartik", "Mangsir", "Poush", "Magh", "Falgun", "Chaitra"];

export function adToBs(iso: string) {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  const n = new NepaliDate(new Date(y, m - 1, d)); // local parts, avoids UTC shift
  return { bs_year: n.getYear(), bs_month: n.getMonth() + 1, bs_day: n.getDate() }; // month 1-12
}

export function bsLabel(iso: string) {
  try {
    const b = adToBs(iso);
    return `${b.bs_day} ${BS_MONTHS[b.bs_month - 1]} ${b.bs_year}`;
  } catch {
    return "";
  }
}

const fmt = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

// AD range of the BS month containing `iso`. `to` is exclusive.
export function bsMonthRange(iso: string) {
  const { bs_year, bs_month } = adToBs(iso);
  const start = new NepaliDate(bs_year, bs_month - 1, 1).toJsDate();
  const next = bs_month === 12 ? new NepaliDate(bs_year + 1, 0, 1) : new NepaliDate(bs_year, bs_month, 1);
  return {
    label: `${BS_MONTHS[bs_month - 1]} ${bs_year}`,
    from: fmt(start),
    to: fmt(next.toJsDate()),
  };
  
}

export function bsToAd(y: number, m: number, d: number) {
  return fmt(new NepaliDate(y, m - 1, d).toJsDate()); // m is 1-12
}

// Whole BS month as AD dates. `to` is the last day (inclusive).
export function bsMonthBounds(y: number, m: number) {
  const from = bsToAd(y, m, 1);
  const next = m === 12 ? bsToAd(y + 1, 1, 1) : bsToAd(y, m + 1, 1);
  const last = new Date(next + "T00:00:00");
  last.setDate(last.getDate() - 1);
  const days = Math.round((new Date(next + "T00:00:00").getTime() - new Date(from + "T00:00:00").getTime()) / 864e5);
  return { from, to: fmt(last), days };
}

// AD "YYYY-MM-DD" → BS "YYYY-MM-DD" (used in URLs)
export function bsIso(ad: string) {
  const b = adToBs(ad);
  return `${b.bs_year}-${String(b.bs_month).padStart(2, "0")}-${String(b.bs_day).padStart(2, "0")}`;
}

// BS "YYYY-MM-DD" → AD "YYYY-MM-DD", or undefined if it isn't a valid BS date
export function bsIsoToAd(s: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return undefined;
  try { return bsToAd(+m[1], +m[2], +m[3]); } catch { return undefined; }
}