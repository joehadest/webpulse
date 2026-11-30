"use client";

import { useEffect, useRef, useState } from "react";

/**
 * O "W" em 3D do hero: vídeo curto em loop, renderizado no Blender sobre
 * preto puro (o CSS o mistura com o fundo por "screen").
 *
 * Primeiro aparece a imagem do quadro inicial, de frente, alinhada ao traço
 * que desenha o W; o vídeo assume por cima quando já está tocando. Com
 * movimento reduzido ou economia de dados, fica só a imagem.
 */
export function HeroLogo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection?.saveData;
    if (reduce || saveData) return;

    const size = window.matchMedia("(max-width: 767px)").matches ? "-sm" : "";
    const format = video.canPlayType('video/webm; codecs="vp9"') ? "webm" : "mp4";
    // o React não grava o atributo "muted" no HTML; sem ele o autoplay falha
    video.muted = true;

    let visible = true;
    let started = false;
    // Espera o traço terminar de desenhar o W antes de dar movimento a ele
    const timer = window.setTimeout(() => {
      started = true;
      video.src = `/hero/w3d${size}.${format}`;
      if (visible) video.play().catch(() => {});
    }, 2100);

    // Fora do topo da página o W já sumiu: pausa para poupar bateria
    const sentinel = document.querySelector("[data-hero-sentinel]");
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!started) return;
      if (visible) video.play().catch(() => {});
      else video.pause();
    });
    if (sentinel) observer.observe(sentinel);

    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  return (
    <div className="w3d" data-playing={playing || undefined}>
      <picture>
        <source media="(prefers-reduced-motion: reduce)" srcSet="/hero/w3d-still.webp" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/hero/w3d-start.webp" alt="" width={1120} height={864} fetchPriority="high" />
      </picture>
      <video
        ref={videoRef}
        muted
        loop
        playsInline
        preload="none"
        tabIndex={-1}
        width={1120}
        height={864}
        onPlaying={() => setPlaying(true)}
      />
    </div>
  );
}
