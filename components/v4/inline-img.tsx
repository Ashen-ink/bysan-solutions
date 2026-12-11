import Image from "next/image";
import type { Project } from "@/lib/v4/content";

export default function InlineImg({ p, at }: { p: Project; at?: number }) {
  return (
    <span
      className="v4-inl"
      data-cursor={p.client || p.category}
      role="img"
      aria-label={p.cn}
      {...(at === undefined ? {} : { "data-at": at })}
    >
      <Image src={p.image} alt="" fill sizes="240px" className="object-cover" />
    </span>
  );
}
