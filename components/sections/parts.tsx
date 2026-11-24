import Image from "next/image";

export function Lines({
  lines,
  className = "",
  vertical = false,
}: {
  lines: React.ReactNode[];
  className?: string;
  vertical?: boolean;
}) {
  return (
    <div data-reveal className={`${vertical ? "vertical" : ""} ${className}`}>
      {lines.map((l, i) => (
        <span key={i} className="mask">
          <span data-col className="block">
            {l}
          </span>
        </span>
      ))}
    </div>
  );
}

export function Tile({
  src,
  alt,
  ratio,
  className = "",
  sizes = "50vw",
  eager = false,
  children,
}: {
  src: string;
  alt: string;
  ratio?: string;
  className?: string;
  sizes?: string;
  eager?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <figure
      data-reveal
      className={`relative overflow-hidden ${className}`}
      style={ratio ? { aspectRatio: ratio } : undefined}
    >
      <div data-mask className="absolute inset-0 overflow-hidden">
        <div data-media className="absolute inset-x-0 -inset-y-[6%]">
          <Image src={src} alt={alt} fill sizes={sizes} loading={eager ? "eager" : "lazy"} className="object-cover" />
        </div>
        {children}
      </div>
    </figure>
  );
}

export function Head({
  label,
  title,
  className = "",
  children,
}: {
  label: React.ReactNode;
  title?: string[];
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={`col-span-12 ${className}`}>
      <Lines lines={[label]} className="t-label text-mute" />
      {title ? <Lines lines={title} className="t-title mt-[1.6vh]" /> : null}
      {children}
    </div>
  );
}
