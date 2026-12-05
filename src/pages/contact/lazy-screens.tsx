import {lazy} from "react";

/* The two forms are reached by a link, not by scrolling; the home page should not carry their weight. */
export const Contact = lazy(() => import("@/pages/contact/contact-page.tsx"));
export const Support = lazy(() => import("@/pages/support/support-page.tsx"));
