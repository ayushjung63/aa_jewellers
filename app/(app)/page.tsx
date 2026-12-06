import Link from "next/link";
import { StatusBadge } from "@/components/status";
import { niceDate, rs, today, VOID } from "@/lib/format";
import { daysAgo, salesWindows } from "@/lib/stats";
import { currentUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { bsLabel, bsMonthRange } from "@/lib/bs";

export default async function Dashboard() {
  const t = today();
  const from = daysAgo(t, 6); // last 7 days incl. today
  const bm = bsMonthRange(t);

  const [user, orders, low, recent, bsSales, bsExp, bsCost] = await Promise.all([
    currentUser(),
    sql<{ order_date: string; total: number }[]>`
      select order_date, total from orders
      where order_date >= ${from} and status not in ${sql(VOID)}`,
    sql<{ id: number; name: string; stock_qty: number }[]>`
      select id, name, stock_qty from products
      where stock_qty <= low_stock_at order by stock_qty, name limit 5`,
    sql<{ id: number; customer_name: string; order_date: string; total: number; status: string }[]>`
      select id, customer_name, to_char(order_date, 'YYYY-MM-DD') as order_date, total, status
      from orders order by id desc limit 5`,
    sql<{ sales: number; count: number }[]>`
      select coalesce(sum(total), 0) as sales, count(*)::int as count
      from orders
      where order_date >= ${bm.from} and order_date < ${bm.to} and status not in ${sql(VOID)}`,
    sql<{ spent: number }[]>`
      select coalesce(sum(amount), 0) as spent
      from expenses
      where in_profit and date >= ${bm.from} and date < ${bm.to}`,
    sql<{ cost: number }[]>`
      select coalesce(sum(i.qty * p.cost_price), 0) as cost
      from order_items i
      join orders o on o.id = i.order_id
      join products p on p.id = i.product_id
      where o.order_date >= ${bm.from} and o.order_date < ${bm.to} and o.status not in ${sql(VOID)}`,
  ]);

  const w = salesWindows(orders, t);

  const bsSalesN = Number(bsSales[0]?.sales ?? 0);
  const bsSpent = Number(bsExp[0]?.spent ?? 0);
  const bsProfit = bsSalesN - Number(bsCost[0]?.cost ?? 0) - bsSpent;

  return (
    <div className="space-y-5">
      <header className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted">
            {new Date(t + "T00:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
          </p>
          <p className="text-xs text-muted">{bsLabel(t)}</p>
          <h1 className="h1">AA Jewellers</h1>
        </div>
        <Link href="/account" aria-label="Account" className="grid size-10 place-items-center rounded-full border border-line bg-card font-medium uppercase">
          {user?.username[0]}
        </Link>
      </header>

      <section className="rounded-3xl bg-ink p-5 text-white">
        <p className="text-sm text-white/60">Today&apos;s sales</p>
        <p className="num mt-1 font-serif text-4xl font-semibold text-[#e2c48d]">{rs(w.today.sales)}</p>
        <p className="mt-1 text-sm text-white/60">
          {w.today.count} {w.today.count === 1 ? "order" : "orders"}
        </p>
      </section>

      <section className="card p-4">
        <div className="flex items-baseline justify-between">
          <h2 className="font-serif text-lg font-semibold">Last 7 days</h2>
          <span className="text-xs text-muted">{bsLabel(daysAgo(t, 6))} – {bsLabel(t)}</span>
        </div>
        <p className="num mt-2 text-2xl font-semibold">{rs(w.week.sales)}</p>
        <p className="text-xs text-muted">{w.week.count} {w.week.count === 1 ? "order" : "orders"}</p>
      </section>

      <section className="card p-4">
        <div className="flex items-baseline justify-between">
          <h2 className="font-serif text-lg font-semibold">{bm.label}</h2>
          <span className="text-xs text-muted">1st to today</span>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-3">
          <div>
            <p className="text-xs text-muted">Sales</p>
            <p className="num font-semibold">{rs(bsSalesN)}</p>
            <p className="text-xs text-muted">{bsSales[0]?.count ?? 0} orders</p>
          </div>
          <div>
            <p className="text-xs text-muted">Expenses</p>
            <p className="num font-semibold">{rs(bsSpent)}</p>
          </div>
          <div>
            <p className="text-xs text-muted">Net profit</p>
            <p className={`num font-semibold ${bsProfit < 0 ? "text-red-600" : "text-emerald-700"}`}>{rs(bsProfit)}</p>
          </div>
        </div>
      </section>

      {low.length > 0 && (
        <section>
          <SectionTitle title="Low stock" href="/inventory" />
          <div className="card divide-y divide-line">
            {low.map((p) => (
              <Link key={p.id} href={`/inventory/${p.id}`} className="flex items-center justify-between px-4 py-3">
                <span className="truncate">{p.name}</span>
                <span className={`num text-sm font-semibold ${p.stock_qty === 0 ? "text-red-600" : "text-amber-700"}`}>
                  {p.stock_qty === 0 ? "Out" : `${p.stock_qty} left`}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section>
        <SectionTitle title="Recent orders" href="/orders" />
        <div className="card divide-y divide-line">
          {recent.map((o) => (
            <Link key={o.id} href={`/orders/${o.id}`} className="flex items-center justify-between gap-3 px-4 py-3">
              <div className="min-w-0">
                <p className="truncate font-medium">{o.customer_name}</p>
                <p className="text-xs text-muted">
                  {niceDate(o.order_date)} · {bsLabel(o.order_date)} · #{o.id}
                </p>
              </div>
              <div className="text-right">
                <p className="num text-sm font-semibold">{rs(o.total)}</p>
                <StatusBadge status={o.status} />
              </div>
            </Link>
          ))}
          {!recent.length && <p className="px-4 py-6 text-center text-sm text-muted">No orders yet. Tap + to add one.</p>}
        </div>
      </section>
    </div>
  );
}


function SectionTitle({ title, href }: { title: string; href: string }) {
  return (
    <div className="mb-2 flex items-baseline justify-between">
      <h2 className="font-serif text-lg font-semibold">{title}</h2>
      <Link href={href} className="text-sm text-gold">See all</Link>
    </div>
  );
}