import { about, panorama } from "@/lib/content";
import { Lines, Tile } from "./parts";

const fmt = (n: number) => n.toLocaleString("en-US");

export default function About() {
  const p = panorama.about;
  return (
    <section id="about" className="grid-page relative gap-y-[16vh] pt-[24vh] pb-[18vh]">
      <div className="col-span-5 flex flex-col gap-[1.4vh]">
        <Tile src={p.image} alt={p.cn} ratio="4 / 5" sizes="40vw" />
        <Lines lines={[p.cn]} className="t-label text-mute" />
      </div>
      <div className="col-span-6 col-start-7 self-center">
        <Lines lines={["关于"]} className="t-label text-mute" />
        <p data-fade className="t-title mt-[2.4vh] font-normal">
          {about.lines.map((l) => (
            <span key={l} className="whitespace-nowrap">
              {l}
            </span>
          ))}
        </p>
      </div>

      <div className="col-span-6 grid grid-cols-2 gap-x-[var(--gutter)] gap-y-[7vh]">
        {about.stats.map((s) => (
          <div key={s.cn}>
            <Lines
              lines={[
                <>
                  <span data-count={s.value}>{fmt(s.value)}</span>
                  <span className="text-accent">{s.suffix}</span>
                </>,
              ]}
              className="t-giant tabular"
            />
            <Lines lines={[s.cn]} className="t-label mt-[1.6vh] text-mute" />
          </div>
        ))}
      </div>
      <div className="col-span-4 col-start-9 self-end">
        <Lines lines={["合伙人"]} className="t-label text-mute" />
        <p data-fade className="t-text mt-[1.6vh]">
          {about.partners}
        </p>
      </div>
    </section>
  );
}
