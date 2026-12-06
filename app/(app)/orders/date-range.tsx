"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { NepaliDatePicker } from "@/components/nepali-date-picker";

import { bsIso, bsLabel } from "@/lib/bs";


export function DateRange({ from, to, active, status }: { from: string; to: string; today: string; active: boolean; status?: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [a, setA] = useState(from);
  const [b, setB] = useState(to);

 function apply() {
  const [f, t] = a <= b ? [a, b] : [b, a];
  const p = new URLSearchParams({ from: bsIso(f), to: bsIso(t) });
  if (status) p.set("status", status);
  router.push(`/orders?${p}`);
  setOpen(false);
}

  

  return (
    <>
      <button type="button" className={`chip shrink-0 ${active ? "chip-on" : ""}`} onClick={() => { setA(from); setB(to); setOpen(true); }}>
        {active ? `${bsLabel(from)} – ${bsLabel(to)}` : "Custom"}
      </button>

      {open && (
        <div className="fixed inset-0 z-40 bg-black/40" onClick={() => setOpen(false)}>
          <div className="card fixed inset-x-0 bottom-0 space-y-3 rounded-b-none p-4" onClick={(e) => e.stopPropagation()}>
            <div>
              <label className="label">From (BS)</label>
              <NepaliDatePicker value={a} onChange={setA} />
            </div>
            <div>
              <label className="label">To (BS)</label>
              <NepaliDatePicker value={b} onChange={setB} />
            </div>
            <div className="flex gap-2 pt-1">
              <button type="button" className="btn-ghost flex-1 py-3" onClick={() => setOpen(false)}>Cancel</button>
              <button type="button" className="btn-gold flex-1 py-3" onClick={apply}>Apply</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}