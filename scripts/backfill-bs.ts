// scripts/backfill-bs.ts
import { sql } from "@/lib/db"; // adjust to wherever your sql client lives
import { adToBs } from "@/lib/bs";

async function main() {
  const rows = await sql`
    select id, to_char(order_date, 'YYYY-MM-DD') as d
    from orders where bs_year is null`;

  if (!rows.length) {
    console.log("Nothing to backfill");
    return;
  }

  const v = rows.map((r) => ({ id: r.id, ...adToBs(r.d) }));
  await sql`
    update orders o set bs_year = v.bs_year, bs_month = v.bs_month, bs_day = v.bs_day
    from jsonb_to_recordset(${sql.json(v)}) as v(id int, bs_year int, bs_month int, bs_day int)
    where o.id = v.id`;

  console.log(`Backfilled ${v.length} orders`);
}

main().then(() => process.exit(0), (e) => { console.error(e); process.exit(1); });