import { useEffect } from "react";

type SEOProps = {
  title: string;
  description: string;
  path?: string;
  image?: string;
  type?: "website" | "article";
  jsonLd?: Record<string, unknown>;
};

const siteUrl = "https://admm.com.br";
const defaultImage = `${siteUrl}/logo.png`;
const siteName = "AD Ministério Missionário";

function setMeta(selector: string, attribute: "name" | "property", key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(selector);

  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }

  element.setAttribute("content", content);
}

function setCanonical(url: string) {
  let element = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');

  if (!element) {
    element = document.createElement("link");
    element.setAttribute("rel", "canonical");
    document.head.appendChild(element);
  }

  element.setAttribute("href", url);
}

const SEO = ({
  title,
  description,
  path = "/",
  image = defaultImage,
  type = "website",
  jsonLd,
}: SEOProps) => {
  useEffect(() => {
    const canonicalUrl = `${siteUrl}${path}`;
    const fullTitle = title.includes(siteName) ? title : `${title} | ${siteName}`;

    document.title = fullTitle;
    setCanonical(canonicalUrl);

    setMeta('meta[name="description"]', "name", "description", description);
    setMeta('meta[name="robots"]', "name", "robots", "index, follow");
    setMeta('meta[property="og:site_name"]', "property", "og:site_name", siteName);
    setMeta('meta[property="og:title"]', "property", "og:title", fullTitle);
    setMeta('meta[property="og:description"]', "property", "og:description", description);
    setMeta('meta[property="og:type"]', "property", "og:type", type);
    setMeta('meta[property="og:url"]', "property", "og:url", canonicalUrl);
    setMeta('meta[property="og:image"]', "property", "og:image", image);
    setMeta('meta[property="og:locale"]', "property", "og:locale", "pt_BR");
    setMeta('meta[name="twitter:card"]', "name", "twitter:card", "summary_large_image");
    setMeta('meta[name="twitter:title"]', "name", "twitter:title", fullTitle);
    setMeta('meta[name="twitter:description"]', "name", "twitter:description", description);
    setMeta('meta[name="twitter:image"]', "name", "twitter:image", image);

    const schema = document.getElementById("page-schema") || document.createElement("script");
    schema.id = "page-schema";
    schema.setAttribute("type", "application/ld+json");
    schema.textContent = JSON.stringify(
      jsonLd || {
        "@context": "https://schema.org",
        "@type": "Church",
        name: siteName,
        url: siteUrl,
        image,
        logo: `${siteUrl}/logo.png`,
        address: {
          "@type": "PostalAddress",
          streetAddress: "Rua Tulipas, 23 QD 07, Parque Chuno, Jardim Primavera",
          addressLocality: "Duque de Caxias",
          addressRegion: "RJ",
          addressCountry: "BR",
        },
      },
    );

    if (!schema.parentElement) {
      document.head.appendChild(schema);
    }
  }, [description, image, jsonLd, path, title, type]);

  return null;
};

export default SEO;
