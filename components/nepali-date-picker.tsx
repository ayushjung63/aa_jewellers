"use client";

import { useEffect, useRef } from "react";
import { adToBs, bsToAd } from "@/lib/bs";

const BASE = "/vendor/nepali-date-picker";
const ascii = (s: string) => s.replace(/[०-९]/g, (c) => String("०१२३४५६७८९".indexOf(c)));
const pad = (n: number) => String(n).padStart(2, "0");

const toNe = (s: string) => s.replace(/\d/g, (d) => "०१२३४५६७८९"[+d]);
const toText = (iso: string) => {
  const b = adToBs(iso);
  return toNe(`${b.bs_year}-${pad(b.bs_month)}-${pad(b.bs_day)}`);
};

// load jQuery + the plugin once per page
let ready: Promise<any> | undefined;
function loadPicker() {
  ready ??= (async () => {
    const $ = ((await import("jquery")) as any).default;
    (window as any).jQuery = (window as any).$ = $; // the plugin looks for a global
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = `${BASE}/nepaliDatePicker.min.css`;
    document.head.appendChild(link);
    await new Promise<void>((res, rej) => {
      const s = document.createElement("script");
      s.src = `${BASE}/jquery.nepaliDatePicker.min.js`;
      s.onload = () => res();
      s.onerror = () => rej(new Error("Could not load nepali date picker"));
      document.head.appendChild(s);
    });
    return $;
  })();
  return ready;
}

export function NepaliDatePicker({ value, onChange }: { value: string; onChange: (iso: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const cb = useRef(onChange);
  cb.current = onChange;

  useEffect(() => {
    let off = () => {};
    let dead = false;
    loadPicker().then(($) => {
      if (dead || !ref.current) return;
      const el = $(ref.current);
      el.nepaliDatePicker({ dateFormat: "%y-%m-%d", closeOnDateSelect: true });

      const read = () => {
        const m = ascii(String(el.val() ?? "")).match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);
        if (!m) return;
        try { cb.current(bsToAd(+m[1], +m[2], +m[3])); } catch {}
      };
      el.on("dateChange change blur", read);
      off = () => el.off("dateChange change blur", read);
    }, console.error);
    return () => { dead = true; off(); };
  }, []);

  useEffect(() => {
    const t = toText(value);
    if (ref.current && ref.current.value !== t) ref.current.value = t;
  }, [value]);

  return <input ref={ref} className="input num" readOnly aria-label="Date (BS)" defaultValue={toText(value)} />;
}