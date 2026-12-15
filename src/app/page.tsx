import { CodeWater } from "@/components/studio/code-water";
import { Download } from "lucide-react";
import { download } from "@/components/brand";
import { Inside } from "@/components/inside";
import { Footer } from "@/components/footer";
import "./paper.css";
import "./journey.css";
import "./showcase.css";
import { Papers } from "@/components/paper";
import { TourStage } from "@/components/tour-pointer";
import { Workspace } from "@/components/workspace";
import { Header } from "@/components/header";
import { Hero } from "@/components/studio/hero";
import { releaseDownloads } from "@/lib/release-downloads";

export default async function Home() {
  const downloads = await releaseDownloads().catch((error) => {
    console.warn("Release count unavailable", error);
    return null;
  });
  return (
    <div className="modus showcase">
      <Header downloads={downloads} />
      <main>
        <Hero downloads={downloads} />
        <TourStage>
          <Workspace />
          <Papers />
        </TourStage>
        <Inside />
      </main>
      <div className="signoff">
        <CodeWater />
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
              Install guide
            </a>
          </div>
        </section>
        <Footer />
      </div>
    </div>
  );
}
