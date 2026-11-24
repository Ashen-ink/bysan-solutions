import Image from "next/image";
import { opening, panorama } from "@/lib/content";
import { Lines, Tile } from "./parts";

export default function Opening() {
  const p = panorama.opening;
  return (
    <section id="opening" className="grid-page relative h-dvh grid-rows-1 pt-[13vh] pb-[5vh]">
      <div className="col-span-2 flex flex-col justify-between">
        <Image
          src="/BysanLogo.svg"
          alt="彼山 Bysan Solutions"
          width={477}
          height={259}
          loading="eager"
          draggable={false}
          className="pointer-events-none h-auto w-full max-w-[200px] select-none"
        />
        <Lines lines={[opening.tagline]} className="t-label text-mute" />
      </div>
      <div className="col-span-7 col-start-3 flex min-h-0 flex-col gap-[1.4vh]">
        <Tile src={p.image} alt={p.cn} eager sizes="60vw" className="min-h-0 flex-1" />
        <Lines lines={[p.cn]} className="t-label text-mute" />
      </div>
      <div className="col-span-3 col-start-10 flex justify-end">
        <Lines vertical lines={opening.statement} className="v-title" />
      </div>
    </section>
  );
}
