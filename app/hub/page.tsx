import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { HUB_COOKIE, accessKey, isUnlocked } from '@/lib/hub-access'
import { HUB_TOOLS, type HubTool } from '@/lib/hub-tools'
import { HubUnlock, HubLock } from '@/components/hub/HubControls'
import s from '@/components/hub/hub.module.css'

// Private launcher for Kaleel's tools. Not in the nav or sitemap, noindex, and locked
// behind SPIN_ACCESS_KEY (one passphrase for every private page).
export const metadata: Metadata = {
  title: 'Tools',
  robots: { index: false, follow: false },
}
export const dynamic = 'force-dynamic'

const GROUPS: HubTool['group'][] = ['Create', 'Practice', 'Website']

export default function HubPage() {
  const unlocked = isUnlocked(cookies().get(HUB_COOKIE)?.value)
  const missing = [!process.env.ANTHROPIC_API_KEY && 'ANTHROPIC_API_KEY', !accessKey() && 'SPIN_ACCESS_KEY'].filter(Boolean) as string[]

  if (!unlocked) {
    return (
      <div className={s.page}>
        <main className={s.lockWrap}>
          <p className={s.kicker}>Boxx Automations</p>
          <h1 className={s.h1}>Tools</h1>
          {accessKey() ? (
            <HubUnlock />
          ) : (
            <p className={s.muted}>This page is not set up yet. Add SPIN_ACCESS_KEY in Vercel, then redeploy.</p>
          )}
        </main>
      </div>
    )
  }

  return (
    <div className={s.page}>
      <main className={s.wrap}>
        <div className={s.head}>
          <div>
            <p className={s.kicker}>Boxx Automations</p>
            <h1 className={s.h1}>Your tools</h1>
          </div>
          <HubLock />
        </div>
        {missing.length > 0 && (
          <p className={s.warn}>
            SPIN call practice needs {missing.join(' and ')} in Vercel (Production and Preview). Add {missing.length > 1 ? 'them' : 'it'}, then
            redeploy.
          </p>
        )}
        {GROUPS.map((g) => (
          <div key={g}>
            <h2 className={s.h2}>{g}</h2>
            <div className={s.grid}>
              {HUB_TOOLS.filter((t) => t.group === g).map((t) => {
                const external = t.href.startsWith('http')
                return (
                  <a
                    key={t.href}
                    className={s.card}
                    href={t.href}
                    {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  >
                    <strong>
                      {t.name}
                      {external && <span className={s.ext} aria-label="opens in a new tab"> ↗</span>}
                    </strong>
                    <span>{t.description}</span>
                    <span className={s.url}>{t.href.replace(/^https:\/\//, '').replace(/\/$/, '')}</span>
                  </a>
                )
              })}
            </div>
          </div>
        ))}
      </main>
    </div>
  )
}
