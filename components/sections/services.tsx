import { panorama, services } from "@/lib/content";
import { Lines, Tile } from "./parts";

export default function Services() {
  const p = panorama.services;
  return (
    <section id="services" className="grid-page relative gap-y-[12vh] pt-[24vh] pb-[20vh]">
      <div className="col-span-7 self-end">
        <Lines lines={["服务路径"]} className="t-label text-mute" />
        <Lines lines={["从策略构想到空间实现，", "连接策划、设计与运营。"]} className="t-title mt-[1.6vh]" />
      </div>
      <div className="col-span-4 col-start-9">
        <Tile src={p.image} alt={p.cn} ratio="4 / 3" sizes="32vw" />
        <Lines lines={[p.cn]} className="t-label mt-[1.4vh] text-mute" />
      </div>

      {services.map((s) => (
        <div key={s.cn} className="col-span-4 flex items-start justify-between gap-[1.6vw]">
          <Lines vertical lines={[s.word]} className="t-giant shrink-0" />
          <div>
            <Lines lines={[s.cn]} className="t-label text-mute" />
            <Lines lines={s.items.map(([cn]) => cn)} className="t-text mt-[1.6vh] whitespace-nowrap" />
          </div>
        </div>
      ))}
    </section>
  );
}
