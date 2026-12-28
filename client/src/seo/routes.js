/**
 * Central SEO, GEO, and AEO Source of Truth for Say It Loud.
 * Reused across client-side head manager, build-time prerenderer, sitemap generator,
 * JSON-LD schema builder, and llms.txt.
 */

import {
  SITE_NAME,
  SITE_ALTERNATE_NAMES,
  CANONICAL_DEFINITION,
  DEFAULT_LANG,
  CREATOR_INFO,
} from "./identity.js";
import { SEND_STEPS } from "../content/how-to-send.js";
import { FAQ_ITEMS } from "../content/faq.js";
import { SONG_PICKS } from "../content/songs.js";
import { EDITORIAL_PAGES } from "./pages.js";
import { PAGE_KEYWORDS } from "./keywords.js";
export * from "./identity.js";

const TOPIC = { "@type": "Thing", name: "Anonymous messages and song dedications" };
const AUDIENCE = { "@type": "Audience", audienceType: "People worldwide" };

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
  description: CANONICAL_DEFINITION,
  founder: CREATOR_PERSON,
  areaServed: "Worldwide",
  logo: {
    "@type": "ImageObject",
    url: `${siteUrl}/logo.svg`,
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
  about: TOPIC,
  publisher: PUBLISHER_ORG(siteUrl),
});

const WEBAPP_NODE = (siteUrl) => ({
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "@id": `${siteUrl}/#app`,
  name: SITE_NAME,
  alternateName: SITE_ALTERNATE_NAMES,
  url: siteUrl,
  description: CANONICAL_DEFINITION,
  applicationCategory: "SocialNetworkingApplication",
  operatingSystem: "Any",
  inLanguage: DEFAULT_LANG,
  isAccessibleForFree: true,
  audience: AUDIENCE,
  areaServed: "Worldwide",
  about: TOPIC,
  creator: CREATOR_PERSON,
  browserRequirements: "Requires modern web browser with JavaScript enabled",
  featureList: [
    "Anonymous confession submission without user accounts",
    "Verified Spotify track search and embedded playback",
    "Private Delete Key for removing a post",
    "Up to 500 anonymous song replies per confession mixtape",
    "Easy-Read Inter typography accessibility toggle",
  ],
  offers: {
    "@type": "Offer",
    price: "0",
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
    about: [TOPIC, { "@id": `${siteUrl}/#app` }],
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

function songListNode(siteUrl, path, name) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${siteUrl}${path}#songs`,
    name,
    itemListElement: SONG_PICKS[path].map(([title, artist], i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "MusicRecording",
        name: title,
        byArtist: { "@type": "MusicGroup", name: artist },
      },
    })),
  };
}

export const ROUTES_CONFIG = {
  "/": {
    path: "/",
    title: "Say It Loud: Anonymous Confession Website With Songs",
    description:
      "Post an anonymous confession with a Spotify song. Search your name for messages, share the link and get song replies. Free, no account needed.",
    robots: "index, follow",
    ogType: "website",
    h1: "say it loud.",
    breadcrumbs: [{ name: "Home", item: "/" }],
    getJsonLd: (siteUrl) => [
      WEBSITE_NODE(siteUrl),
      WEBAPP_NODE(siteUrl),
      {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "@id": `${siteUrl}/#webpage`,
        name: "Say It Loud: Anonymous Confession Website With Songs",
        url: `${siteUrl}/`,
        description: CANONICAL_DEFINITION,
        inLanguage: DEFAULT_LANG,
        isPartOf: { "@id": `${siteUrl}/#website` },
        mainEntity: { "@id": `${siteUrl}/#app` },
        about: TOPIC,
      },
    ],
  },
  "/dssc-confessions": {
    path: "/dssc-confessions",
    title: "Community Guidelines | Say It Loud",
    description:
      "Read the Say It Loud community guidelines for posting messages, respecting privacy and reporting harmful content.",
    robots: "index, follow",
    ogType: "website",
    h1: "Community Guidelines",
    breadcrumbs: [
      { name: "Home", item: "/" },
      { name: "Community Guidelines", item: "/dssc-confessions" },
    ],
    getJsonLd: (siteUrl) => [
      {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "@id": `${siteUrl}/dssc-confessions#webpage`,
        name: "Community Guidelines | Say It Loud",
        url: `${siteUrl}/dssc-confessions`,
        description: "How to respect privacy and report harmful posts on Say It Loud.",
        inLanguage: DEFAULT_LANG,
        isPartOf: {
          "@id": `${siteUrl}/#website`,
          "@type": "WebSite",
          name: SITE_NAME,
          url: siteUrl,
        },
        mainEntity: { "@id": `${siteUrl}/#app` },
        about: TOPIC,
        audience: AUDIENCE,
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["h1", ".geo-answer-box"],
        },
      },
      breadcrumbList(siteUrl, [
        { name: "Home", item: "/" },
        { name: "Community Guidelines", item: "/dssc-confessions" },
      ]),
    ],
  },
  "/browse": {
    path: "/browse",
    title: "Browse Anonymous Confessions and Song Dedications | Say It Loud",
    description:
      "Find a song dedicated to you. Search a name or nickname, or browse anonymous confessions and messages paired with songs.",
    robots: "index, follow",
    ogType: "website",
    h1: "Browse Song Dedications",
    breadcrumbs: [
      { name: "Home", item: "/" },
      { name: "Browse", item: "/browse" },
    ],
    getJsonLd: (siteUrl) => [
      {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "@id": `${siteUrl}/browse#webpage`,
        name: "Browse Anonymous Confessions and Song Dedications | Say It Loud",
        url: `${siteUrl}/browse`,
        description:
          "Search anonymous confessions and Spotify song dedications by recipient name.",
        inLanguage: DEFAULT_LANG,
        isPartOf: { "@id": `${siteUrl}/#website` },
        about: TOPIC,
      },
      breadcrumbList(siteUrl, [
        { name: "Home", item: "/" },
        { name: "Browse", item: "/browse" },
      ]),
    ],
  },
  "/confess": {
    path: "/confess",
    title: "Send a Song to Someone Anonymously | Say It Loud",
    description:
      "Send a song with a message for your crush or a friend. Choose a Spotify track, post publicly and share the link without signing up.",
    robots: "index, follow",
    ogType: "website",
    h1: "Send a Song With a Message",
    breadcrumbs: [
      { name: "Home", item: "/" },
      { name: "Confess", item: "/confess" },
    ],
    getJsonLd: (siteUrl) => [
      {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "@id": `${siteUrl}/confess#webpage`,
        name: "Send a Song to Someone Anonymously | Say It Loud",
        url: `${siteUrl}/confess`,
        description:
          "Write an anonymous message and pair it with a Spotify song with no sign-up required.",
        inLanguage: DEFAULT_LANG,
        isPartOf: { "@id": `${siteUrl}/#website` },
        about: TOPIC,
      },
      breadcrumbList(siteUrl, [
        { name: "Home", item: "/" },
        { name: "Confess", item: "/confess" },
      ]),
    ],
  },
  "/about": {
    path: "/about",
    title: "About Say It Loud",
    description:
      "Meet Say It Loud, formerly dssconfessions. Learn how public song dedications, anonymous replies and removal requests work.",
    robots: "index, follow",
    ogType: "website",
    h1: "About Say It Loud",
    breadcrumbs: [
      { name: "Home", item: "/" },
      { name: "About", item: "/about" },
    ],
    getJsonLd: (siteUrl) => [
      {
        "@context": "https://schema.org",
        "@type": "AboutPage",
        "@id": `${siteUrl}/about#webpage`,
        name: "About Say It Loud",
        url: `${siteUrl}/about`,
        description:
          "Meet Say It Loud, formerly dssconfessions. Learn how public song dedications, anonymous replies and removal requests work.",
        inLanguage: DEFAULT_LANG,
        isPartOf: { "@id": `${siteUrl}/#website` },
        about: TOPIC,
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
    title: "Song Confession FAQ: Notifications and Deletion | Say It Loud",
    description:
      "Learn how to send a message, find a song, delete a post or report a problem on Say It Loud.",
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
        name: "Song Confession FAQ: Notifications and Deletion | Say It Loud",
        url: `${siteUrl}/faq`,
        inLanguage: DEFAULT_LANG,
        isPartOf: { "@id": `${siteUrl}/#website` },
        about: TOPIC,
        mainEntity: FAQ_ITEMS.map(({ question, answer, lang }) => ({
          "@type": "Question",
          inLanguage: lang || DEFAULT_LANG,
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
    title: "Privacy Policy | Say It Loud",
    description:
      "See what is public on Say It Loud, what the site stores and how to request removal of a post.",
    robots: "index, follow",
    ogType: "website",
    h1: "Privacy Policy",
    breadcrumbs: [
      { name: "Home", item: "/" },
      { name: "Privacy", item: "/privacy" },
    ],
    getJsonLd: (siteUrl) => [
      {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "@id": `${siteUrl}/privacy#webpage`,
        name: "Privacy Policy | Say It Loud",
        url: `${siteUrl}/privacy`,
        description:
          "See what is public on Say It Loud, what the site stores and how to request removal of a post.",
        inLanguage: DEFAULT_LANG,
        isPartOf: { "@id": `${siteUrl}/#website` },
        about: TOPIC,
      },
      breadcrumbList(siteUrl, [
        { name: "Home", item: "/" },
        { name: "Privacy", item: "/privacy" },
      ]),
    ],
  },
  "/guides/how-to-send-an-anonymous-song-confession": {
    path: "/guides/how-to-send-an-anonymous-song-confession",
    title: "How to Send an Anonymous Song to Your Crush | Say It Loud",
    description:
      "Learn how to write a public message, attach a Spotify song and save the key you need to delete your post.",
    robots: "index, follow",
    ogType: "article",
    h1: "How to Send an Anonymous Song Confession",
    datePublished: "2026-10-18T00:00:00Z",
    dateModified: "2026-12-27T00:00:00Z",
    breadcrumbs: [
      { name: "Home", item: "/" },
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
          "How to write a message, attach a song and save your Delete Key.",
        datePublished: "2026-10-18T00:00:00Z",
        dateModified: "2026-12-27T00:00:00Z",
      }),
      {
        "@context": "https://schema.org",
        "@type": "HowTo",
        name: "How to Send an Anonymous Song Confession on Say It Loud",
        description:
          "Send an anonymous confession paired with a verified Spotify song without creating an account.",
        inLanguage: DEFAULT_LANG,
        step: SEND_STEPS.map(({ name, text }, i) => ({
          "@type": "HowToStep",
          position: i + 1,
          name,
          text,
        })),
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
    title: "How to Choose a Dedication Song | Say It Loud",
    description:
      "Choose songs to confess your feelings, thank a friend or say goodbye. Compare OPM picks and match the tone of your dedication to the moment.",
    robots: "index, follow",
    ogType: "article",
    h1: "How to Choose a Song for Your Confession",
    datePublished: "2026-10-18T00:00:00Z",
    dateModified: "2026-12-27T00:00:00Z",
    breadcrumbs: [
      { name: "Home", item: "/" },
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
          "Choose songs to confess your feelings, thank a friend or say goodbye. Compare OPM picks and match the tone of your dedication to the moment.",
        datePublished: "2026-10-18T00:00:00Z",
        dateModified: "2026-12-27T00:00:00Z",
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
    title: "Are Anonymous Confessions Really Anonymous? | Say It Loud",
    description:
      "Learn what readers can see and how to keep private details out of a public song dedication.",
    robots: "index, follow",
    ogType: "article",
    h1: "Is It Safe to Send an Anonymous Confession?",
    datePublished: "2026-10-18T00:00:00Z",
    dateModified: "2026-12-24T00:00:00Z",
    breadcrumbs: [
      { name: "Home", item: "/" },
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
          "Learn what readers can see and how to keep private details out of a public song dedication.",
        datePublished: "2026-10-18T00:00:00Z",
        dateModified: "2026-12-24T00:00:00Z",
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

for (const [path, { label, h1, description, datePublished, dateModified }] of Object.entries(EDITORIAL_PAGES)) {
  const breadcrumbs = [{ name: "Home", item: "/" }, { name: label, item: path }];
  ROUTES_CONFIG[path] = {
    path, h1, description, breadcrumbs, datePublished, dateModified,
    title: h1 + " | Say It Loud",
    robots: "index, follow",
    ogType: "article",
    getJsonLd: siteUrl => [
      guideArticleNode(siteUrl, { path, headline: h1, description, datePublished, dateModified }),
      ...(SONG_PICKS[path] ? [songListNode(siteUrl, path, h1)] : []),
      breadcrumbList(siteUrl, breadcrumbs),
    ],
  };
}

export const INDEXABLE_ROUTES = Object.keys(ROUTES_CONFIG);
for (const path of INDEXABLE_ROUTES) {
  ROUTES_CONFIG[path].keywords = PAGE_KEYWORDS[path].join(", ");
}
