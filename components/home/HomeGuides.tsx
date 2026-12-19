import Link from 'next/link'
import BlogCards from '@/components/BlogCards'
import { FOOTER_SERVICE_LINKS, HOME_GUIDE_POSTS } from '@/lib/internal-links'

export default function HomeGuides() {
  const local = FOOTER_SERVICE_LINKS.filter((l) => l.href.startsWith('/services/'))
  return (
    <section aria-labelledby="home-guides-title">
      <div className="wrap">
        <div className="svc-head">
          <h2 className="h2" id="home-guides-title">Free guides for small business owners</h2>
          <Link className="textlink" href="/blog">All guides</Link>
        </div>
        <BlogCards slugs={HOME_GUIDE_POSTS} />
        <p className="post-next home-local-links">
          Local services:{' '}
          {local.map((l, i) => (
            <span key={l.href}>
              {i > 0 && ' · '}
              <Link href={l.href}>{l.label}</Link>
            </span>
          ))}
        </p>
      </div>
    </section>
  )
}
