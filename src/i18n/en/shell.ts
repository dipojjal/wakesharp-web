import { SAFETY_NOTICE, SITE } from '../../config/site';

/**
 * Strings shared by every page: head metadata, header, footer, layouts and the
 * mascot's alt text. `{publisher}`, `{year}`, `{email}` and `{date}` are
 * supplied by the templates from src/config/site.ts.
 */
export const shell = {
  /** The sitewide meta + OG description; the JSON-LD one reads it too. */
  siteDescription: "WakeSharp is a loud alarm clock with math, camera, walking and exercise missions, group alarms, calendar alarms and daily scores. For iPhone and Android.",
  /** The footer strapline. The brand line stays here after it left the hero headline. */
  tagline: SITE.tagline as string,
  /** Minimum OS versions, mirrored from SITE.requirements so the sentence around them translates. */
  requirements: { ios: SITE.requirements.ios as string, android: SITE.requirements.android as string },
  ogImageAlt: `WakeSharp - wake up sharp, not just awake.`,
  rssTitle: `WakeSharp Blog`,
  skipLink: `Skip to content`,
  brandHome: `WakeSharp - home`,

  nav: {
    aria: `Main`,
    features: `Features`,
    pricing: `Pricing`,
    blog: `Blog`,
    contact: `Contact`,
    faq: `FAQ`,
    cta: `Try WakeSharp For Free`,
  },

  language: {
    /** Visually hidden label on the header disclosure and the footer list heading. */
    label: `Language`,
    /** aria-label of the footer language list. */
    listAria: `Site language`,
  },

  footer: {
    product: `Product`,
    legal: `Legal`,
    contact: `Contact`,
    features: `Features`,
    sharpnessScore: `Sharpness Score`,
    pricing: `Pricing`,
    blog: `Blog`,
    faq: `FAQ`,
    privacy: `Privacy Policy`,
    terms: `Terms of Service`,
    support: `Support`,
    deleteAccount: `Delete your account`,
    about: `About`,
    contactForm: `Contact form`,
    builtBy: `Built by {publisher}, a small independent studio.`,
    pleaseNote: `Please note.`,
    /** The liability sentence. Translate it faithfully; never soften it. */
    safetyNotice: SAFETY_NOTICE,
    fullSafetyNotice: `Full safety notice`,
    rights: `© {year} {publisher}. All rights reserved.`,
  },

  /**
   * Shown near the store buttons on a localized page whose language the Android
   * app does not ship in (StoreButtons reads SITE.appLanguages): the iPhone app
   * speaks it, Android does not yet. Name the languages in this locale.
   */
  appLanguageNote: `The WakeSharp app is available in 45 languages on iPhone. On Android it is in English, Spanish, Russian, Turkish, German, French and Arabic.`,

  /**
   * The "As seen on" badge (src/components/PressBadge.astro). The label is the
   * literal "As seen on" in each language, the wording the app's badge uses,
   * and never "Featured in", "Covered by" or "In the press": the source is a
   * paid press release (src/config/press.ts). The outlets' names are not
   * translated.
   */
  press: {
    label: `As seen on`,
  },

  legalLayout: {
    lastUpdated: `Last updated {date}`,
    questions: `Questions about this page? Email [{email}](email).`,
  },

  /** Alt text per mascot pose (src/components/Lark.astro). */
  lark: {
    hero: `WakeSharp mascot, hero`,
    asleep: `WakeSharp mascot, asleep`,
    waking: `WakeSharp mascot, waking`,
    focused: `WakeSharp mascot, focused`,
    celebrating: `WakeSharp mascot, celebrating`,
    encouraging: `WakeSharp mascot, encouraging`,
  },
};
