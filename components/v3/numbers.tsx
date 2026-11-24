import { about } from "@/lib/content";
import news from "@/lib/data/news.json";

const stat = (cn: string) => about.stats.find((s) => s.cn === cn)!;

const ITEMS: { n: number; plus: boolean; name: string }[] = [
  ...(
    [
      ["策划、设计与运营项目", "项目"],
      ["城市探索", "城市"],
      ["合作伙伴", "伙伴"],
    ] as const
  ).map(([cn, name]) => ({ n: stat(cn).value, plus: stat(cn).suffix === "+", name })),
  { n: news.more.count, plus: false, name: "长文" },
  { n: stat("公众号读者").value, plus: false, name: "读者" },
];

export default function Numbers() {
  return (
    <section className="v3-numbers" data-lines>
      {ITEMS.map((it) => (
        <p key={it.name} className="nb-item line">
          <span data-line>
            <span className="nb-num tabular">
              {it.n}
              {it.plus ? <i className="dot">+</i> : null}
            </span>
            {it.name}
          </span>
        </p>
      ))}
    </section>
  );
}
