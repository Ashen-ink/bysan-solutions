import Image from "next/image";
import type { Project } from "@/lib/content";

type Props = {
  p: Project;
  sizes: string;
  className?: string;
  intro?: boolean;
  reveal?: boolean;
};

export default function Figure({ p, sizes, className = "", intro, reveal }: Props) {
  return (
    <figure
      className={`fig ${className}`}
      data-cursor={p.client || p.category}
      {...(intro ? { "data-hero-fig": "" } : {})}
      {...(reveal ? { "data-reveal": "" } : {})}
    >
      <Image
        src={p.image}
        alt={p.cn}
        fill
        sizes={sizes}
        className="object-cover"
        {...(intro ? { loading: "eager" as const, fetchPriority: "high" as const } : {})}
      />
      <figcaption className="strip t-small">
        <span>{p.cn}</span>
        <span className="grey">{p.category}</span>
      </figcaption>
    </figure>
  );
}
