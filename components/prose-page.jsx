import { PageTitle } from '@/components/shared'

export function PageHero({ title, children }) {
  return (
    <section className="bg-ink text-white">
      <PageTitle>{title}</PageTitle>
      <div className="container-page py-16 sm:py-20">
        <h1 className="text-3xl font-extrabold sm:text-5xl">{title}</h1>
        <p className="mt-4 max-w-2xl text-lg text-white/75">{children}</p>
      </div>
    </section>
  )
}

export function ProsePage({ title, intro, sections }) {
  return (
    <>
      <PageHero title={title}>{intro}</PageHero>
      <div className="container-page max-w-3xl! space-y-10 py-14">
        {sections.map(([heading, text], i) => (
          <section key={heading}>
            <h2 className="text-xl font-bold">{i + 1}. {heading}</h2>
            <p className="mt-2 leading-relaxed text-muted-foreground">{text}</p>
          </section>
        ))}
      </div>
    </>
  )
}
