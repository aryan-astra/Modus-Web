import { Inside } from "@/components/inside";
import { Footer } from "@/components/footer";
import "./paper.css";
import "./journey.css";
import { Papers } from "@/components/paper";
import { Workspace } from "@/components/workspace";
import { Header } from "@/components/header";
import { Hero } from "@/components/studio/hero";
export default function Home() {
  return (
    <div className="modus">
      <Header />
      <main>
        <Hero />
        <Workspace />
        <Papers />
        <Inside />
      </main>
      <Footer />
    </div>
  );
}
