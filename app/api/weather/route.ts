import { NextResponse } from 'next/server'
import { getWeather } from '@/lib/weather'

export async function GET() {
  return NextResponse.json(await getWeather(), { headers: { 'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=3600' } })
}
