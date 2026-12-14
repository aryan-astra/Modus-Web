"use client";
import { TourPointer } from "./tour-pointer";
import { useSequence } from "./use-sequence";
import { useRef, useState, useEffect } from "react";
import {
  ArrowUpRight,
  Database,
  PanelsTopLeft,
  ShieldCheck,
} from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Mark, repo, download } from "./brand";

const layers = [
  [
    "ChatGPT",
    "ChatGPT sends a reply. Modus reads the model and usage details included with it. Missing values stay blank.",
  ],
  [
    "Modus",
    "The extension adds controls to the page. Your browser groups the conversations and lays out each PDF.",
  ],
  [
    "Local storage",
    "Your settings stay in the browser. Modus saves a local copy of each chat you open only if you enable Save transcripts.",
  ],
];

function Bloom() {
  const pixels = [
    "11100111",
    "11100111",
    "11011011",
    "11011011",
    "11011011",
    "11011011",
    "11100111",
    "11100111",
  ];
  return (
    <div className="pixels" aria-hidden="true">
      {pixels
        .join("")
        .split("")
        .map((v, i) => (
          <i
            key={i}
            style={{
              visibility: v === "1" ? "visible" : "hidden",
              animationDelay: ((i % 8) + Math.floor(i / 8)) * 0.065 + "s",
            }}
          />
        ))}
    </div>
  );
}

export function Inside() {
  const ref = useRef<HTMLDivElement>(null);
  const [active, set] = useState(0);
  const [beat, guide] = useState(-1);
  const rail = useSequence(layers.length, (index) => {
    guide(index);
    if (index < 0) set(0);
  });
  const stop = () => guide(-1);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const area = ref.current!;
    const animated = gsap.context(() => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          ".sheets",
          { rotateX: 37, rotateZ: -29, yPercent: 18, scale: 0.76 },
          {
            rotateX: -5,
            rotateZ: 0,
            yPercent: 0,
            scale: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: ".paper-rail",
              start: "top bottom",
              end: "top 12%",
              scrub: 1.12,
            },
          },
        );
        gsap.fromTo(
          ".stack",
          { rotateX: 12, rotateZ: -8, scale: 0.75 },
          {
            rotateX: 57,
            rotateZ: -42,
            scale: 1,
            ease: "sine.inOut",
            scrollTrigger: {
              trigger: ".architecture-rail",
              start: "top 93%",
              end: "top 2%",
              scrub: 1.12,
            },
          },
        );
        gsap.from(".wafer", {
          z: 0,
          ease: "sine.inOut",
          scrollTrigger: {
            trigger: ".architecture-rail",
            start: "top 80%",
            end: "top -25%",
            scrub: 1.2,
          },
        });
        gsap.fromTo(
          ".pixels i",
          {
            x: (i) => Math.sin(i * 2.4) * 145,
            y: (i) => Math.cos(i * 2.4) * 135,
            z: (i) => -55 - ((i * 37) % 430),
            rotationY: (i) => (i % 2 ? -68 : 68),
            rotationZ: (i) => 35 * Math.sin(i),
            scale: 0.28,
            opacity: 0.06,
          },
          {
            x: 0,
            y: 0,
            z: 0,
            rotationY: 0,
            rotationZ: 0,
            scale: 1,
            opacity: 1,
            stagger: { amount: 0.68, grid: [8, 8], from: "center" },
            duration: 1.65,
            ease: "sine.inOut",
            scrollTrigger: {
              trigger: ".bloom-rail",
              start: "top 70%",
              end: "bottom 115%",
              scrub: 1.22,
            },
          },
        );
      });
    }, area.parentElement!);
    return () => animated.revert();
  }, []);
  return (
    <div ref={ref} className="inside">
      <div className="journey architecture-rail" ref={rail} id="architecture">
        <section
          className="system"
          onClickCapture={stop}
          onKeyDownCapture={stop}
        >
          <TourPointer
            target={
              beat < 0
                ? undefined
                : ".layer-choices button:nth-child(" + (beat + 1) + ")"
            }
            label={
              [
                "Read the reply",
                "Add controls in the browser",
                "Keep settings on this device",
              ][beat]
            }
            onLand={() => set(beat)}
          />
          <div className="explain">
            <h2>
              Under the <em>hood.</em>
            </h2>

            <div
              className="layer-choices"
              role="group"
              aria-label="Architecture"
            >
              {layers.map(([name], i) => (
                <button
                  key={name}
                  onClick={() => set(i)}
                  aria-pressed={active === i}
                >
                  {name}
                </button>
              ))}
            </div>
            <p aria-live="polite" key={active}>
              {layers[active][1]}
            </p>
            <a className="guide" href={repo}>
              Explore the source <ArrowUpRight size={18} />
            </a>
          </div>
          <div className="cutaway" aria-hidden="true">
            <div className="stack">
              {[PanelsTopLeft, Mark, Database].map((Icon, i) => (
                <div
                  className="wafer"
                  style={{ transform: "translateZ(" + (1 - i) * 0.34 + "em)" }}
                  key={i}
                >
                  <div data-lit={i === active}>
                    <Icon size={88} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
      <div className="journey bloom-rail" id="privacy">
        <section className="confidential">
          <div className="private-copy">
            <ShieldCheck size={42} strokeWidth={1.45} />
            <h2>
              Your chats stay <br />
              <em>yours.</em>
            </h2>
            <p>
              Modus processes chats in your browser. It checks GitHub for
              updates without sending your messages.
            </p>
            <a className="guide" href="/privacy">
              Read the privacy policy
              <ArrowUpRight size={17} />
            </a>
          </div>
          <div className="bloom">
            <Bloom />
            <a className="update" href={download}>
              <Mark size={38} />
              <span>
                <strong>Release updates</strong>
                <small>View the latest version</small>
              </span>
              <ArrowUpRight size={21} />
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
