import { clients } from "@/lib/content";

const ALL = clients.flat();
const projects = (n: number) => `${n} Project${n > 1 ? "s" : ""}`;

export default function Clients() {
  return (
    <section id="clients" className="v3-clients">
      <div className="g12">
        <h2 className="t-h2 col-span-10" data-reveal>
          从城市开发到商业创新，从社区营造到产品研发，
          <span className="block grey">
            彼山与众多开发商及运营商建立长期合作<i className="dot">。</i>
          </span>
        </h2>
      </div>

      <ul className="v3-rows">
        {ALL.map((c) => (
          <li key={c.name} className="v3-row" data-reveal>
            <span className="t-lead">{c.name}</span>
            <span className="t-micro grey tabular">{projects(c.count)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
