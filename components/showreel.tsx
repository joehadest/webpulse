"use client";

import { useRef, useState } from "react";
import { Play, X } from "lucide-react";

export function Showreel() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [playing, setPlaying] = useState(false);

  return (
    <>
      <button
        className="film-trigger"
        aria-haspopup="dialog"
        onClick={() => {
          dialog.current?.showModal();
          setPlaying(true);
        }}
      >
        <span>
          <Play fill="currentColor" size={15} aria-hidden />
        </span>
        Assistir ao vídeo
        <small>01:00</small>
      </button>
      <dialog
        ref={dialog}
        className="film-player"
        aria-label="Frequência, filme da WebPulse"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close();
        }}
        onClose={() => setPlaying(false)}
      >
        <header>
          <strong>WebPulse / Frequência</strong>
          <button
            aria-label="Fechar vídeo"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
        </header>
        {playing && (
          <video
            controls
            playsInline
            autoPlay
            src="/hero/frequencia.mp4"
            aria-label="Estudos de design da WebPulse"
            aria-describedby="film-summary"
          />
        )}
        <p id="film-summary" className="sr-only">
          Com trilha instrumental, o filme mostra três experiências de navegação
          no computador e no celular. O visitante explora um alto-falante em 3D,
          passeia por uma casa e escolhe uma embalagem de perfume.
        </p>
      </dialog>
    </>
  );
}
