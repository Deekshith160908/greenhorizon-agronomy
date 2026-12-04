import { NextResponse } from 'next/server'

export const runtime = 'nodejs'
const fallbackAdvice = {
  diseaseName: 'Assessment unavailable', confidence: 0, severity: 'Unknown',
  explanation: 'The image and symptoms could not be assessed. Please try again with a well-lit, close-up photo and more details.',
  cause: '', treatment: [{ product: 'Consult your local agriculture extension office', dosage: 'As advised by a qualified local agronomist', timing: 'After confirming the diagnosis' }],
  prevention: ['Avoid applying crop protection products until the cause is confirmed.', 'Take clear photos of both affected and healthy leaves for comparison.'],
  sprayTiming: '', fertilizerAdvice: '',
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const crop = typeof body.crop === 'string' ? body.crop.slice(0, 50) : ''
    const symptoms = typeof body.symptoms === 'string' ? body.symptoms.slice(0, 2000) : ''
    const imageBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64 : ''
    const allowedCrops = ['Corn', 'Tomato', 'Rice', 'Wheat', 'Chilli', 'Groundnut', 'Cotton', 'Soybean']
    const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp']
    const mimeType = allowedMimeTypes.includes(body.mimeType) ? body.mimeType : 'image/jpeg'
    if (!allowedCrops.includes(crop)) return NextResponse.json({ error: 'Choose one of the supported crops.' }, { status: 400 })
    if (imageBase64 && !allowedMimeTypes.includes(body.mimeType)) return NextResponse.json({ error: 'Choose a JPG, PNG, or WebP image.' }, { status: 400 })
    if (!symptoms.trim() && !imageBase64) return NextResponse.json({ error: 'Select a crop and add a photo or describe its symptoms.' }, { status: 400 })
    if (imageBase64.length > 7_000_000) return NextResponse.json({ error: 'Image is too large. Choose an image under 5 MB.' }, { status: 413 })
    const apiKeys = [process.env.GEMINI_API_KEY_1, process.env.GEMINI_API_KEY_2, process.env.GEMINI_API_KEY_3]
      .filter((key): key is string => typeof key === 'string' && key.trim().length > 0)
      .map((key) => key.trim())
    if (apiKeys.length === 0) return NextResponse.json({ error: 'Gemini API keys are not configured. Check Vercel Environment Variables.' }, { status: 503 })
    const prompt = `You are an expert agronomist advising a farmer in Karnataka, India. Give a careful, evidence-aware crop health assessment for ${crop}. User-observed symptoms: ${symptoms || 'None provided; assess only visible signs.'}. Return only valid JSON matching this schema: {"diseaseName": string, "confidence": number (0-100; express uncertainty), "severity": "Low"|"Medium"|"High"|"Unknown", "explanation": string, "cause": string, "treatment": [{"product": string, "dosage": string, "timing": string}], "prevention": string[], "sprayTiming": string, "fertilizerAdvice": string}. Do not diagnose beyond what the evidence supports. If uncertain, say so and recommend local confirmation. Prefer integrated pest management and non-chemical measures. Only name registered products when confident; never invent a product or dosage. If a specific label dosage cannot be verified, say "follow the registered product label; confirm locally" rather than guessing. Include PPE, pollinator and pre-harvest safety where relevant. Never recommend unsafe mixing or off-label use.`
    const parts: Record<string, unknown>[] = [{ text: prompt }]
    if (imageBase64) parts.push({ inline_data: { mime_type: mimeType, data: imageBase64 } })
    let response: Response | null = null
    for (const apiKey of apiKeys) {
      response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig: { responseMimeType: 'application/json', temperature: 0.2 } }),
        signal: AbortSignal.timeout(30_000),
      })
      if (response.status !== 429) break
    }
    if (!response) return NextResponse.json({ error: 'The diagnosis service is temporarily unavailable. Please try again shortly.' }, { status: 502 })
    if (!response.ok) {
      if (response.status === 401 || response.status === 403) return NextResponse.json({ error: 'Gemini API Key missing or invalid. Check Vercel Environment Variables.' }, { status: 503 })
      if (response.status === 429) return NextResponse.json({ error: 'All configured Gemini API keys have reached their current quota. Please try again later.' }, { status: 503 })
      return NextResponse.json({ error: 'The diagnosis service is temporarily unavailable. Please try again shortly.' }, { status: 502 })
    }
    const payload = await response.json()
    const text = payload.candidates?.[0]?.content?.parts?.[0]?.text
    if (typeof text !== 'string') return NextResponse.json(fallbackAdvice)
    try {
      const result = JSON.parse(text)
      return NextResponse.json({ ...fallbackAdvice, ...result, treatment: Array.isArray(result.treatment) ? result.treatment : fallbackAdvice.treatment, prevention: Array.isArray(result.prevention) ? result.prevention : fallbackAdvice.prevention })
    } catch { return NextResponse.json(fallbackAdvice) }
  } catch (error) {
    if (error instanceof SyntaxError) return NextResponse.json({ error: 'Please submit valid advisory details.' }, { status: 400 })
    return NextResponse.json({ error: 'Could not reach the diagnosis service. Please try again.' }, { status: 502 })
  }
}
