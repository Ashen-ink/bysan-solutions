"use client";

import { useState } from "react";
import { project, services } from "@/lib/content";
import Figure from "@/components/v3/figure";

const SHOTS = [
  project("sanlin-riverside-shanghai"),
  project("looyard-changsha"),
  project("beitun-between-shanghai"),
];

export default function Services() {
  const [on, setOn] = useState(0);

  return (
    <section id="services" className="v3-services">
      <div className="sv-grid">
        <div className="sv-list">
          {services.map((s, i) => (
            <button
              key={s.cn}
              type="button"
              className="sv-item"
              aria-pressed={on === i}
              onMouseEnter={() => setOn(i)}
              onFocus={() => setOn(i)}
              onClick={() => setOn(i)}
            >
              {s.word}
              <i className="dot sv-dot" aria-hidden>
                。
              </i>
            </button>
          ))}
        </div>
        <div className="sv-side">
          <div className="sv-media">
            {SHOTS.map((p, i) => (
              <Figure key={p.slug} p={p} sizes="50vw" className={on === i ? "is-on" : ""} />
            ))}
          </div>
          <div className="sv-info t-small">
            <p>{services[on].cn}</p>
            <ul className="sv-items grey">
              {services[on].items.map((it) => (
                <li key={it[0]}>{it[0]}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
