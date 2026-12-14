"use client";
import { useRef, useState, useEffect } from "react";
import {
  ArrowUpRight,
  Download,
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
    "Modus reads the responses that ChatGPT already loads. When a value is missing, Activity leaves it unreported.",
  ],
  [
    "Modus",
    "A Manifest V3 extension adds controls to the page. Your browser handles the work, from grouping chats to laying out PDFs.",
  ],
  [
    "Local storage",
    "Settings stay in the browser. Transcript saving starts off. If you turn it on, the extension saves local copies of chats you open.",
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
  const [active, set] = useState(1);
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
              trigger: ".papers",
              start: "top bottom",
              end: "center 45%",
              scrub: 0.38,
            },
          },
        );
        gsap.fromTo(
          ".stack",
          { rotateX: 8, rotateZ: -5, scale: 0.7 },
          {
            rotateX: 56,
            rotateZ: -39,
            scale: 1,
            ease: "power1.inOut",
            scrollTrigger: {
              trigger: ".system",
              start: "top 90%",
              end: "center 53%",
              scrub: 0.42,
            },
          },
        );
        gsap.from(".wafer", {
          z: 0,
          ease: "power2.inOut",
          scrollTrigger: {
            trigger: ".system",
            start: "top 85%",
            end: "center 47%",
            scrub: 0.45,
          },
        });
        gsap.from(".pixels i", {
          x: (i) => Math.sin(i * 13) * 600,
          y: (i) => Math.cos(i * 6.7) * 260,
          rotation: (i) => i * 11,
          scale: 0,
          stagger: 0.007,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".confidential",
            start: "top 88%",
            end: "center 58%",
            scrub: 0.3,
          },
        });
      });
    }, area.parentElement!);
    return () => animated.revert();
  }, []);
  return (
    <div ref={ref} className="inside">
      <section id="architecture" className="system">
        <div className="explain">
          <h2>
            Under the <em>hood.</em>
          </h2>
          <p>Follow a reply through your browser.</p>
          <div className="layer-choices" role="group" aria-label="Architecture">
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
      <section id="privacy" className="confidential">
        <div className="private-copy">
          <ShieldCheck size={42} strokeWidth={1.45} />
          <h2>
            Your chats stay
            <br />
            <em>yours.</em>
          </h2>
          <p>
            Modus has no analytics or chat server. Update checks go to GitHub
            without your messages.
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
      <section className="last">
        <h2>
          Meet <em>Modus.</em>
        </h2>
        <div className="cta">
          <a className="pill" href={download}>
            <Download size={19} />
            Get Modus
          </a>
          <a className="guide" href="/docs">
            Install guide <ArrowUpRight size={17} />
          </a>
        </div>
      </section>
    </div>
  );
}
