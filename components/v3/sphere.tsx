import Image from "next/image";
import { project } from "@/lib/content";

const P = project("songzhuang-shoukai-long-street");

export default function Sphere() {
  return (
    <section className="v3-sphere" data-cursor={P.client} data-reveal-scope>
      <div className="absolute inset-0" data-parallax>
        <Image src={P.image} alt={P.cn} fill sizes="100vw" className="object-cover" />
      </div>
      <div className="sphere-text">
        <p className="t-small" data-reveal>
          彼山新作 · {P.status}
        </p>
        <p className="sphere-name" data-reveal>
          {P.cn}
        </p>
        <p className="sphere-line" data-reveal>
          地下「艺术峡谷」、地上「艺术街区」，
          <br />
          先修动线，再造场景<i className="dot">。</i>
        </p>
      </div>
    </section>
  );
}
