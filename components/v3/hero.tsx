import Image from "next/image";
import { project } from "@/lib/content";
import Figure from "@/components/v3/figure";

const A = project("beyond-pingwu-road-shanghai");
const B = project("xintiandi-fashion-shanghai");
const LINES = ["以策划、设计与运营，", "探索城市与空间的更多可能"];

export default function Hero() {
  return (
    <section id="top" className="v3-hero">
      <div className="v3-hero-logo">
        <Image
          src="/BysanLogo.svg"
          alt="彼山 Bysan Solutions"
          width={477}
          height={259}
          loading="eager"
          draggable={false}
          className="h-auto w-full select-none"
        />
      </div>

      <Figure p={A} sizes="25vw" intro className="v3-hero-a" />
      <Figure p={B} sizes="25vw" intro className="v3-hero-b" />

      <h1 className="v3-hero-title">
        {LINES.map((l, i) => (
          <span key={l} className="line">
            <span data-hero-line>
              {l}
              {i === LINES.length - 1 ? <i className="dot">。</i> : null}
            </span>
          </span>
        ))}
      </h1>

      <p className="v3-hero-scroll t-small grey" data-hero-fade>
        向下滚动
      </p>
    </section>
  );
}
