"use client";

import { CheckIcon, ChevronDownIcon } from "@radix-ui/react-icons";
import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { englishLabel } from "@/lib/project-language";
import { useSiteLanguage } from "@/components/site-language";

type Props = {
  ref: RefObject<HTMLButtonElement | null>;
  cities: string[];
  value: string;
  onChange: (city: string) => void;
};

export default function ProjectCityFilter({ ref, cities, value, onChange }: Props) {
  const zh = useSiteLanguage().language === "zh";
  const cityLabel = (city: string) => zh ? city : englishLabel(city);
  const label = zh ? "选择城市" : "Select city";
  const options = ["", ...cities];
  const id = useId();
  const list = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const open = active !== null;

  useLayoutEffect(() => () => setActive(null), []);

  useLayoutEffect(() => {
    if (active !== null) list.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [active]);

  function choose(city: string) {
    setActive(null);
    if (city !== value) onChange(city);
    ref.current?.focus({ preventScroll: true });
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.nativeEvent.isComposing) return;
    const last = options.length - 1;
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp": {
        const step = event.key === "ArrowDown" ? 1 : -1;
        setActive(active === null ? options.indexOf(value) : Math.max(0, Math.min(last, active + step)));
        break;
      }
      case "Home":
      case "End":
        setActive(event.key === "Home" ? 0 : last);
        break;
      case "Enter":
      case " ":
        if (active === null) return;
        choose(options[active]);
        break;
      case "Escape":
        if (!open) return;
        setActive(null);
        break;
      default: return;
    }
    event.preventDefault();
    event.stopPropagation();
  }

  return (
    <div className="folio-city">
      <button
        type="button" ref={ref} className="folio-filter" role="combobox" data-selected={!!value}
        aria-label={label} aria-expanded={open} aria-controls={id}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        onKeyDown={navigate} onBlur={() => setActive(null)}
        onClick={event => {
          event.currentTarget.focus({ preventScroll: true });
          setActive(open ? null : options.indexOf(value));
        }}
      >
        <span>{cityLabel(value) || (zh ? label : "City")}</span>
        <ChevronDownIcon aria-hidden />
      </button>
      <ul ref={list} id={id} className="folio-city-options" role="listbox" aria-label={label} hidden={!open}
        onMouseDown={event => event.preventDefault()}>
        {options.map((city, index) => (
          <li
            key={city} id={`${id}-${index}`} role="option"
            aria-selected={city === value} data-active={index === active}
            onClick={() => choose(city)}
          >
            {cityLabel(city) || (zh ? "全部城市" : "All cities")}
            {city === value && <CheckIcon aria-hidden />}
          </li>
        ))}
      </ul>
    </div>
  );
}
