import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { resolveAssetUrl } from '../../assets/images';

interface RouteSeo {
  title: string;
  description: string;
  robots: string;
  ogType: 'website' | 'article';
  imageUrl?: string;
  jsonLd?: Record<string, any> | null;
}

function truncateText(text: string, maxLen: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  return clean.slice(0, maxLen - 1).trimEnd() + '…';
}

function upsertMeta(attrName: 'name' | 'property', attrValue: string, content: string) {
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function upsertDynamicJsonLd(data: Record<string, any> | null) {
  const existing = document.getElementById('dynamic-seo-jsonld');
  if (!data) {
    if (existing) existing.remove();
    return;
  }
  let script = existing as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = 'dynamic-seo-jsonld';
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
}

function toAbsoluteImageUrl(rawUrl: string | undefined, origin: string): string {
  const fallback = `${origin}/og-cover.jpg`;
  if (!rawUrl) return fallback;
  const resolved = resolveAssetUrl(rawUrl);
  if (!resolved) return fallback;
  if (resolved.startsWith('https://') || resolved.startsWith('http://')) {
    return resolved;
  }
  if (resolved.startsWith('/')) {
    return `${origin}${resolved}`;
  }
  return fallback;
}

export const SeoManager: React.FC = () => {
  const { pathname } = useLocation();
  const { projects, news } = useData();

  useEffect(() => {
    const origin = window.location.origin;
    const canonicalUrl = `${origin}${pathname === '/' ? '/' : pathname.replace(/\/+$/, '')}`;
    const defaultDesc =
      "ONG ProGen Bénin : éducation, leadership et autonomisation des filles, des jeunes et des communautés rurales au Bénin. Découvrez et soutenez nos actions.";

    let seo: RouteSeo = {
      title: 'Page introuvable | ProGen Bénin',
      description: defaultDesc,
      robots: 'noindex, follow',
      ogType: 'website',
      imageUrl: `${origin}/og-cover.jpg`,
      jsonLd: null,
    };

    if (pathname === '/') {
      seo = {
        title: 'ProGen Bénin - ONG Éducation & Leadership',
        description: defaultDesc,
        robots: 'index, follow',
        ogType: 'website',
        imageUrl: `${origin}/og-cover.jpg`,
        jsonLd: null,
      };
    } else if (pathname === '/actualites') {
      seo = {
        title: 'Actualités & Terrain | ProGen Bénin',
        description:
          "Suivez les actualités, bilans d'ateliers et actions de terrain de l'ONG ProGen Bénin pour l'éducation et la jeunesse au Bénin.",
        robots: 'index, follow',
        ogType: 'website',
        imageUrl: `${origin}/og-cover.jpg`,
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${origin}/` },
            { '@type': 'ListItem', position: 2, name: 'Actualités', item: canonicalUrl },
          ],
        },
      };
    } else if (pathname.startsWith('/actualites/')) {
      const slug = pathname.replace('/actualites/', '').replace(/\/+$/, '');
      const article = news.find((n) => n.slug === slug);
      if (article) {
        const desc = truncateText(article.excerpt || article.content || defaultDesc, 158);
        const img = toAbsoluteImageUrl(article.coverImage, origin);
        seo = {
          title: `${truncateText(article.title, 44)} | ProGen Bénin`,
          description: desc,
          robots: 'index, follow',
          ogType: 'article',
          imageUrl: img,
          jsonLd: {
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'NewsArticle',
                headline: article.title,
                description: desc,
                image: [img],
                datePublished: article.date || undefined,
                author: {
                  '@type': 'Organization',
                  name: 'ProGen Bénin',
                },
                publisher: {
                  '@type': 'Organization',
                  name: 'ProGen Bénin',
                  logo: { '@type': 'ImageObject', url: `${origin}/logo.svg` },
                },
                mainEntityOfPage: canonicalUrl,
              },
              {
                '@type': 'BreadcrumbList',
                itemListElement: [
                  { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${origin}/` },
                  { '@type': 'ListItem', position: 2, name: 'Actualités', item: `${origin}/actualites` },
                  { '@type': 'ListItem', position: 3, name: article.title, item: canonicalUrl },
                ],
              },
            ],
          },
        };
      }
    } else if (pathname === '/a-propos') {
      seo = {
        title: "À propos de l'ONG | ProGen Bénin",
        description:
          "Découvrez la mission, la gouvernance, l'équipe et les zones d'intervention de l'ONG Prochaine Génération Bénin (ProGen Bénin).",
        robots: 'index, follow',
        ogType: 'website',
        imageUrl: `${origin}/og-cover.jpg`,
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${origin}/` },
            { '@type': 'ListItem', position: 2, name: 'À propos', item: canonicalUrl },
          ],
        },
      };
    } else if (pathname === '/projets') {
      seo = {
        title: 'Projets & Programmes | ProGen Bénin',
        description:
          "Explorez les projets d'éducation, STEM, inclusion et entrepreneuriat portés par l'ONG ProGen Bénin dans cinq départements du Bénin.",
        robots: 'index, follow',
        ogType: 'website',
        imageUrl: `${origin}/og-cover.jpg`,
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${origin}/` },
            { '@type': 'ListItem', position: 2, name: 'Projets', item: canonicalUrl },
          ],
        },
      };
    } else if (pathname.startsWith('/projets/')) {
      const slug = pathname.replace('/projets/', '').replace(/\/+$/, '');
      const project = projects.find((p) => p.slug === slug);
      if (project) {
        const desc = truncateText(project.summary || project.description || defaultDesc, 158);
        const img = toAbsoluteImageUrl(project.coverImage, origin);
        seo = {
          title: `${truncateText(project.title, 44)} | ProGen Bénin`,
          description: desc,
          robots: 'index, follow',
          ogType: 'website',
          imageUrl: img,
          jsonLd: {
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'CreativeWork',
                name: project.title,
                description: desc,
                image: img,
                url: canonicalUrl,
                creator: {
                  '@type': 'Organization',
                  name: 'ProGen Bénin',
                },
              },
              {
                '@type': 'BreadcrumbList',
                itemListElement: [
                  { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${origin}/` },
                  { '@type': 'ListItem', position: 2, name: 'Projets', item: `${origin}/projets` },
                  { '@type': 'ListItem', position: 3, name: project.title, item: canonicalUrl },
                ],
              },
            ],
          },
        };
      }
    } else if (pathname === '/soutenir') {
      seo = {
        title: 'Soutenir & Faire un Don | ProGen Bénin',
        description:
          "Soutenez l'éducation et l'autonomisation des filles et des jeunes au Bénin : faites un don financier ou matériel à ProGen Bénin.",
        robots: 'index, follow',
        ogType: 'website',
        imageUrl: `${origin}/og-cover.jpg`,
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${origin}/` },
            { '@type': 'ListItem', position: 2, name: 'Soutenir & Dons', item: canonicalUrl },
          ],
        },
      };
    } else if (pathname === '/partenaires') {
      seo = {
        title: 'Nos Partenaires | ProGen Bénin',
        description:
          "Découvrez les partenaires institutionnels, techniques et éducatifs qui accompagnent les programmes de l'ONG ProGen Bénin.",
        robots: 'index, follow',
        ogType: 'website',
        imageUrl: `${origin}/og-cover.jpg`,
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${origin}/` },
            { '@type': 'ListItem', position: 2, name: 'Partenaires', item: canonicalUrl },
          ],
        },
      };
    } else if (pathname === '/contacts') {
      seo = {
        title: 'Contacts & Siège | ProGen Bénin',
        description:
          "Contactez l'équipe de l'ONG ProGen Bénin à Abomey-Calavi pour un partenariat, un don ou toute demande d'information.",
        robots: 'index, follow',
        ogType: 'website',
        imageUrl: `${origin}/og-cover.jpg`,
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'ContactPage',
          name: 'Contacts - ProGen Bénin',
          url: canonicalUrl,
        },
      };
    } else if (pathname === '/admin' || pathname === '/espace-admin') {
      seo = {
        title: 'Console Administration | ProGen Bénin',
        description: "Espace d'administration sécurisé de l'ONG ProGen Bénin.",
        robots: 'noindex, nofollow',
        ogType: 'website',
        imageUrl: `${origin}/og-cover.jpg`,
        jsonLd: null,
      };
    }

    document.title = seo.title;
    upsertMeta('name', 'description', seo.description);
    upsertMeta('name', 'robots', seo.robots);
    upsertCanonical(canonicalUrl);

    upsertMeta('property', 'og:type', seo.ogType);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:title', seo.title);
    upsertMeta('property', 'og:description', seo.description);
    upsertMeta('property', 'og:image', seo.imageUrl || `${origin}/og-cover.jpg`);

    upsertMeta('name', 'twitter:title', seo.title);
    upsertMeta('name', 'twitter:description', seo.description);
    upsertMeta('name', 'twitter:image', seo.imageUrl || `${origin}/og-cover.jpg`);

    upsertDynamicJsonLd(seo.jsonLd || null);
  }, [pathname, projects, news]);

  return null;
};
