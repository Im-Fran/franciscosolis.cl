import {useState} from "react";
import {SiteHeader} from "@/components/site-header.tsx";
import {useA11y} from "@/lib/a11y";
import {useCmsCollection} from "@/lib/cms/content.ts";
import {About} from "@/pages/home/components/about.tsx";
import {Hero} from "@/pages/home/components/hero.tsx";
import {NeighborhoodCanvas} from "@/pages/home/components/neighborhood-canvas.tsx";
import {Office} from "@/pages/home/components/office.tsx";
import {Plaza} from "@/pages/home/components/plaza.tsx";
import {ShopStop, Workshop} from "@/pages/home/components/shop-stop.tsx";
import {SkySwitcher} from "@/pages/home/components/sky-switcher.tsx";
import {isNight, skyWeights, targetSun, type SkyMode} from "@/pages/home/scene/sun.ts";
import "@/pages/home/home.css";

/**
 * The home page: a walk down a street where every building is something the company does.
 *
 * The street is a fixed canvas and the sections scroll over it. Each one carries the stop of the
 * tour it belongs to in `data-stop`, which is all the scene needs to follow the scroll. Without the
 * street — the simple view, no WebGL, or a chunk that did not load — the same sections stack up.
 */
export const Home = () => {
  const {preferences} = useA11y();
  const {data: projects} = useCmsCollection("projects");
  const [sky, setSky] = useState<SkyMode>("now");
  /* Worked out before the scene loads, so the page opens on the right colours. */
  const [night, setNight] = useState(() => isNight(skyWeights(targetSun("now"))));
  const [unavailable, setUnavailable] = useState(false);
  const showStreet = !preferences.simpleView && !unavailable;

  return (
    <div className="fs-home" data-night={night || undefined} data-simple={!showStreet || undefined}>
      {showStreet && (
        <NeighborhoodCanvas sky={sky} onNightChange={setNight} onUnavailable={() => setUnavailable(true)}/>
      )}
      <SiteHeader/>
      <Hero/>
      <Office/>
      <ShopStop shop="cafe" stop={2} id="projects" projects={projects} suffix=", Ñuñoa"/>
      <ShopStop shop="university" stop={3} projects={projects}/>
      <ShopStop shop="climate" stop={4} projects={projects}/>
      <ShopStop shop="quotes" stop={5} projects={projects}/>
      <Workshop/>
      <About/>
      <Plaza/>
      {showStreet && <SkySwitcher sky={sky} onChange={setSky}/>}
    </div>
  );
};
