'use client'

import { useEffect, useRef, useState } from 'react'
import { AlertCircle, Camera, Check, ChevronDown, CircleCheck, Clock3, Leaf, LoaderCircle, ShieldAlert, Sprout, Upload, X } from 'lucide-react'
import { PageHeading } from '@/components/app-shell'

type Diagnosis = { diseaseName: string; confidence: number; severity: string; explanation: string; cause: string; treatment: { product: string; dosage: string; timing: string }[]; prevention: string[]; sprayTiming: string; fertilizerAdvice: string }
const crops = ['Corn','Tomato','Rice','Wheat','Chilli','Groundnut','Cotton','Soybean']

export function AdvisoryPage() {
  const inputRef = useRef<HTMLInputElement>(null)
  const [crop, setCrop] = useState('Rice')
  const [symptoms, setSymptoms] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<Diagnosis | null>(null)
  const [history, setHistory] = useState<{crop:string; diseaseName:string; date:string}[]>([])
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('gh-advisories') || '[]')
      if (Array.isArray(saved)) setHistory(saved.filter((item) => item && typeof item.crop === 'string' && typeof item.diseaseName === 'string' && typeof item.date === 'string').slice(0, 10))
    } catch {
      localStorage.removeItem('gh-advisories')
    }
  }, [])
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])
  function selectFile(next: File | undefined) { if (!next) return; if (!['image/jpeg', 'image/png', 'image/webp'].includes(next.type)) { setError('Choose a JPG, PNG, or WebP image.'); return } if (next.size > 5 * 1024 * 1024) { setError('Please choose an image smaller than 5 MB.'); return } setFile(next); setPreview(URL.createObjectURL(next)); setError('') }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(''); setResult(null)
    if (!file && !symptoms.trim()) { setError('Add a clear leaf photo or describe the symptoms to continue.'); return }
    setLoading(true)
    try {
      let imageBase64: string | undefined
      if (file) imageBase64 = await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result).split(',')[1]); reader.onerror = reject; reader.readAsDataURL(file) })
      const response = await fetch('/api/diagnose', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({crop, imageBase64, mimeType:file?.type, symptoms}) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Unable to generate advice right now.')
      setResult(data as Diagnosis)
      const item = {crop, diseaseName:data.diseaseName, date:new Date().toLocaleDateString()}
      const updated = [item, ...JSON.parse(localStorage.getItem('gh-advisories') || '[]')].slice(0,10)
      localStorage.setItem('gh-advisories', JSON.stringify(updated)); setHistory(updated)
    } catch (e) { setError(e instanceof Error ? e.message : 'Something went wrong. Please try again.') } finally { setLoading(false) }
  }
  return <main className="mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-14">
    <PageHeading eyebrow="Crop clinic" title="Let’s understand your crop." description="Share a photo or describe what you’re noticing. You’ll get a crop-aware assessment and practical next steps." />
    <div className="grid items-start gap-6 lg:grid-cols-[.9fr_1.1fr]">
      <form onSubmit={submit} className="rounded-2xl border border-border bg-card p-5 sm:p-7"><label className="grid gap-2 text-sm font-semibold">Which crop are you growing?<span className="relative"><select value={crop} onChange={e=>setCrop(e.target.value)} className="w-full appearance-none rounded-xl border border-border bg-background px-4 py-3 font-normal"><option value="">Choose a crop</option>{crops.map(c=><option key={c}>{c}</option>)}</select><ChevronDown size={16} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground" /></span></label>
        <div className="mt-5 grid gap-2"><span className="text-sm font-semibold">A photo of the affected leaf <span className="font-normal text-muted-foreground">(optional)</span></span><input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={e=>selectFile(e.target.files?.[0])} /><button type="button" onClick={()=>inputRef.current?.click()} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();selectFile(e.dataTransfer.files[0])}} className="relative flex min-h-44 flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed border-border bg-secondary/40 text-center transition hover:bg-secondary">{preview ? <><img src={preview} alt="Preview of selected crop leaf" className="absolute inset-0 size-full object-cover" /><span className="absolute bottom-3 right-3 rounded-lg bg-background/90 px-3 py-2 text-xs font-medium">Change photo</span></> : <><span className="mb-3 flex size-11 items-center justify-center rounded-xl bg-card text-primary"><Camera size={21} /></span><span className="text-sm font-medium">Drop a leaf photo here</span><span className="mt-1 text-xs text-muted-foreground">or click to browse · JPG, PNG, WebP up to 5 MB</span></>}</button></div>
        <label className="mt-5 grid gap-2 text-sm font-semibold">What symptoms have you noticed?<span className="text-xs font-normal text-muted-foreground">When did they start? Which leaves or parts are affected?</span><textarea value={symptoms} onChange={e=>setSymptoms(e.target.value)} rows={4} placeholder="Describe spots, discoloration, wilting, or changes in growth…" className="resize-y rounded-xl border border-border bg-background px-4 py-3 font-normal leading-relaxed outline-none focus:ring-2 focus:ring-primary" /></label>
        {error && <div role="alert" className="mt-4 flex gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-foreground"><AlertCircle size={17} className="mt-0.5 shrink-0 text-destructive" /><span>{error}</span></div>}
        <button type="submit" disabled={loading} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-70">{loading ? <><LoaderCircle size={17} className="animate-spin" /> AI is analyzing your leaf…</> : <><Leaf size={17} /> Generate agronomic advisory</>}</button>
        <p className="mt-3 text-center text-xs leading-relaxed text-muted-foreground">AI guidance can be uncertain. Confirm diagnosis and product instructions with a local agronomist.</p>
      </form>
      <section aria-live="polite" className="min-h-[380px] rounded-2xl border border-border bg-card p-5 sm:p-7">{loading ? <div className="flex min-h-[340px] flex-col items-center justify-center text-center"><LoaderCircle size={30} className="animate-spin text-primary" /><h2 className="mt-4 font-semibold">AI is analyzing your leaf…</h2><p className="mt-2 text-sm text-muted-foreground">Comparing visible signs with crop health information.</p></div> : result ? <div><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-widest text-primary">Assessment</p><h2 className="mt-2 text-2xl font-semibold">{result.diseaseName}</h2></div><span className="rounded-full bg-secondary px-3 py-1.5 text-xs font-medium">{result.confidence}% confidence</span></div><div className="mt-4 flex items-center gap-2 text-sm"><span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium">{result.severity} severity</span><span className="text-muted-foreground">AI-generated · verify locally</span></div><div className="mt-6 grid gap-4"><article className="rounded-xl bg-secondary/60 p-4"><h3 className="flex items-center gap-2 text-sm font-semibold"><AlertCircle size={16} className="text-primary" /> What may be happening</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{result.explanation}</p>{result.cause&&<p className="mt-2 text-sm leading-relaxed"><strong>Possible cause:</strong> {result.cause}</p>}</article><article className="rounded-xl border border-border p-4"><h3 className="flex items-center gap-2 text-sm font-semibold"><Sprout size={16} className="text-primary" /> Treatment plan</h3><div className="mt-3 grid gap-3">{result.treatment?.map((t,i)=><div key={i} className="border-t border-border pt-3 first:border-0 first:pt-0"><p className="text-sm font-medium">{t.product}</p><p className="mt-1 text-sm text-muted-foreground">Dosage: {t.dosage}</p><p className="mt-1 text-sm text-muted-foreground">Timing: {t.timing}</p></div>)}</div><p className="mt-3 text-xs leading-relaxed text-muted-foreground">Always follow the registered product label and local regulations. Do not mix products unless the label permits it.</p></article><article className="rounded-xl bg-secondary/60 p-4"><h3 className="flex items-center gap-2 text-sm font-semibold"><CircleCheck size={16} className="text-primary" /> Prevention & next steps</h3><ul className="mt-2 grid gap-2 text-sm leading-relaxed text-muted-foreground">{result.prevention?.map((tip,i)=><li key={i} className="flex gap-2"><Check size={15} className="mt-0.5 shrink-0 text-primary" />{tip}</li>)}</ul>{result.sprayTiming&&<p className="mt-3 text-sm"><strong>Spray timing:</strong> {result.sprayTiming}</p>}{result.fertilizerAdvice&&<p className="mt-2 text-sm"><strong>Fertilizer note:</strong> {result.fertilizerAdvice}</p>}</article></div></div> : <div className="flex min-h-[340px] flex-col items-center justify-center text-center"><span className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary"><Upload size={24} /></span><h2 className="mt-4 text-lg font-semibold">Your advisory will appear here</h2><p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">Start with a clear leaf photo or a description of what you’re seeing. More context can help the assessment.</p><div className="mt-7 flex items-center gap-2 rounded-lg bg-secondary/60 px-3 py-2 text-xs text-muted-foreground"><ShieldAlert size={14} /> Verify treatments with a local expert</div></div>}</section>
    </div>
    {history.length>0&&<section className="mt-8 rounded-2xl border border-border bg-card p-5"><div className="flex items-center gap-2"><Clock3 size={17} className="text-primary" /><h2 className="font-semibold">Recent advisories on this device</h2></div><div className="mt-4 flex flex-wrap gap-2">{history.map((h,i)=><span key={`${h.date}-${i}`} className="rounded-full bg-secondary px-3 py-1.5 text-xs">{h.crop} · {h.diseaseName} · {h.date}</span>)}</div></section>}
  </main>
}
