import Image from 'next/image'
import Link from 'next/link'
import type { Locale, messages } from '@/i18n/messages'

const section = 'border-b border-input px-5 py-12 sm:px-8 lg:px-12 lg:py-16'
const wrap = 'mx-auto max-w-6xl'
const heading = 'font-serif text-3xl leading-tight font-semibold sm:text-4xl'
const body = 'mt-4 leading-relaxed text-home-muted'
const label =
  'mb-4 text-xs font-semibold tracking-widest uppercase text-primary'
const frame = 'rounded-2xl border border-[#d4ac60] p-1'
const imageSizes = '(max-width: 767px) calc(100vw - 40px), 50vw'

export function PublicHome({
  copy,
  loginHref,
}: {
  copy: (typeof messages)[Locale]
  loginHref: string
}) {
  return (
    <main>
      <section className={`${section} bg-home-panel`}>
        <div className={`${wrap} grid items-center gap-8 md:grid-cols-2`}>
          <div>
            <p
              className={`${label} flex items-center gap-2 before:h-px before:w-8 before:bg-[#d4ac60]`}
            >
              {copy.eyebrow}
            </p>
            <h1 className="font-serif text-4xl leading-[1.12] font-bold sm:text-5xl lg:text-[3.25rem]">
              {copy.hero}
            </h1>
            <p className={body}>{copy.heroDescription}</p>
            <a
              href="#features"
              className="mt-7 inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-lg bg-primary px-8 text-sm font-semibold text-home-on-primary sm:w-auto"
            >
              {copy.explore}
              <span aria-hidden="true">→</span>
            </a>
          </div>
          <div className={frame}>
            <Image
              src="/images/wedding-couple.jpg"
              alt={copy.heroAlt}
              width={1376}
              height={768}
              preload
              className="aspect-[1.25] w-full rounded-xl object-cover"
              sizes={imageSizes}
            />
          </div>
        </div>
      </section>

      <section id="features" className={section}>
        <div
          className={`${wrap} grid items-center gap-8 md:grid-cols-[5fr_7fr]`}
        >
          <div>
            <p className={`${label} text-secondary`}>{copy.featureEyebrow}</p>
            <h2 className={heading}>{copy.planningTitle}</h2>
            <p className={body}>{copy.planningBody}</p>
            <ul className="mt-5 space-y-2 text-sm">
              {copy.planningPoints.map((point) => (
                <li key={point} className="flex gap-2">
                  <span aria-hidden="true" className="text-secondary">
                    ✓
                  </span>
                  {point}
                </li>
              ))}
            </ul>
          </div>
          <Image
            src="/images/wedding-ceremony.jpg"
            alt={copy.planningAlt}
            width={1376}
            height={768}
            className="h-auto w-full rounded-2xl border border-input"
            sizes="(max-width: 767px) calc(100vw - 40px), 58vw"
          />
        </div>
      </section>

      <section className={`${section} bg-home-panel`}>
        <div className={`${wrap} grid items-center gap-8 md:grid-cols-2`}>
          <div className={`${frame} order-2 md:order-1`}>
            <Image
              src="/images/mandapam.jpg"
              alt={copy.invitationAlt}
              width={896}
              height={1200}
              className="aspect-[1.44] w-full rounded-xl object-cover"
              sizes={imageSizes}
            />
          </div>
          <div className="order-1 md:order-2">
            <p className={label}>{copy.invitationEyebrow}</p>
            <h2 className={heading}>{copy.invitationsTitle}</h2>
            <p className={body}>{copy.invitationsBody}</p>
            <p
              className="mt-4 inline-block rounded-xl border border-input bg-background px-4 py-3 text-sm text-primary"
              lang="te"
            >
              {copy.invitationLabel}
            </p>
          </div>
        </div>
      </section>

      <section className={section}>
        <div className={wrap}>
          <p className={`${label} text-secondary`}>{copy.featureHeading}</p>
          <h2 className={`${heading} max-w-2xl`}>{copy.forEveryone}</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {[
              {
                title: copy.guestTitle,
                description: copy.guestBody,
                icon: 'calendar',
              },
              {
                title: copy.photographerTitle,
                description: copy.photographerBody,
                icon: 'camera',
              },
              {
                title: copy.galleryTitle,
                description: copy.galleryBody,
                icon: 'lock',
              },
            ].map(({ title, description, icon }) => (
              <article
                key={icon}
                className="rounded-xl border border-input p-6"
              >
                <span
                  className={`mb-4 grid size-10 place-items-center rounded-lg ${icon === 'camera' ? 'bg-secondary/10 text-secondary' : 'bg-primary/10 text-primary'}`}
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="size-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    {icon === 'calendar' && (
                      <>
                        <rect x="4" y="6" width="16" height="14" rx="2" />
                        <path d="M8 4v4m8-4v4M4 11h16m-11 4 2 2 4-4" />
                      </>
                    )}
                    {icon === 'camera' && (
                      <>
                        <path d="M4 7h4l2-3h4l2 3h4v13H4z" />
                        <circle cx="12" cy="13" r="3" />
                      </>
                    )}
                    {icon === 'lock' && (
                      <>
                        <rect x="5" y="10" width="14" height="11" rx="2" />
                        <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                      </>
                    )}
                  </svg>
                </span>
                <h3 className="text-lg font-semibold">{title}</h3>
                <p className={`${body} text-sm`}>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="experience" className={`${section} bg-home-panel`}>
        <div
          className={`${wrap} grid items-center gap-8 md:grid-cols-[5fr_7fr]`}
        >
          <div>
            <p className={label}>{copy.traditionEyebrow}</p>
            <h2 className={heading}>{copy.traditionHeading}</h2>
            <p className={body}>{copy.traditionBody}</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Image
              src="/images/muhurtham.jpg"
              alt={copy.muhurthamAlt}
              width={1200}
              height={896}
              className="aspect-[1.25] w-full rounded-xl border border-input object-cover"
              sizes="(max-width: 767px) 46vw, 28vw"
            />
            <Image
              src="/images/sangeet.jpg"
              alt={copy.sangeetAlt}
              width={1200}
              height={896}
              className="aspect-[1.25] w-full rounded-xl border border-input object-cover"
              sizes="(max-width: 767px) 46vw, 28vw"
            />
          </div>
        </div>
      </section>

      <section className={section}>
        <div className={wrap}>
          <p className={`${label} text-secondary`}>{copy.previewLabel}</p>
          <h2 className={`${heading} max-w-2xl`}>{copy.previewTitle}</h2>
          <p className={`${body} max-w-2xl`}>{copy.previewBody}</p>
          <div className="mt-8 grid gap-6 md:grid-cols-[2fr_1fr]">
            <article className="min-w-0 rounded-2xl border border-input bg-home-panel p-4 sm:p-6">
              <h3 className="border-b border-input pb-3 text-sm font-semibold">
                {copy.managerPreview}
              </h3>
              <table className="mt-4 w-full table-fixed border-collapse overflow-hidden rounded-lg bg-background text-left text-xs sm:text-sm">
                <thead className="bg-input/25 text-home-muted">
                  <tr>
                    <th scope="col" className="w-2/5 p-2 font-medium">
                      {copy.ceremony}
                    </th>
                    <th scope="col" className="p-2 font-medium">
                      {copy.schedule}
                    </th>
                    <th scope="col" className="p-2 font-medium">
                      {copy.status}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {copy.sampleCeremonies.map(([name, date]) => (
                    <tr key={name} className="border-t border-input">
                      <th scope="row" className="p-2 font-medium">
                        {name}
                      </th>
                      <td className="p-2 text-home-muted">{date}</td>
                      <td className="p-2 font-medium text-secondary">
                        {copy.published}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </article>
            <article className="rounded-2xl border border-input bg-home-panel p-4 sm:p-6">
              <h3 className="border-b border-input pb-3 text-sm font-semibold">
                {copy.guestPreview}
              </h3>
              <div className="mt-4 rounded-xl border border-input bg-background p-4">
                <p className="font-serif text-xl font-semibold">
                  {copy.sampleCouple}
                </p>
                <p className={`${body} text-sm`}>{copy.guestPreviewBody}</p>
                <button
                  disabled
                  type="button"
                  className="mt-4 w-full cursor-not-allowed rounded-lg bg-primary/85 px-3 py-2.5 text-sm font-semibold text-home-on-primary"
                >
                  {copy.confirmPresence}
                </button>
              </div>
            </article>
          </div>
          <details className="mt-6 rounded-xl border border-input bg-home-panel px-4 sm:px-6">
            <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 py-3 font-semibold text-primary [&::-webkit-details-marker]:hidden">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="size-5 shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
              >
                <path d="M3 3h6v6H3zm12 0h6v6h-6zM3 15h6v6H3zm12-3h3v3m-6 0v6m3-3h3v3h3m0-9v5" />
              </svg>
              {copy.qrTitle}
              <span className="ml-auto text-xs text-home-muted">
                {copy.previewLabel}
              </span>
            </summary>
            <p className="max-w-3xl pb-4 text-sm leading-relaxed text-home-muted">
              {copy.qrBody}
            </p>
          </details>
        </div>
      </section>

      <section id="how-it-works" className={`${section} bg-home-panel`}>
        <div className={wrap}>
          <p className={label}>{copy.stepsEyebrow}</p>
          <h2 className={`${heading} max-w-2xl`}>{copy.stepsHeading}</h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-3">
            {[
              [copy.stepOneTitle, copy.stepOneBody],
              [copy.stepTwoTitle, copy.stepTwoBody],
              [copy.stepThreeTitle, copy.stepThreeBody],
            ].map(([title, description], index) => (
              <li
                key={title}
                className="rounded-xl border border-input bg-background p-6"
              >
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-primary">
                  {copy.stepLabels[index]}
                </p>
                <h3 className="text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-home-muted">
                  {description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="bg-[#701c3b] px-5 py-14 text-center text-white lg:py-16">
        <div className="mx-auto max-w-xl">
          <h2 className={heading}>{copy.closing}</h2>
          <p className="mt-4 leading-relaxed text-white/90">
            {copy.closingBody}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <a
              href="#features"
              className="inline-flex min-h-12 items-center rounded-lg bg-white px-6 text-sm font-semibold text-[#701c3b]"
            >
              {copy.explore}
            </a>
            <Link
              href={loginHref}
              className="inline-flex min-h-12 items-center rounded-lg border border-white/50 px-5 text-sm"
            >
              {copy.login}
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
