import {Link} from "react-router-dom";
import {StableLabel} from "@/components/ui/stable-label.tsx";
import {CONTACT_ROUTE, SUPPORT_ROUTE} from "@/lib/company.ts";

export const Plaza = () => {
  return (
    <section id="contact" data-stop="7" aria-labelledby="plaza-title" className="fs-home-plaza">
      <div className="fs-home-wrap">
        <h2 id="plaza-title"><StableLabel k="home:plaza.title"/></h2>
        <p><StableLabel k="home:plaza.lead"/></p>
        <div className="fs-home-actions">
          <Link to={CONTACT_ROUTE} className="fs-home-button"><StableLabel k="home:plaza.cta_contact"/></Link>
          <Link to={SUPPORT_ROUTE} className="fs-home-button fs-home-button-light"><StableLabel k="home:plaza.cta_support"/></Link>
        </div>
      </div>
    </section>
  );
};
