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