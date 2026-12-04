import { NextResponse } from 'next/server'

const recommendations: Record<string, {n:number;p:number;k:number;baseline:number}> = {
  Rice:{n:60,p:30,k:30,baseline:20}, Corn:{n:80,p:40,k:40,baseline:25}, Tomato:{n:80,p:40,k:40,baseline:200},
  Wheat:{n:48,p:24,k:16,baseline:15}, Chilli:{n:40,p:20,k:20,baseline:80}, Groundnut:{n:8,p:16,k:16,baseline:8},
  Cotton:{n:40,p:20,k:20,baseline:10}, Soybean:{n:16,p:32,k:16,baseline:8},
}
const prices = { urea: 6.5, dap: 27, mop: 18 }
const round = (n:number) => Math.max(0, Math.round(n * 10) / 10)
export async function POST(request:Request) {
  try {
    const {crop,targetYield,area,soil} = await request.json()
    const base = recommendations[crop]
    if (!base || !Number.isFinite(targetYield) || !Number.isFinite(area) || targetYield <= 0 || targetYield > 200 || area <= 0 || area > 10000) return NextResponse.json({error:'Enter a supported crop, positive yield, and valid field area.'},{status:400})
    const soilValues = ['n','p','k'].map(key => soil?.[key])
    if (soilValues.some(v => !Number.isFinite(v) || v < 0 || v > 1000)) return NextResponse.json({error:'Soil nutrient values must be between 0 and 1,000 kg/acre.'},{status:400})
    const scale = Math.min(targetYield / base.baseline, 2)
    const n = round(Math.max(0,base.n * scale - soil.n) * area)
    const p = round(Math.max(0,base.p * scale - soil.p) * area)
    const k = round(Math.max(0,base.k * scale - soil.k) * area)
    const dap = round((p / .46))
    const urea = round(Math.max(0,n - dap * .18) / .46)
    const mop = round(k / .60)
    return NextResponse.json({required:{n,p,k},fertilizers:{urea,dap,mop},cost:Math.round(urea*prices.urea+dap*prices.dap+mop*prices.mop),chart:[{name:'N',kg:n},{name:'P₂O₅',kg:p},{name:'K₂O',kg:k}],note:'Indicative planning estimate using simplified crop nutrient rates; these are not an official ICAR/Karnataka prescription. Confirm crop variety, soil test, yield goal, and split timing with a local agriculture extension officer.'})
  } catch { return NextResponse.json({error:'Please submit valid calculator values.'},{status:400}) }
}
