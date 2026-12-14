"use client";
import {
  createContext,
  useContext,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { startFlight, type Cue } from "./flight";

function createTour() {
  const cues = new Map<HTMLElement, Cue>();
  let wake = () => {};
  return {
    cues,
    listen(callback: () => void) {
      wake = callback;
      return () => {
        wake = () => {};
      };
    },
    show(section: HTMLElement, cue: Cue) {
      cues.set(section, cue);
      wake();
      return () => {
        if (cues.get(section) === cue) cues.delete(section);
        wake();
      };
    },
  };
}
const Tour = createContext<ReturnType<typeof createTour> | null>(null);

type Props = {
  target?: string;
  label?: string;
  onLand: () => void;
  click?: boolean;
};

// Register a destination, never a synthesized click. Each section keeps
// control of its sample state and can yield immediately to a real visitor.
export function TourPointer({ target, label, onLand, click = true }: Props) {
  const tour = useContext(Tour);
  const marker = useRef<HTMLTemplateElement>(null);
  const land = useEffectEvent(onLand);
  useEffect(() => {
    const scene = marker.current?.closest("section");
    if (!tour || !scene || !target) return;
    return tour.show(scene, {
      target,
      label: label ?? "",
      click,
      land: () => land(),
    });
  }, [tour, target, label, click]);
  return <template ref={marker} />;
}

const grid = [
  "10000000",
  "11100000",
  "11111000",
  "11111110",
  "01111111",
  "01111000",
  "00110000",
  "00100000",
].join("");
export function TourStage({ children }: { children: ReactNode }) {
  const [tour] = useState(createTour);
  const surface = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let cleanup: (() => void) | undefined;
    function start() {
      cleanup?.();
      if (motion.matches) return;
      const flight = startFlight(surface.current!, tour.cues);
      const remove = tour.listen(flight.wake);
      cleanup = () => {
        remove();
        flight.stop();
      };
    }
    start();
    motion.addEventListener("change", start);
    return () => {
      motion.removeEventListener("change", start);
      cleanup?.();
    };
  }, [tour]);
  return (
    <Tour.Provider value={tour}>
      {children}
      <div ref={surface} className="flight" aria-hidden="true">
        <canvas />
        <div className="wing">
          <i />
          <svg viewBox="0 0 40 42" width="38" height="40" fill="none">
            <defs>
              <linearGradient id="fold" x1="0" y1="0" x2=".45" y2="1">
                <stop stopColor="white" />
                <stop offset="1" stopColor="#bedaff" />
              </linearGradient>
              <linearGradient id="tip">
                <stop stopColor="#275af5" />
                <stop offset="1" stopColor="#8dcaff" />
              </linearGradient>
            </defs>
            <path
              d="M2 2 37 22Q39 24 36 25L22 27 14 39Q12 41 11 38Z"
              fill="url(#fold)"
              stroke="#132341"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path d="M3 3 22 27 13 39 16 24Z" fill="url(#tip)" />
            <path d="M3 3 36 23 16 24Z" fill="white" />
            <path d="m17 24 5 3-9 12Z" fill="#3154b2" />
          </svg>
          <div className="shards">
            {grid
              .split("")
              .map((v, i) =>
                v === "1" ? (
                  <b
                    key={i}
                    style={{ left: (i % 8) * 4, top: Math.floor(i / 8) * 4 }}
                  />
                ) : null,
              )}
          </div>
          <span />
        </div>
      </div>
    </Tour.Provider>
  );
}
