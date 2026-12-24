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
import { FAQ_ITEMS } from "../content/faq.js";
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

export const ROUTES_CONFIG = {
  "/": {
    path: "/",
    title: "Say It Loud — Anonymous Confessions & Song Dedications",
    description:
      "Share an anonymous message, dedicate a song, or explore stories from people around the world on Say It Loud.",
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
        name: "Say It Loud — Anonymous Confessions & Song Dedications",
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
    title: "Browse Confessions | Search Stories by Recipient Name",
    description:
      "Search for a name or nickname to find public confessions and song dedications on Say It Loud.",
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
    title: "Send a Song Confession | Share an Anonymous Story",
    description:
      "Write a message, choose a Spotify song and share your dedication without signing up.",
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
      "How a small community project became a place for people around the world to share messages with music.",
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
          "How a small community project became a place for people around the world to share messages with music.",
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
    title: "Frequently Asked Questions | Say It Loud",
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
        name: "Frequently Asked Questions | Say It Loud",
        url: `${siteUrl}/faq`,
        inLanguage: DEFAULT_LANG,
        isPartOf: { "@id": `${siteUrl}/#website` },
        about: TOPIC,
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
    title: "How to Send an Anonymous Song Confession | Guide",
    description:
      "Learn how to write a public message, attach a Spotify song and save the key you need to delete your post.",
    robots: "index, follow",
    ogType: "article",
    h1: "How to Send an Anonymous Song Confession",
    datePublished: "2026-10-18T00:00:00Z",
    dateModified: "2026-12-24T00:00:00Z",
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
          "How to write a message, attach a song and save your Delete Key.",
        datePublished: "2026-10-18T00:00:00Z",
        dateModified: "2026-12-24T00:00:00Z",
      }),
      {
        "@context": "https://schema.org",
        "@type": "HowTo",
        name: "How to Send an Anonymous Song Confession on Say It Loud",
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
            text: "Save your Delete Key somewhere private. You will need it to remove your post.",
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
      "Choose a song for your message using a shared memory, the lyrics or a favorite recording.",
    robots: "index, follow",
    ogType: "article",
    h1: "How to Choose a Song for Your Confession",
    datePublished: "2026-10-18T00:00:00Z",
    dateModified: "2026-12-24T00:00:00Z",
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
          "Choose a song for your message using a shared memory, the lyrics or a favorite recording.",
        datePublished: "2026-10-18T00:00:00Z",
        dateModified: "2026-12-24T00:00:00Z",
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
      "Learn what readers can see and how to keep private details out of a public song dedication.",
    robots: "index, follow",
    ogType: "article",
    h1: "Is It Safe to Send an Anonymous Confession?",
    datePublished: "2026-10-18T00:00:00Z",
    dateModified: "2026-12-24T00:00:00Z",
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

export const INDEXABLE_ROUTES = Object.keys(ROUTES_CONFIG);
