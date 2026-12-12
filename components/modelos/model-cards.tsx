"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Plus } from "lucide-react";
import { MODELOS } from "@/lib/modelos";

export function ModelCards() {
  const [selected, setSelected] = useState(0);
  const model = MODELOS[selected];
  return (
    <section className="model-stage" aria-labelledby="model-title">
      <div className="model-intro">
        <p className="section-label">Sistemas por assinatura</p>
        <h1 id="model-title" className="studio-title">
          Experimente <em>antes de assinar.</em>
        </h1>
        <div
          className="model-switch"
          role="group"
          aria-label="Escolher demonstração"
        >
          {MODELOS.map((m, i) => (
            <button
              key={m.slug}
              aria-pressed={i === selected}
              onClick={() => setSelected(i)}
            >
              {m.nome}
            </button>
          ))}
        </div>
        <div key={model.slug} className="model-copy" aria-live="polite">
          <h2>{model.para}</h2>
          <p className="studio-lead">{model.resumo}</p>
          <div className="model-actions">
            <Link className="btn-primary" href={`/modelos/${model.slug}`}>
              Abrir demonstração <ArrowUpRight size={18} />
            </Link>
            <a href="#planos">Comparar valores ↓</a>
          </div>
          <details>
            <summary>
              O que está incluído <Plus size={18} />
            </summary>
            <div className="model-features">
              {[
                { title: "Para o cliente", items: model.cliente },
                { title: "Para a equipe", items: model.painel },
              ].map(({ title, items }) => (
                <div key={title}>
                  <h3>{title}</h3>
                  <ul>
                    {items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </details>
        </div>
      </div>
      <Link
        className="model-preview"
        href={`/modelos/${model.slug}`}
        aria-label={`Experimentar ${model.nome}`}
      >
        <Image
          key={model.slug}
          src={model.previa}
          width={390}
          height={780}
          unoptimized
          alt={model.previaAlt}
          loading="eager"
        />
      </Link>
    </section>
  );
}
