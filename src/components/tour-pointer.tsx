"use client";
import {useEffect,useEffectEvent,useRef} from "react";
import {gsap} from "gsap";

type Props={
  target?:string;
  label?:string;
  onLand:()=>void;
  click?:boolean;
};

// This is a decorative pointer. Demo state can change on arrival, but the
// pointer cannot synthesize DOM clicks, navigate or steal keyboard focus.
export function TourPointer({target,label,onLand,click=true}:Props){
  const ref=useRef<HTMLDivElement>(null);
  const land=useEffectEvent(onLand);
  useEffect(()=>{
    const overlay=ref.current!;
    const scene=overlay.parentElement!;
    const item=target?scene.querySelector<HTMLElement>(target):null;
    if(!item||matchMedia("(prefers-reduced-motion: reduce)").matches){
      overlay.style.opacity="0";
      if(target)land();
      return;
    }
    const arrow=overlay.querySelector("svg")!;
    const ring=overlay.querySelector("i")!;
    const note=overlay.querySelector("span")!;
    const trail=Array.from(overlay.querySelectorAll("b"));
    const read=()=>{
      const a=scene.getBoundingClientRect(), b=item.getBoundingClientRect();
      const x=b.left-a.left+b.width*.58, y=b.top-a.top+b.height*.57;
      const dx=Math.min(a.width-x-note.offsetWidth-10,Math.max(10-x,-note.offsetWidth*.32));
      gsap.set(note,{x:dx,y:y+77>a.height?-42:30});
      return {x,y};
    };
    const point=read();
    if(!overlay.dataset.ready){
      gsap.set(overlay,{x:scene.clientWidth*.55,y:scene.clientHeight*.63});
      overlay.dataset.ready="true";
    }
    const fromX=Number(gsap.getProperty(overlay,"x"));
    const fromY=Number(gsap.getProperty(overlay,"y"));
    const flight={p:0};
    const path=(p:number)=>({
      x:fromX+(point.x-fromX)*p,
      y:fromY+(point.y-fromY)*p-4*p*(1-p)*Math.min(60,Math.abs(point.x-fromX)*.19)
    });
    const draw=()=>{
      const tip=path(flight.p);
      gsap.set(overlay,tip);
      trail.forEach((dot,i)=>{
        const behind=path(Math.max(0,flight.p-.023*(i+1)));
        gsap.set(dot,{x:behind.x-tip.x,y:behind.y-tip.y,scale:1-i*.07,opacity:(1-i*.09)*Math.sin(Math.PI*flight.p)});
      });
    };
    const tl=gsap.timeline();
    tl.set([ring,note],{opacity:0}).set(arrow,{scale:1})
      .to(overlay,{opacity:1,duration:.18})
      .to(flight,{p:1,duration:.68,ease:"power2.inOut",onUpdate:draw},0)
      .call(()=>{gsap.set(overlay,read());land()},[],.68)
      .fromTo(note,{opacity:0,scale:.92},{opacity:1,scale:1,duration:.28},.68)
      .to(overlay,{opacity:0,duration:.32},2.43);
    if(click)tl.to(arrow,{scale:.74,yoyo:true,repeat:1,duration:.105},.59)
      .fromTo(ring,{scale:.18,opacity:1},{scale:1.3,opacity:0,duration:.54},.68);
    const resize=()=>{if(flight.p===1)gsap.set(overlay,read());else Object.assign(point,read())};
    window.addEventListener("resize",resize);
    return ()=>{tl.kill();window.removeEventListener("resize",resize)};
  },[target,label,click]);
  return <div aria-hidden="true" className="tour-pointer" ref={ref}>
    {Array.from({length:10},(_,i)=><b key={i}/>)}
    <i/>
    <svg viewBox="0 0 26 31" fill="white" stroke="#101325" strokeWidth="1.5" strokeLinejoin="round"><path d="M1 1L23 16L13.7 17.8L18.1 27L13.3 29.3L8.9 20.1L2 27Z"/></svg>
    <span>{label}</span>
  </div>
}
