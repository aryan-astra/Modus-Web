import "./paper.css";import { Papers } from "@/components/paper";
import { Workspace } from "@/components/workspace";
import { Header } from "@/components/header";
import { Hero } from "@/components/studio/hero";
export default function Home() {
  return <div className="modus"><Header/><main><Hero/><Workspace/><Papers/></main></div>;
}


