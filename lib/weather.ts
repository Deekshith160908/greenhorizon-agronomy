export type WeatherDay = { date:string; max:number; min:number; rain:number; code:number }
export type WeatherData = { current:{temperature:number;humidity:number;rain:number;wind:number}; forecast:WeatherDay[]; source:'live'|'demo' }
const demo:WeatherData={current:{temperature:29,humidity:78,rain:20,wind:12},forecast:[{date:'Today',max:29,min:24,rain:20,code:2},{date:'Tomorrow',max:30,min:24,rain:15,code:1},{date:'Wednesday',max:28,min:23,rain:45,code:61},{date:'Thursday',max:29,min:23,rain:35,code:3},{date:'Friday',max:30,min:24,rain:10,code:0}],source:'demo'}
export async function getWeather():Promise<WeatherData>{
  try {
    const url='https://api.open-meteo.com/v1/forecast?latitude=14.42&longitude=74.4&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FKolkata&forecast_days=5'
    const response=await fetch(url,{next:{revalidate:1800},signal:AbortSignal.timeout(6000)})
    if(!response.ok) return demo
    const data=await response.json()
    const forecast:WeatherDay[]=data.daily.time.map((date:string,i:number)=>({date,max:Math.round(data.daily.temperature_2m_max[i]),min:Math.round(data.daily.temperature_2m_min[i]),rain:data.daily.precipitation_probability_max?.[i]??0,code:data.daily.weather_code[i]}))
    return {current:{temperature:Math.round(data.current.temperature_2m),humidity:data.current.relative_humidity_2m,rain:forecast[0]?.rain??0,wind:Math.round(data.current.wind_speed_10m)},forecast,source:'live'}
  } catch { return demo }
}
