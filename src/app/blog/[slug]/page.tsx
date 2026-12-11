import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, CalendarDays, UserRound } from "lucide-react";
import { notFound } from "next/navigation";
import OfcTwHeader from "@/components/solutions/OfcTwHeader";
import SpatialFooter from "@/components/layout/SpatialFooter";
import {
  BLOG_SITE_URL,
  cleanBlogHtml,
  fetchBlogBySlug,
  fetchBlogs,
  formatDate,
  getCategoryName,
  stripHtml,
} from "@/services/blogService";
import { company } from "@/data/brandArchitecture";
import { fitDescription, fitTitle } from "@/lib/seo/fitMeta";
import {
  normalizeBlogHeadings,
  postShareImage,
  relatedPosts,
  relatedServiceLinks,
  sizeBlogImages,
} from "@/lib/blogExtras";
import "@/styles/ofc-tw.css";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
};

export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams() {
  const { data } = await fetchBlogs({ limit: 50 });
  return data.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
  searchParams,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { preview } = await searchParams;
  const post = await fetchBlogBySlug(slug, preview);
  if (!post) return {};

  const url = `${company.url}/blog/${post.slug}/`;
  const seoTitle = fitTitle(post.seo?.metaTitle || post.seo?.title || post.title);
  const seoDescription = fitDescription(
    post.seo?.metaDescription || post.seo?.description || stripHtml(post.excerpt || "")
  );
  // CMS images are 300x169 WordPress thumbnails: share a 1200x630 topic image instead.
  const share = postShareImage(post);

  return {
    title: { absolute: seoTitle },
    description: seoDescription,
    robots: preview?.trim() ? { index: false, follow: false } : undefined,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: seoTitle,
      description: seoDescription,
      url,
      images: [{ url: share.url, width: share.width, height: share.height, alt: post.title }],
      publishedTime: post.publishedDate,
      modifiedTime: post.updatedDate,
      authors: post.author ? [post.author] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: seoTitle,
      description: seoDescription,
      images: [share.url],
    },
  };
}

export default async function BlogDetailPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const { preview } = await searchParams;
  const previewMode = Boolean(preview?.trim());
  const post = await fetchBlogBySlug(slug, preview);
  if (!post) notFound();

  const url = `${company.url}/blog/${post.slug}/`;
  const { data: allPosts } = previewMode ? { data: [] } : await fetchBlogs({ limit: 50 });
  const related = relatedPosts(post, allPosts);
  const services = relatedServiceLinks(post);
  const share = postShareImage(post);
  const breadcrumbs = [
    { name: "Home", url: `${company.url}/` },
    { name: "Blog", url: `${company.url}/blog/` },
    { name: post.title, url },
  ];
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbs.map((b, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: b.name,
      item: b.url,
    })),
  };
  const seoDescription =
    post.seo?.metaDescription || post.seo?.description || stripHtml(post.excerpt || "");
  const schema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: seoDescription,
    image: [share.url],
    datePublished: post.publishedDate,
    dateModified: post.updatedDate || post.publishedDate,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    author: {
      "@type": "Organization",
      name: post.author || company.name,
      url: BLOG_SITE_URL,
    },
    publisher: {
      "@type": "Organization",
      name: company.name,
      url: company.url,
      logo: {
        "@type": "ImageObject",
        url: `${company.url}/assets/img/logo/onefulfillcenter-logo-black-text-1200.png`,
      },
    },
    articleBody: stripHtml(post.content || ""),
  };

  return (
    <div className="ofc-tw spatial-page ofc-blog">
      <OfcTwHeader activeHref="/blog/" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema).replace(/</g, "\\u003c") }}
      />

      <main className="spatial-wrap ofc-article-wrap">
        <nav aria-label="Breadcrumb" className="ofc-breadcrumb">
          <ol>
            <li><Link href="/">Home</Link></li>
            <li><Link href="/blog/">Blog</Link></li>
            <li aria-current="page">{post.title}</li>
          </ol>
        </nav>
        <Link href="/blog/" className="ofc-article-back">
          <ArrowLeft size={17} aria-hidden="true" /> Back to all articles
        </Link>

        {previewMode ? (
          <p
            className="ofc-blog-preview-banner"
            role="status"
            style={{
              marginBottom: '1.25rem',
              padding: '0.75rem 1rem',
              borderRadius: '0.5rem',
              border: '1px solid #fcd34d',
              background: '#fffbeb',
              color: '#78350f',
              fontSize: '0.875rem',
            }}
          >
            Draft preview — not public until published in admin.
          </p>
        ) : null}

        <article className="ofc-article">
          <header className="ofc-article__header">
            <span className="spatial-kicker">
              {getCategoryName(post.categories?.[0]) || "Fulfillment insights"}
            </span>
            <h1>{post.title}</h1>
            <div className="ofc-article__meta">
              {post.publishedDate ? (
                <time dateTime={post.publishedDate}>
                  <CalendarDays size={16} aria-hidden="true" />
                  {formatDate(post.publishedDate)}
                </time>
              ) : null}
              {post.author ? (
                <span><UserRound size={16} aria-hidden="true" /> {post.author}</span>
              ) : null}
            </div>
          </header>

          {post.featuredImage ? (
            <div className="ofc-article__image">
              <Image
                src={post.featuredImage}
                alt={post.title}
                fill
                priority
                unoptimized
                sizes="(min-width: 1000px) 900px, 100vw"
              />
            </div>
          ) : null}

          <div
            className="ofc-article__content"
            dangerouslySetInnerHTML={{
              __html: sizeBlogImages(normalizeBlogHeadings(cleanBlogHtml(post.content || ""))),
            }}
          />

          {Array.isArray(post.tags) && post.tags.length ? (
            <footer className="ofc-article__tags">
              {post.tags.map((tag, idx) => {
                const name = typeof tag === "string" ? tag : tag.name || tag.slug;
                return <span key={idx}>#{name}</span>;
              })}
            </footer>
          ) : null}

          {services.length ? (
            <aside className="ofc-article__services" aria-labelledby="ofc-article-services">
              <h2 id="ofc-article-services">How OneFulfillCenter can help</h2>
              <ul>
                {services.map((s) => (
                  <li key={s.href}><Link href={s.href}>{s.label}</Link></li>
                ))}
              </ul>
              <p>
                <Link href="/#quote">Get a free quote</Link> or call{" "}
                <a href="tel:+18888150306">1-888-815-0306</a>.
              </p>
            </aside>
          ) : null}
        </article>

        {related.length ? (
          <section className="ofc-related" aria-labelledby="ofc-related-title">
            <h2 id="ofc-related-title">Related articles</h2>
            <ul>
              {related.map((r) => (
                <li key={r.slug}>
                  <Link href={`/blog/${r.slug}/`}>{r.title}</Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </main>

      <SpatialFooter />
    </div>
  );
}
