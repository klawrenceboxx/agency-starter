import Link from "next/link";
import { PRESS } from "@/lib/press";

// Links to our own /press page, which links out to each article, so visitors stay on the site.
export default function FeaturedIn() {
  return (
    <section className="featured-in" aria-labelledby="featured-in-title">
      <div className="wrap">
        <span className="eyebrow" id="featured-in-title">
          Featured in
        </span>
        <ul className="featured-in__list">
          {PRESS.map((f) => (
            <li key={f.url}>
              <Link href="/press">
                <strong>{f.outlet}</strong>
                {f.note && <small>{f.note}</small>}
                <span>{f.title} &rarr;</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
