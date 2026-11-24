import Image from "next/image";
import { contact } from "@/lib/content";
import { Lines } from "./parts";

export default function Contact() {
  return (
    <section id="contact" className="grid-page relative h-dvh grid-rows-1 pt-[13vh] pb-[5vh]">
      <div className="col-span-8 flex flex-col justify-between">
        <Image
          src="/BysanLogo.svg"
          alt="彼山 Bysan Solutions"
          width={477}
          height={259}
          draggable={false}
          className="pointer-events-none h-auto w-[30%] max-w-[180px] select-none"
        />
        <div className="t-label flex flex-wrap items-baseline gap-x-[2.4vw] gap-y-[1vh]">
          <a href={`mailto:${contact.email}`} className="transition-colors hover:text-accent">
            {contact.email}
          </a>
          {contact.socials.map((s) =>
            s.href ? (
              <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="transition-colors hover:text-accent">
                {s.label} ↗
              </a>
            ) : (
              <span key={s.label}>{s.label}</span>
            ),
          )}
          <span className="text-mute">© 2026 彼山</span>
          <a href="#opening" className="transition-colors hover:text-accent">
            回到顶部 ↑
          </a>
        </div>
      </div>
      <a
        href={`mailto:${contact.email}`}
        className="col-span-4 col-start-9 justify-self-end transition-colors duration-500 hover:text-accent"
      >
        <Lines vertical lines={["Let's Talk."]} className="t-giant" />
      </a>
    </section>
  );
}
