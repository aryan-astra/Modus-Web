"use client";
import { paceTour } from "./pace-tour";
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
  "11111111",
  "11111000",
  "11011000",
  "10001100",
  "00001100",
].join("");

function InkPointer() {
  return (
    <svg
      viewBox="0 0 36 43"
      width="20"
      height="24"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ink-steel" x1="0" y1="0" x2="0.7" y2="1">
          <stop stopColor="#515359" />
          <stop offset=".38" stopColor="#232428" />
          <stop offset=".68" stopColor="#090a0c" />
          <stop offset="1" stopColor="#252731" />
        </linearGradient>
        <pattern
          id="ink-brush"
          width="3"
          height="1.35"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-32)"
        >
          <path
            d="M0 .5H3"
            stroke="white"
            strokeOpacity=".085"
            strokeWidth=".46"
          />
        </pattern>
        <path
          id="ink-body"
          d="M2.1 3.8Q2 1 4.46 2.65L32.4 22.3Q35.25 24.46 31.46 25.6L22.5 27.4L27.16 36.5Q28.56 39.1 25.82 40.4L23.8 41.22Q21.3 42 20.1 39.6L15.42 30.2L7.18 37.18Q4.46 39.25 4.26 35.8Z"
        />
      </defs>
      <use
        href="#ink-body"
        fill="url(#ink-steel)"
        stroke="#06070d"
        strokeWidth="2.6"
      />
      <use
        href="#ink-body"
        fill="url(#ink-brush)"
        stroke="white"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 17.5H10.2V23H12.5M17.2 17.5H19.5V23H17.2"
        stroke="#fff"
        strokeWidth="1.4"
      />
    </svg>
  );
}
export function TourStage({ children }: { children: ReactNode }) {
  const [tour] = useState(createTour);
  const surface = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let cleanup: (() => void) | undefined;
    function start() {
      cleanup?.();
      if (motion.matches) return;
      const stopPacing = paceTour();
      const flight = startFlight(surface.current!, tour.cues);
      const remove = tour.listen(flight.wake);
      cleanup = () => {
        remove();
        stopPacing();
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
        <div className="wing">
          <i />
          <div className="pointer-body">
            <InkPointer />
            <div className="shards">
              {grid.split("").map((v, i) =>
                v === "1" ? (
                  <b
                    key={i}
                    style={{ left: (i % 8) * 4, top: Math.floor(i / 8) * 4 }}
                  />
                ) : null,
              )}
            </div>
          </div>
          <span />
        </div>
      </div>
    </Tour.Provider>
  );
}
