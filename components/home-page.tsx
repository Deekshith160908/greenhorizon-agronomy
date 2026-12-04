import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ScanEye, Sprout, FlaskConical, Check, MoveUpRight } from 'lucide-react'

const features = [
  { icon: ScanEye, title: 'Crop disease diagnosis', text: 'Understand what your crop is telling you. Share a leaf photo and get practical next steps.' },
  { icon: Sprout, title: 'Soil health, made clear', text: 'Turn pH and nutrient readings into a simple picture of your field’s growing conditions.' },
  { icon: FlaskConical, title: 'NPK, without guesswork', text: 'Estimate nutrient needs for your crop and acreage with a clear, editable calculation.' },
]

export function HomePage() {
  return <main>
    <section className="mx-auto grid max-w-7xl gap-10 px-4 pb-16 pt-12 md:grid-cols-[1.02fr_.98fr] md:items-center md:px-8 md:pb-24 md:pt-20">
      <div className="max-w-2xl">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground"><span className="size-2 rounded-full bg-primary" /> Practical guidance for Karnataka’s growers</div>
        <h1 className="text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.04em] sm:text-6xl">AI-powered agronomy <span className="text-primary">for every farmer.</span></h1>
        <p className="mt-6 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">A clearer view of crop health, soil nutrients, and what to do next—built for the realities of your field.</p>
        <div className="mt-8 flex flex-wrap gap-3"><Link href="/advisory" className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-90">Start new advisory <ArrowRight size={16} /></Link><Link href="/dashboard" className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-3 text-sm font-semibold transition hover:bg-secondary">Explore dashboard <MoveUpRight size={16} /></Link></div>
        <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground"><span className="flex items-center gap-1.5"><Check size={14} className="text-primary" /> Crop-aware insights</span><span className="flex items-center gap-1.5"><Check size={14} className="text-primary" /> Built for local conditions</span></div>
      </div>
      <div className="relative min-h-[320px] overflow-hidden rounded-3xl border border-border bg-secondary sm:min-h-[430px]">
        <Image src="/fields-at-dawn.png" alt="Healthy green crop field at sunrise in coastal Karnataka" fill priority sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/45 via-transparent to-transparent" />
        <div className="absolute bottom-5 left-5 rounded-2xl border border-white/30 bg-background/90 p-4 shadow-lg backdrop-blur-sm sm:bottom-7 sm:left-7"><p className="text-xs text-muted-foreground">Your field, in focus</p><p className="mt-1 text-sm font-semibold">Healthier decisions start here.</p></div>
      </div>
    </section>
    <section className="border-y border-border bg-secondary/60"><div className="mx-auto max-w-7xl px-4 pt-4 text-xs text-muted-foreground md:px-8">Prototype sample metrics</div><div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-border px-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0 md:px-8">
      {[['12,000+', 'Farmers supported'], ['98%', 'Diagnostic confidence'], ['24/7', 'Guidance when you need it']].map(([value, label]) => <div key={value} className="flex items-baseline gap-3 py-5 sm:justify-center sm:py-7"><span className="text-2xl font-semibold tracking-tight">{value}</span><span className="text-sm text-muted-foreground">{label}</span></div>)}
    </div></section>
    <section className="mx-auto max-w-7xl px-4 py-16 md:px-8 md:py-20"><div className="mb-8 max-w-xl"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">A better season starts with a signal</p><h2 className="mt-3 text-3xl font-semibold tracking-tight">The right insight, right when it matters.</h2></div><div className="grid gap-4 md:grid-cols-3">{features.map(({ icon: Icon, title, text }, i) => <article key={title} className="rounded-2xl border border-border bg-card p-6 transition hover:-translate-y-0.5 hover:shadow-md"><div className={`mb-8 flex size-11 items-center justify-center rounded-xl ${i === 1 ? 'bg-primary text-primary-foreground' : 'bg-secondary text-primary'}`}><Icon size={21} /></div><h3 className="text-lg font-semibold">{title}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p><Link href={i === 0 ? '/advisory' : i === 1 ? '/dashboard' : '/npk'} className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-primary">Explore <ArrowRight size={14} /></Link></article>)}</div></section>
    <section className="mx-auto max-w-7xl px-4 pb-16 md:px-8 md:pb-20"><div className="flex flex-col gap-5 rounded-3xl bg-primary px-6 py-9 text-primary-foreground sm:flex-row sm:items-center sm:justify-between sm:px-10"><div><p className="text-sm text-primary-foreground/75">Start with one question about your crop</p><h2 className="mt-1 text-2xl font-semibold">Let’s look closer at your field.</h2></div><Link href="/advisory" className="inline-flex w-fit items-center gap-2 rounded-xl bg-background px-5 py-3 text-sm font-semibold text-foreground">Start an advisory <ArrowRight size={16} /></Link></div></section>
  </main>
}
