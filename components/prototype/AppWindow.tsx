"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import s from "./proto.module.css";
import type { Scene } from "./recordingSlots";

type Props = {
  scenes: Scene[];
  /** Temporary illustration per scene id, used while a scene has no recording. */
  illustrations: Partial<Record<Scene["id"], ReactNode>>;
  /** Rotation interval; omit for a single-scene window. */
  rotateMs?: number;
  /** Aspect ratio of the window body. Recordings are cropped to fit. */
  ratio?: string;
  reducedMotion: boolean;
};

// An application window that plays a recording, or a temporary illustration
// until the recording exists. With several scenes it rotates through them with
// a crossfade and a progress line, like a product demo reel.
export default function AppWindow({ scenes, illustrations, rotateMs, ratio = "16 / 10", reducedMotion }: Props) {
  const [idx, setIdx] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [cycle, setCycle] = useState(0);
  const rotating = !!rotateMs && scenes.length > 1 && !reducedMotion;
  const fadeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const idxRef = useRef(0);

  useEffect(() => {
    if (!rotating) return;
    const t = setInterval(() => {
      if (document.hidden) return;
      const current = idxRef.current;
      const next = (current + 1) % scenes.length;
      idxRef.current = next;
      setPrev(current);
      setIdx(next);
      setCycle((c) => c + 1);
      if (fadeTimer.current) clearTimeout(fadeTimer.current);
      fadeTimer.current = setTimeout(() => setPrev(null), 950);
    }, rotateMs);
    return () => {
      clearInterval(t);
      if (fadeTimer.current) clearTimeout(fadeTimer.current);
    };
  }, [rotating, rotateMs, scenes.length]);

  const active = scenes[idx];
  const showIllustrativeMark = !active.recording;

  const renderScene = (scene: Scene) =>
    scene.recording ? (
      <video
        className={s.sceneVideo}
        src={scene.recording.src}
        poster={scene.recording.poster}
        muted
        loop
        playsInline
        autoPlay={!reducedMotion}
        preload="metadata"
        aria-hidden="true"
      />
    ) : (
      illustrations[scene.id] ?? null
    );

  return (
    <div className={s.window}>
      <div className={`${s.windowBar} ${s.windowBarRel}`}>
        <span className={s.dots} aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className={s.address}>{active.address}</span>
        {scenes.length > 1 && (
          <span className={s.sceneSteps} aria-hidden="true">
            {scenes.map((sc, i) => (
              <i key={sc.id} className={i === idx ? s.stepOn : undefined} />
            ))}
          </span>
        )}
        {showIllustrativeMark && <span className={s.illustrative}>Illustrative</span>}
        {rotating && (
          <span
            key={cycle}
            className={s.progress}
            style={{ "--rotate-ms": `${rotateMs}ms` } as React.CSSProperties}
            aria-hidden="true"
          />
        )}
      </div>
      <div className={s.scenes} style={{ aspectRatio: ratio }}>
        {prev !== null && prev !== idx && (
          <div key={`out-${cycle}`} className={`${s.scene} ${s.sceneOut}`} aria-hidden="true">
            {renderScene(scenes[prev])}
          </div>
        )}
        {/* Re-keyed on every rotation so the illustration's animation restarts from its first frame. */}
        <div key={`in-${cycle}`} className={`${s.scene} ${cycle > 0 ? s.sceneIn : ""}`}>
          {renderScene(active)}
        </div>
      </div>
    </div>
  );
}
