import { nav } from "@/lib/content";

export default function SiteHeader() {
  return (
    <header className="t-label grid-swiss pointer-events-none fixed inset-x-0 top-0 z-50 pt-[14px] text-white opacity-0 mix-blend-difference transition-opacity duration-1000 [.is-ready_&]:opacity-100">
      <a href="#top" className="pointer-events-auto col-span-6">
        彼山
      </a>
      <nav className="pointer-events-auto col-span-6 flex justify-end gap-[1.6vw]">
        {nav.map((n) => (
          <a key={n.href} href={n.href} className="group relative">
            {n.cn}
            <span className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-current transition-transform duration-500 ease-expo group-hover:scale-x-100" />
          </a>
        ))}
      </nav>
    </header>
  );
}
