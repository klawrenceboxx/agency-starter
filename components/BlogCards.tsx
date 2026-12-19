import Link from 'next/link'
import { getPost } from '@/lib/blog-posts'
import { fmtDate, postKind, readMinutes } from '@/lib/blog-meta'

// Blog post cards (same look as /blog) for internal linking from the home page, /services and posts.
export default function BlogCards({ slugs }: { slugs: string[] }) {
  const posts = slugs.map(getPost).filter((p): p is NonNullable<typeof p> => Boolean(p))
  if (!posts.length) return null
  return (
    <ul className="blog-grid">
      {posts.map((p) => (
        <li key={p.slug}>
          <Link href={`/blog/${p.slug}`} className="blog-card">
            <span className="blog-card-kind">{postKind(p.slug)}</span>
            <h3 className="blog-card-title">{p.h1}</h3>
            <p className="blog-card-desc">{p.metaDescription}</p>
            <span className="blog-card-meta">
              {readMinutes(p)} min read · Updated <time dateTime={p.updated}>{fmtDate(p.updated)}</time>
            </span>
            <span className="blog-card-cta">Read the guide <span aria-hidden="true">→</span></span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
