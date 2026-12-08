import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Reveal } from "@/components/site/Reveal";
import { Emblem } from "@/components/site/SiteLayout";
import { transformationFilm } from "@/data/media";

const labelClass =
  "border border-background/50 bg-espresso/55 px-4 py-2 text-[0.65rem] font-normal uppercase tracking-[0.34em] text-background backdrop-blur-sm";

/** Homepage before-and-after film. Shows a placeholder frame until a video is set in data/media. */
export function TransformationFilm() {
  const { src, poster } = transformationFilm;
  const videoRef = useRef<HTMLVideoElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const pausedByGuest = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);

  // Plays only while the film is on screen, unless the guest paused it themselves.
  useEffect(() => {
    const video = videoRef.current;
    const frame = frameRef.current;
    if (!video || !frame) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((e) => e.isIntersecting);
        if (visible && !pausedByGuest.current) void video.play().catch(() => undefined);
        if (!visible) video.pause();
      },
      { threshold: 0.4 },
    );
    observer.observe(frame);
    return () => observer.disconnect();
  }, [src]);

  function toggle() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      pausedByGuest.current = false;
      void video.play().catch(() => undefined);
    } else {
      pausedByGuest.current = true;
      video.pause();
    }
  }

  return (
    <section className="bg-espresso py-20 text-background lg:py-28">
      <div className="mx-auto max-w-6xl px-5 md:px-10">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Before &amp; After</p>
          <h2 className="mt-4 text-4xl leading-[1.1] md:text-6xl">The Art of Transformation</h2>
          <div className="gold-rule mx-auto mt-6" />
          <p className="mt-6 font-display text-xl italic text-background/75 md:text-2xl">
            Every detail matters. Every transformation tells a story.
          </p>
        </Reveal>

        <Reveal delay={150} className="mt-12 lg:mt-16">
          <div
            ref={frameRef}
            className="relative aspect-[4/5] overflow-hidden border border-gold/40 bg-espresso sm:aspect-video"
          >
            {src ? (
              <>
                <video
                  ref={videoRef}
                  src={src}
                  poster={poster}
                  muted={muted}
                  loop
                  playsInline
                  preload="metadata"
                  onPlay={() => setPlaying(true)}
                  onPause={() => setPlaying(false)}
                  onClick={toggle}
                  className="absolute inset-0 size-full cursor-pointer object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-espresso/60 via-transparent to-espresso/20" />
                <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-3 md:bottom-6">
                  <button
                    type="button"
                    onClick={toggle}
                    aria-label={playing ? "Pause film" : "Play film"}
                    className="flex size-12 items-center justify-center border border-background/60 bg-espresso/55 text-background backdrop-blur-sm transition-colors hover:border-gold hover:text-gold"
                  >
                    {playing ? (
                      <Pause className="size-4" strokeWidth={1.25} />
                    ) : (
                      <Play className="size-4" strokeWidth={1.25} />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMuted((m) => !m)}
                    aria-label={muted ? "Turn sound on" : "Turn sound off"}
                    className="flex size-12 items-center justify-center border border-background/60 bg-espresso/55 text-background backdrop-blur-sm transition-colors hover:border-gold hover:text-gold"
                  >
                    {muted ? (
                      <VolumeX className="size-4" strokeWidth={1.25} />
                    ) : (
                      <Volume2 className="size-4" strokeWidth={1.25} />
                    )}
                  </button>
                </div>
              </>
            ) : (
              <>
                <img
                  src={poster}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 size-full object-cover opacity-25"
                />
                <div className="absolute inset-0 bg-linear-to-t from-espresso via-espresso/40 to-espresso/70" />
                <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
                  <Emblem className="h-14 opacity-90 md:h-20" />
                  <span
                    className="mt-6 flex size-16 items-center justify-center rounded-full border border-gold/70 text-gold md:size-20"
                    aria-hidden
                  >
                    <Play className="ml-1 size-6" strokeWidth={1} />
                  </span>
                  <p className="mt-6 font-display text-2xl md:text-3xl">Our transformation film</p>
                  <p className="mt-2 text-xs uppercase tracking-[0.3em] text-background/65">
                    Arriving soon
                  </p>
                </div>
              </>
            )}
            <span className={`${labelClass} absolute left-4 top-4 md:left-6 md:top-6`}>Before</span>
            <span className={`${labelClass} absolute right-4 top-4 md:right-6 md:top-6`}>After</span>
          </div>
        </Reveal>

        <ol className="mx-auto mt-10 grid max-w-4xl gap-6 text-center sm:grid-cols-3">
          {[
            ["Before", "A natural, bare-faced beginning."],
            ["During", "Professional makeup and hairstyling, layer by layer."],
            ["After", "An elegant, glamorous final look."],
          ].map(([step, text]) => (
            <li key={step}>
              <p className="eyebrow">{step}</p>
              <p className="mt-2 text-sm leading-relaxed text-background/70">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
