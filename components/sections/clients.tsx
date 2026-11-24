import { clients, panorama } from "@/lib/content";
import { Head, Lines, Tile } from "./parts";

const LEAD = "从城市开发到商业创新，从社区营造到产品研发，彼山与众多开发商及运营商建立长期合作。";

export default function Clients() {
  const all = clients.flat();
  const p = panorama.clients;
  return (
    <section id="clients" className="grid-page relative gap-y-[7vh] pt-[24vh] pb-[18vh]">
      <Head label={`客户与伙伴（${all.length}）`} className="mb-[5vh]">
        <p data-fade className="t-text mt-[2.4vh] max-w-[34vw]">
          {LEAD}
        </p>
      </Head>

      {all.map((c) => (
        <Lines
          key={c.name}
          lines={[
            <>
              {c.name}
              <sup className="t-label tabular ml-[0.4em] align-top text-accent">{c.count}</sup>
            </>,
          ]}
          className="t-title col-span-3"
        />
      ))}
      <Tile src={p.image} alt={p.cn} ratio="4 / 3" sizes="24vw" className="col-span-3" />
    </section>
  );
}
