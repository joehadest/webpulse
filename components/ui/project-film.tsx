"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import styles from "../portfolio.module.css";

/** O instante da imagem parada. O vídeo entra por cima dela e segue dali. */
const STILL = 2;

function Sources({ src }: { src: string }) {
  return (
    <>
      <source src={`${src}.webm`} type='video/webm; codecs="av01.0.08M.10,opus"' />
      <source src={`${src}.mp4`} type="video/mp4" />
    </>
  );
}

/**
 * O vídeo do projeto na vitrine, sem som. Só é baixado quando o slide aparece
 * na tela, obedece ao botão de pausar animações e para enquanto ele está
 * aberto com som (`held`).
 */
export function FilmLoop({ src, held }: { src: string; held: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const visible = useRef(false);
  const [ready, setReady] = useState(false);

  const sync = useEffectEvent(() => {
    const video = ref.current;
    const { connection } = navigator as Navigator & {
      connection?: { saveData?: boolean };
    };
    if (!video || connection?.saveData) return;
    const moving = video.closest(".landing")?.hasAttribute("data-motion");
    video.muted = true; // o navegador só aceita início automático sem som
    if (visible.current && moving && !held)
      video.play().catch(() => {}); // bateria fraca: fica a imagem parada
    else video.pause();
  });

  useEffect(() => {
    const video = ref.current;
    const root = video?.closest(".landing");
    if (!video || !root) return;
    const view = new IntersectionObserver(
      ([entry]) => {
        visible.current = entry.isIntersecting;
        sync();
      },
      { threshold: 0.3 },
    );
    const motion = new MutationObserver(() => sync());
    view.observe(video);
    motion.observe(root, { attributeFilter: ["data-motion"] });
    return () => {
      view.disconnect();
      motion.disconnect();
    };
  }, []);

  useEffect(() => sync(), [held]);

  return (
    <video
      ref={ref}
      className={styles.loop}
      data-ready={ready}
      onLoadedMetadata={(event) => {
        event.currentTarget.currentTime = STILL;
      }}
      onPlaying={() => setReady(true)}
      muted
      loop
      playsInline
      disablePictureInPicture
      preload="none"
      tabIndex={-1}
      aria-hidden
    >
      <Sources src={src} />
    </video>
  );
}

/** O mesmo vídeo ampliado, com som e controles. */
export function FilmPlayer({ src, label }: { src: string; label: string }) {
  return (
    <video
      controls
      autoPlay
      playsInline
      poster={`${src}.webp`}
      aria-label={label}
    >
      <Sources src={src} />
    </video>
  );
}
