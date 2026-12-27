import {StableLabel} from "@/components/ui/stable-label.tsx";

const SERVICES = ["custom", "mobile", "products", "security"] as const;

export const Office = () => {
  return (
    <section data-stop="1" aria-labelledby="office-title" className="fs-home-stop">
      <div className="fs-home-wrap">
        <div id="services" className="fs-home-card fs-light-surface">
          {/* Links from before the redesign still point at #stack. */}
          <span id="stack" className="fs-home-anchor"/>
          <h2 id="office-title"><StableLabel k="home:office.title"/></h2>
          <p><StableLabel k="home:office.lead"/></p>
          <ul className="fs-home-services">
            {SERVICES.map((service) => (
              <li key={service}>
                <h3><StableLabel k={`home:office.services.${service}.title`}/></h3>
                <StableLabel k={`home:office.services.${service}.body`}/>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};
