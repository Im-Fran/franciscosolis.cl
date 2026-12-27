import {Navigate, useLocation} from "react-router-dom";
import {CMS_LEGACY_ROUTE, CMS_ROUTE} from "@/lib/cms/config.ts";

/**
 * The CMS used to live at `/apps/cms`, and old links still land there. The whole sub-path is
 * forwarded with its query string intact rather than dropped on the new landing, which also carries
 * the `code` and `state` of a sign-in started by a build that still asked for the old callback.
 */
export const CmsLegacyRedirect = () => {
  const {pathname, search, hash} = useLocation();
  const rest = pathname.startsWith(CMS_LEGACY_ROUTE) ? pathname.slice(CMS_LEGACY_ROUTE.length) : "";
  return <Navigate to={`${CMS_ROUTE}${rest}${search}${hash}`} replace/>;
};
