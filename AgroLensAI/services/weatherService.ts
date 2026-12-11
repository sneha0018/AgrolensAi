import { fetchLiveWeather } from './locationService';

export type WeatherRisk = {
  level: 'high' | 'moderate' | 'ok';
  message: string;
  type: 'heat' | 'rain' | 'storm' | 'ok';
} | null;

/** Live Open-Meteo alerts for a GPS point — never random. */
export const getWeatherData = async (lat: number, lon: number): Promise<{ risk: WeatherRisk; rainTodayMm: number; rainNext48Mm: number }> => {
  const live = await fetchLiveWeather(lat, lon);
  const heat = live.current.temp >= 40 || live.forecast.some((d) => d.temp >= 40);
  const storm = live.current.condition === 'Stormy';
  const heavyRain = live.rainNext48Mm >= 40;
  let risk: WeatherRisk = null;
  if (storm || heavyRain) {
    risk = {
      level: 'high',
      type: storm ? 'storm' : 'rain',
      message: storm
        ? `Storm conditions at this GPS point. Shelter equipment and delay spray.`
        : `${live.rainNext48Mm.toFixed(0)} mm rain expected in 48 hours. Clear field drains.`,
    };
  } else if (heat) {
    risk = {
      level: 'high',
      type: 'heat',
      message: `Heat stress: ${Math.max(live.current.temp, ...live.forecast.map((d) => d.temp))}°C peak. Irrigate at dawn/dusk.`,
    };
  } else if (live.rainTodayMm >= 5 || live.rainNext48Mm >= 10) {
    risk = {
      level: 'moderate',
      type: 'rain',
      message: `Rain today ${live.rainTodayMm.toFixed(1)} mm, next 48h ${live.rainNext48Mm.toFixed(1)} mm. Pause spraying.`,
    };
  } else {
    risk = {
      level: 'ok',
      type: 'ok',
      message: `${live.current.condition}, ${live.current.temp}°C at this coordinate.`,
    };
  }
  return { risk, rainTodayMm: live.rainTodayMm, rainNext48Mm: live.rainNext48Mm };
};
