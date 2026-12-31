import { Hero } from "@/home/hero";
import { HomeDirector } from "@/home/home-director";
import { Sections } from "@/home/sections";

/** The home page: one screen, the person along the top and a tile a topic under it. */
export function HomeShell() {
  return (
    <>
      <div className="page-bg" aria-hidden="true">
        <span className="orb orb-1" />
        <span className="orb orb-2" />
        <span className="orb orb-3" />
        <span className="cursor-glow" data-cursor-glow />
        <span className="grain page-grain" />
      </div>
      <main id="main" className="home" tabIndex={-1}>
        <Hero />
        <Sections />
      </main>
      <HomeDirector />
    </>
  );
}
