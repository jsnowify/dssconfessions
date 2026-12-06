/**
 * Central SEO, GEO, and AEO Source of Truth for DSSConfessions.
 * Reused across client-side head manager, build-time prerenderer, sitemap generator,
 * JSON-LD schema builder, and llms.txt.
 */

import {
  SITE_NAME,
  SITE_ALTERNATE_NAMES,
  CANONICAL_DEFINITION,
  DISCLOSURE_SENTENCE,
  OFFICIAL_COLLEGE_NAME,
  OFFICIAL_COLLEGE_URL,
  OFFICIAL_WIKIPEDIA_URL,
  DEFAULT_LANG,
  GEO_PLACENAME,
  CREATOR_INFO,
} from "./identity.js";
import { FAQ_ITEMS } from "../content/faq.js";
export * from "./identity.js";

const DSSC_TOPIC_ENTITY = {
  "@type": "Thing",
  name: OFFICIAL_COLLEGE_NAME,
  alternateName: "DSSC",
  url: OFFICIAL_COLLEGE_URL,
  sameAs: OFFICIAL_WIKIPEDIA_URL,
};

const DAVAO_SUR_AREA = {
  "@type": "AdministrativeArea",
  name: GEO_PLACENAME,
  sameAs: "https://en.wikipedia.org/wiki/Davao_del_Sur",
};

const DSSC_AUDIENCE = {
  "@type": "Audience",
  audienceType: "Students, alumni, and community of Davao del Sur State College",
};

const CREATOR_PERSON = {
  "@type": "Person",
  name: CREATOR_INFO.name,
  alternateName: CREATOR_INFO.alternateName,
  jobTitle: CREATOR_INFO.role,
  url: CREATOR_INFO.url,
  sameAs: CREATOR_INFO.sameAs,
};

const PUBLISHER_ORG = (siteUrl) => ({
  "@type": "Organization",
  "@id": `${siteUrl}/#organization`,
  name: SITE_NAME,
  alternateName: SITE_ALTERNATE_NAMES,
  url: siteUrl,
  description: DISCLOSURE_SENTENCE,
  founder: CREATOR_PERSON,
  areaServed: DAVAO_SUR_AREA,
  logo: {
    "@type": "ImageObject",
    url: `${siteUrl}/logo-mark.svg`,
  },
  image: `${siteUrl}/og-default.png`,
});

const WEBSITE_NODE = (siteUrl) => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${siteUrl}/#website`,
  name: SITE_NAME,
  alternateName: SITE_ALTERNATE_NAMES,
  url: siteUrl,
  description: CANONICAL_DEFINITION,
  inLanguage: DEFAULT_LANG,
  about: DSSC_TOPIC_ENTITY,
  spatialCoverage: DAVAO_SUR_AREA,
  publisher: PUBLISHER_ORG(siteUrl),
  potentialAction: {
    "@type": "SearchAction",
    target: `${siteUrl}/browse?to={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
});

const WEBAPP_NODE = (siteUrl) => ({
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "@id": `${siteUrl}/#app`,
  name: SITE_NAME,
  alternateName: SITE_ALTERNATE_NAMES,
  url: siteUrl,
  description: CANONICAL_DEFINITION,
  disambiguatingDescription: DISCLOSURE_SENTENCE,
  applicationCategory: "SocialNetworkingApplication",
  operatingSystem: "Any",
  inLanguage: DEFAULT_LANG,
  isAccessibleForFree: true,
  audience: DSSC_AUDIENCE,
  areaServed: DAVAO_SUR_AREA,
  about: DSSC_TOPIC_ENTITY,
  creator: CREATOR_PERSON,
  browserRequirements: "Requires modern web browser with JavaScript enabled",
  featureList: [
    "Anonymous confession submission without user accounts",
    "Verified Spotify track search and embedded playback",
    "Zero-IP logging privacy architecture",
    "One-time 16-character author Delete Key for self-deletion",
    "Up to 500 anonymous song replies per confession mixtape",
    "Easy-Read Inter typography accessibility toggle",
  ],
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "PHP",
  },
});

function breadcrumbList(siteUrl, items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((entry, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: entry.name,
      item: `${siteUrl}${entry.item}`,
    })),
  };
}

function guideArticleNode(siteUrl, { path, headline, description, datePublished, dateModified }) {
  const url = `${siteUrl}${path}`;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
    },
    isPartOf: { "@id": `${siteUrl}/#website` },
    about: [DSSC_TOPIC_ENTITY, { "@id": `${siteUrl}/#app` }],
    spatialCoverage: DAVAO_SUR_AREA,
    headline,
    url,
    image: `${siteUrl}/og-default.png`,
    datePublished,
    dateModified,
    inLanguage: DEFAULT_LANG,
    isAccessibleForFree: true,
    author: CREATOR_PERSON,
    publisher: PUBLISHER_ORG(siteUrl),
    description,
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: ["h1", ".geo-answer-box"],
    },
  };
}

export const ROUTES_CONFIG = {
  "/": {
    path: "/",
    title: "DSSC Confessions | Anonymous Song Confessions & Stories",
    description:
      "Send an anonymous confession paired with a song to someone in the Davao del Sur State College community. Free, no account required. Independent community project.",
    robots: "index, follow",
    ogType: "website",
    h1: "Leave a confession. Attach a soundtrack.",
    breadcrumbs: [{ name: "Home", item: "/" }],
    getJsonLd: (siteUrl) => [
      WEBSITE_NODE(siteUrl),
      WEBAPP_NODE(siteUrl),
      {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "@id": `${siteUrl}/#webpage`,
        name: "DSSC Confessions | Anonymous Song Confessions & Stories",
        url: `${siteUrl}/`,
        description: CANONICAL_DEFINITION,
        disambiguatingDescription: DISCLOSURE_SENTENCE,
        inLanguage: DEFAULT_LANG,
        isPartOf: { "@id": `${siteUrl}/#website` },
        mainEntity: { "@id": `${siteUrl}/#app` },
        about: DSSC_TOPIC_ENTITY,
        spatialCoverage: DAVAO_SUR_AREA,
      },
    ],
  },
  "/dssc-confessions": {
    path: "/dssc-confessions",
    title: "DSSC Confessions | Song Dedications for the DSSC Community",
    description:
      "Send an anonymous confession paired with a song to someone in the Davao del Sur State College community. Free, no accounts. Independent student project.",
    robots: "index, follow",
    ogType: "website",
    h1: "DSSC Confessions: Send an Anonymous Song to Someone at Davao del Sur State College",
    breadcrumbs: [
      { name: "Home", item: "/" },
      { name: "DSSC Confessions", item: "/dssc-confessions" },
    ],
    getJsonLd: (siteUrl) => [
      {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "@id": `${siteUrl}/dssc-confessions#webpage`,
        name: "DSSC Confessions | Song Dedications for the DSSC Community",
        url: `${siteUrl}/dssc-confessions`,
        description: CANONICAL_DEFINITION,
        disambiguatingDescription:
          "Independent student-made website; not the official Davao del Sur State College site or portal.",
        inLanguage: DEFAULT_LANG,
        isPartOf: {
          "@id": `${siteUrl}/#website`,
          "@type": "WebSite",
          name: SITE_NAME,
          url: siteUrl,
        },
        mainEntity: { "@id": `${siteUrl}/#app` },
        about: DSSC_TOPIC_ENTITY,
        spatialCoverage: DAVAO_SUR_AREA,
        audience: DSSC_AUDIENCE,
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["h1", ".geo-answer-box"],
        },
      },
      breadcrumbList(siteUrl, [
        { name: "Home", item: "/" },
        { name: "DSSC Confessions", item: "/dssc-confessions" },
      ]),
    ],
  },
  "/browse": {
    path: "/browse",
    title: "Browse Confessions | Search Stories by Recipient Name",
    description:
      "Search anonymous confessions and Spotify song dedications by recipient name. Discover if someone left an untold story or song dedicated to you.",
    robots: "index, follow",
    ogType: "website",
    h1: "Search Confessions",
    breadcrumbs: [
      { name: "Home", item: "/" },
      { name: "Browse", item: "/browse" },
    ],
    getJsonLd: (siteUrl) => [
      {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "@id": `${siteUrl}/browse#webpage`,
        name: "Browse Confessions | Search Stories by Recipient Name",
        url: `${siteUrl}/browse`,
        description:
          "Search anonymous confessions and Spotify song dedications by recipient name.",
        disambiguatingDescription: DISCLOSURE_SENTENCE,
        inLanguage: DEFAULT_LANG,
        isPartOf: { "@id": `${siteUrl}/#website` },
        about: DSSC_TOPIC_ENTITY,
        spatialCoverage: DAVAO_SUR_AREA,
      },
      breadcrumbList(siteUrl, [
        { name: "Home", item: "/" },
        { name: "Browse", item: "/browse" },
      ]),
    ],
  },
  "/confess": {
    path: "/confess",
    title: "Send a Song Confession | Share an Anonymous Story",
    description:
      "Write an anonymous message and pair it with a Spotify song. Pour out what you never said and let it find its way to them with no sign-up required.",
    robots: "index, follow",
    ogType: "website",
    h1: "Confess Your Story",
    breadcrumbs: [
      { name: "Home", item: "/" },
      { name: "Confess", item: "/confess" },
    ],
    getJsonLd: (siteUrl) => [
      {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "@id": `${siteUrl}/confess#webpage`,
        name: "Send a Song Confession | Share an Anonymous Story",
        url: `${siteUrl}/confess`,
        description:
          "Write an anonymous message and pair it with a Spotify song with no sign-up required.",
        disambiguatingDescription: DISCLOSURE_SENTENCE,
        inLanguage: DEFAULT_LANG,
        isPartOf: { "@id": `${siteUrl}/#website` },
        about: DSSC_TOPIC_ENTITY,
        spatialCoverage: DAVAO_SUR_AREA,
      },
      breadcrumbList(siteUrl, [
        { name: "Home", item: "/" },
        { name: "Confess", item: "/confess" },
      ]),
    ],
  },
  "/about": {
    path: "/about",
    title: "About DSSC Confessions | The Anonymous Mixtape Project",
    description:
      "Learn about DSSC Confessions, our community context in Davao del Sur, privacy guarantees, and how we pair stories with music with zero IP logging.",
    robots: "index, follow",
    ogType: "website",
    h1: "About DSSC Confessions",
    breadcrumbs: [
      { name: "Home", item: "/" },
      { name: "About", item: "/about" },
    ],
    getJsonLd: (siteUrl) => [
      {
        "@context": "https://schema.org",
        "@type": "AboutPage",
        "@id": `${siteUrl}/about#webpage`,
        name: "About DSSC Confessions | The Anonymous Mixtape Project",
        url: `${siteUrl}/about`,
        description:
          "Learn about DSSC Confessions, our privacy guarantees, and how we pair community stories with music in Davao del Sur.",
        disambiguatingDescription: DISCLOSURE_SENTENCE,
        inLanguage: DEFAULT_LANG,
        isPartOf: { "@id": `${siteUrl}/#website` },
        about: DSSC_TOPIC_ENTITY,
        spatialCoverage: DAVAO_SUR_AREA,
        mainEntity: CREATOR_PERSON,
      },
      breadcrumbList(siteUrl, [
        { name: "Home", item: "/" },
        { name: "About", item: "/about" },
      ]),
    ],
  },
  "/faq": {
    path: "/faq",
    title: "Frequently Asked Questions | DSSC Confessions FAQ",
    description:
      "Find answers about DSSC Confessions: official status, affiliation, anonymity model, Spotify music, deletion keys, reporting, and zero-IP privacy.",
    robots: "index, follow",
    ogType: "website",
    h1: "Frequently Asked Questions",
    breadcrumbs: [
      { name: "Home", item: "/" },
      { name: "FAQ", item: "/faq" },
    ],
    getJsonLd: (siteUrl) => [
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "@id": `${siteUrl}/faq#webpage`,
        name: "Frequently Asked Questions | DSSC Confessions",
        url: `${siteUrl}/faq`,
        disambiguatingDescription: DISCLOSURE_SENTENCE,
        inLanguage: DEFAULT_LANG,
        isPartOf: { "@id": `${siteUrl}/#website` },
        about: DSSC_TOPIC_ENTITY,
        spatialCoverage: DAVAO_SUR_AREA,
        mainEntity: FAQ_ITEMS.map(({ question, answer }) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: { "@type": "Answer", text: answer },
        })),
      },
      breadcrumbList(siteUrl, [
        { name: "Home", item: "/" },
        { name: "FAQ", item: "/faq" },
      ]),
    ],
  },
  "/privacy": {
    path: "/privacy",
    title: "Privacy Policy & Zero-IP Guarantee | DSSC Confessions",
    description:
      "Read our strict privacy policy: no user accounts, no raw IP logging, one-time deletion keys, and community moderation for DSSC.",
    robots: "index, follow",
    ogType: "website",
    h1: "Privacy Policy & Guarantees",
    breadcrumbs: [
      { name: "Home", item: "/" },
      { name: "Privacy", item: "/privacy" },
    ],
    getJsonLd: (siteUrl) => [
      {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "@id": `${siteUrl}/privacy#webpage`,
        name: "Privacy Policy & Zero-IP Guarantee | DSSC Confessions",
        url: `${siteUrl}/privacy`,
        description:
          "Read our strict privacy policy: no user accounts, no raw IP logging, and user-controlled deletion.",
        disambiguatingDescription: DISCLOSURE_SENTENCE,
        inLanguage: DEFAULT_LANG,
        isPartOf: { "@id": `${siteUrl}/#website` },
        about: DSSC_TOPIC_ENTITY,
        spatialCoverage: DAVAO_SUR_AREA,
      },
      breadcrumbList(siteUrl, [
        { name: "Home", item: "/" },
        { name: "Privacy", item: "/privacy" },
      ]),
    ],
  },
  "/guides/how-to-send-an-anonymous-song-confession": {
    path: "/guides/how-to-send-an-anonymous-song-confession",
    title: "How to Send an Anonymous Song Confession | Guide",
    description:
      "A complete step-by-step walkthrough on writing an anonymous confession, picking the right Spotify track, saving your Delete Key, and sharing safely.",
    robots: "index, follow",
    ogType: "article",
    h1: "How to Send an Anonymous Song Confession",
    datePublished: "2026-10-18T00:00:00Z",
    dateModified: "2026-10-18T00:00:00Z",
    breadcrumbs: [
      { name: "Home", item: "/" },
      { name: "Guides", item: "/guides" },
      {
        name: "How to Send a Confession",
        item: "/guides/how-to-send-an-anonymous-song-confession",
      },
    ],
    getJsonLd: (siteUrl) => [
      guideArticleNode(siteUrl, {
        path: "/guides/how-to-send-an-anonymous-song-confession",
        headline: "How to Send an Anonymous Song Confession",
        description:
          "A complete step-by-step walkthrough on writing an anonymous confession, picking the right Spotify track, and sharing safely.",
        datePublished: "2026-10-18T00:00:00Z",
        dateModified: "2026-10-18T00:00:00Z",
      }),
      {
        "@context": "https://schema.org",
        "@type": "HowTo",
        name: "How to Send an Anonymous Song Confession on DSSC Confessions",
        description:
          "Send an anonymous confession paired with a verified Spotify song without creating an account.",
        totalTime: "PT2M",
        inLanguage: DEFAULT_LANG,
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Choose Your Recipient and Sender Identity",
            text: "Open the Confess page, enter the recipient's name or nickname in the To field, and leave From blank for Anonymous or enter a playful hint.",
            url: `${siteUrl}/confess`,
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Write Your Unspoken Words",
            text: "Write your message up to 3,000 characters without sharing private contact details.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Pair the Message with a Spotify Soundtrack",
            text: "Search for a song title or artist in the Spotify search bar and select the track to attach.",
          },
          {
            "@type": "HowToStep",
            position: 4,
            name: "Check the Live Preview and Post",
            text: "Review the card in Live Preview and tap Post Confession to publish.",
          },
          {
            "@type": "HowToStep",
            position: 5,
            name: "Save Your Private Delete Key",
            text: "Copy and store the one-time 16-character Delete Key shown after posting so you can delete the confession anytime.",
          },
        ],
      },
      breadcrumbList(siteUrl, [
        { name: "Home", item: "/" },
        {
          name: "How to Send a Confession",
          item: "/guides/how-to-send-an-anonymous-song-confession",
        },
      ]),
    ],
  },
  "/guides/how-to-choose-a-song-for-your-confession": {
    path: "/guides/how-to-choose-a-song-for-your-confession",
    title: "How to Choose a Song for Your Confession | Song Ideas",
    description:
      "Find the right soundtrack for your unspoken words. Curated song recommendations organized by feeling: missing someone, kilig, apologies, and thank-yous.",
    robots: "index, follow",
    ogType: "article",
    h1: "How to Choose a Song for Your Confession",
    datePublished: "2026-10-18T00:00:00Z",
    dateModified: "2026-10-18T00:00:00Z",
    breadcrumbs: [
      { name: "Home", item: "/" },
      { name: "Guides", item: "/guides" },
      {
        name: "Choose a Song",
        item: "/guides/how-to-choose-a-song-for-your-confession",
      },
    ],
    getJsonLd: (siteUrl) => [
      guideArticleNode(siteUrl, {
        path: "/guides/how-to-choose-a-song-for-your-confession",
        headline: "How to Choose a Song for Your Confession",
        description:
          "Find the right soundtrack for your unspoken words with curated song ideas organized by emotion.",
        datePublished: "2026-10-18T00:00:00Z",
        dateModified: "2026-10-18T00:00:00Z",
      }),
      breadcrumbList(siteUrl, [
        { name: "Home", item: "/" },
        {
          name: "Choose a Song",
          item: "/guides/how-to-choose-a-song-for-your-confession",
        },
      ]),
    ],
  },
  "/guides/is-it-safe-to-send-an-anonymous-confession": {
    path: "/guides/is-it-safe-to-send-an-anonymous-confession",
    title: "Is It Safe to Send an Anonymous Confession? | Safety Facts",
    description:
      "Understand what makes an anonymous confession truly safe. Facts on data retention, zero-IP logging, what details not to share, and takedown procedures.",
    robots: "index, follow",
    ogType: "article",
    h1: "Is It Safe to Send an Anonymous Confession?",
    datePublished: "2026-10-18T00:00:00Z",
    dateModified: "2026-10-18T00:00:00Z",
    breadcrumbs: [
      { name: "Home", item: "/" },
      { name: "Guides", item: "/guides" },
      {
        name: "Safety Guide",
        item: "/guides/is-it-safe-to-send-an-anonymous-confession",
      },
    ],
    getJsonLd: (siteUrl) => [
      guideArticleNode(siteUrl, {
        path: "/guides/is-it-safe-to-send-an-anonymous-confession",
        headline: "Is It Safe to Send an Anonymous Confession?",
        description:
          "Understand what makes an anonymous confession truly safe with real privacy and technical facts.",
        datePublished: "2026-10-18T00:00:00Z",
        dateModified: "2026-10-18T00:00:00Z",
      }),
      breadcrumbList(siteUrl, [
        { name: "Home", item: "/" },
        {
          name: "Safety Guide",
          item: "/guides/is-it-safe-to-send-an-anonymous-confession",
        },
      ]),
    ],
  },
};

export const INDEXABLE_ROUTES = Object.keys(ROUTES_CONFIG);
