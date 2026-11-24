import { principles } from "@/lib/content";
import { Head, Lines, Tile } from "./parts";

export default function Principles() {
  return (
    <section id="principles" className="grid-page relative gap-y-[11vh] pt-[24vh] pb-[18vh]">
      <Head label="理念" title={["彼山的六种工作方法"]} />

      {principles.map((pr) => {
        const a = pr.images[0];
        return (
          <article key={pr.key} className="col-span-4">
            <Tile src={a.src} alt={a.cn} ratio="4 / 3" sizes="32vw" />
            <div className="mt-[2.4vh] flex items-start justify-between gap-[1vw]">
              <div>
                <Lines lines={[pr.key]} className="t-label text-mute" />
                <Lines lines={pr.cn} className="t-title mt-[1vh]" />
              </div>
              <Lines lines={[a.cn]} className="t-label shrink-0 text-right text-mute" />
            </div>
          </article>
        );
      })}
    </section>
  );
}
