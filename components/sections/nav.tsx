import { nav } from "@/lib/content";

export default function Nav() {
  return (
    <nav className="t-label fixed top-[3vh] right-[var(--margin)] z-50 flex flex-row-reverse gap-[1.2vw] text-white mix-blend-difference">
      <a href="#opening" className="vertical ml-[1.2vw]">
        彼山
      </a>
      {nav.map((n) => (
        <a key={n.href} href={n.href} className="vertical opacity-70 transition-opacity hover:opacity-100">
          {n.cn}
        </a>
      ))}
    </nav>
  );
}
