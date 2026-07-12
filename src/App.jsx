import { useEffect, useMemo, useState } from 'react';
import {
  CloudSun, Search, MapPin, Navigation, Droplets, Wind, Eye,
  Gauge, Sunrise, Sunset, Moon, Sun, Languages, Thermometer,
  Cloud, CloudRain, CloudLightning, Snowflake, CloudFog, X, LoaderCircle,
  Star, Clock3, Sparkles, Umbrella, Shirt, Footprints, Car
} from 'lucide-react';

const copy = {
  ar: {
    app: 'نيمبوس', subtitle: 'الطقس حول العالم', search: 'ابحث عن مدينة…',
    locate: 'موقعي الحالي', feels: 'المحسوسة', humidity: 'الرطوبة', wind: 'الرياح',
    visibility: 'مدى الرؤية', pressure: 'الضغط', sunrise: 'الشروق', sunset: 'الغروب',
    forecast: 'توقعات 7 أيام', today: 'اليوم', high: 'العظمى', low: 'الصغرى',
    loading: 'نبحث في السماء…', notFound: 'لم نجد هذه المدينة', retry: 'تحقق من الاسم وحاول مرة أخرى.',
    locationError: 'تعذّر الوصول إلى موقعك. اسمح بالوصول للموقع ثم حاول مجددًا.',
    searchHint: 'اكتب اسم مدينة بالعربية أو الإنجليزية', updated: 'آخر تحديث',
    kmh: 'كم/س', km: 'كم', hpa: 'هكتوباسكال', celsius: 'مئوية', fahrenheit: 'فهرنهايت',
    hourly: 'الساعات القادمة', insight: 'نصيحة نيمبوس', favorites: 'مدني', addFavorite: 'إضافة للمفضلة', removeFavorite: 'إزالة من المفضلة'
  },
  en: {
    app: 'Nimbus', subtitle: 'Weather around the world', search: 'Search for a city…',
    locate: 'Use my location', feels: 'Feels like', humidity: 'Humidity', wind: 'Wind',
    visibility: 'Visibility', pressure: 'Pressure', sunrise: 'Sunrise', sunset: 'Sunset',
    forecast: '7-day forecast', today: 'Today', high: 'High', low: 'Low',
    loading: 'Reading the skies…', notFound: 'We couldn’t find that city', retry: 'Check the spelling and try again.',
    locationError: 'We could not access your location. Allow location access and try again.',
    searchHint: 'Enter a city name in Arabic or English', updated: 'Last updated',
    kmh: 'km/h', km: 'km', hpa: 'hPa', celsius: 'Celsius', fahrenheit: 'Fahrenheit',
    hourly: 'Next hours', insight: 'Nimbus insight', favorites: 'My cities', addFavorite: 'Add to favorites', removeFavorite: 'Remove from favorites'
  }
};

const weatherText = {
  ar: { 0:'سماء صافية',1:'صحو غالبًا',2:'غائم جزئيًا',3:'غائم',45:'ضباب',48:'ضباب متجمد',51:'رذاذ خفيف',53:'رذاذ',55:'رذاذ كثيف',61:'أمطار خفيفة',63:'أمطار',65:'أمطار غزيرة',71:'ثلوج خفيفة',73:'ثلوج',75:'ثلوج كثيفة',80:'زخات خفيفة',81:'زخات مطر',82:'زخات غزيرة',95:'عاصفة رعدية',96:'عاصفة مع بَرَد',99:'عاصفة قوية' },
  en: { 0:'Clear sky',1:'Mostly clear',2:'Partly cloudy',3:'Overcast',45:'Foggy',48:'Rime fog',51:'Light drizzle',53:'Drizzle',55:'Heavy drizzle',61:'Light rain',63:'Rain',65:'Heavy rain',71:'Light snow',73:'Snow',75:'Heavy snow',80:'Light showers',81:'Rain showers',82:'Heavy showers',95:'Thunderstorm',96:'Storm with hail',99:'Severe storm' }
};

function WeatherIcon({ code, size = 36 }) {
  const props = { size, strokeWidth: 1.65 };
  if ([0,1].includes(code)) return <Sun {...props} />;
  if ([2,3].includes(code)) return code === 2 ? <CloudSun {...props} /> : <Cloud {...props} />;
  if ([45,48].includes(code)) return <CloudFog {...props} />;
  if ([71,73,75].includes(code)) return <Snowflake {...props} />;
  if ([95,96,99].includes(code)) return <CloudLightning {...props} />;
  return <CloudRain {...props} />;
}

const fmtTime = (iso, locale) => new Intl.DateTimeFormat(locale, { hour:'numeric', minute:'2-digit' }).format(new Date(iso));

export default function App() {
  const [lang, setLang] = useState(() => localStorage.getItem('weather-lang') || 'ar');
  const [dark, setDark] = useState(() => localStorage.getItem('weather-theme') !== 'light');
  const [unit, setUnit] = useState(() => localStorage.getItem('weather-unit') || 'c');
  const [query, setQuery] = useState('');
  const [weather, setWeather] = useState(null);
  const [place, setPlace] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [favorites, setFavorites] = useState(() => JSON.parse(localStorage.getItem('weather-favorites') || '[]'));
  const t = copy[lang];
  const locale = lang === 'ar' ? 'ar-SA' : 'en-US';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('weather-lang', lang);
  }, [lang]);
  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light'; localStorage.setItem('weather-theme', dark ? 'dark' : 'light'); }, [dark]);
  useEffect(() => { localStorage.setItem('weather-unit', unit); }, [unit]);
  useEffect(() => { localStorage.setItem('weather-favorites', JSON.stringify(favorites)); }, [favorites]);

  async function fetchWeather(latitude, longitude, location) {
    setStatus('loading'); setError('');
    try {
      const tempUnit = unit === 'f' ? '&temperature_unit=fahrenheit&wind_speed_unit=mph' : '';
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,surface_pressure,wind_speed_10m,visibility&hourly=temperature_2m,precipitation_probability,weather_code&forecast_hours=24&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max&timezone=auto${tempUnit}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setWeather(data); setPlace(location); setStatus('ready');
    } catch { setStatus('error'); setError('network'); }
  }

  async function searchCity(e) {
    e?.preventDefault();
    if (!query.trim()) return;
    setStatus('loading'); setError('');
    try {
      const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query.trim())}&count=1&language=${lang}&format=json`;
      const res = await fetch(url); const data = await res.json();
      if (!data.results?.length) { setStatus('error'); setError('notFound'); return; }
      const p = data.results[0];
      await fetchWeather(p.latitude, p.longitude, { name:p.name, country:p.country, admin:p.admin1 });
      setQuery('');
    } catch { setStatus('error'); setError('network'); }
  }

  function useLocation() {
    if (!navigator.geolocation) { setStatus('error'); setError('location'); return; }
    setStatus('loading');
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      let location = { name: lang === 'ar' ? 'موقعك' : 'Your location', country:'' };
      try {
        const r = await fetch(`https://geocoding-api.open-meteo.com/v1/reverse?latitude=${coords.latitude}&longitude=${coords.longitude}&language=${lang}&format=json`);
        const d = await r.json(); const p = d.results?.[0];
        if (p) location = { name:p.name, country:p.country, admin:p.admin1 };
      } catch {}
      fetchWeather(coords.latitude, coords.longitude, location);
    }, () => { setStatus('error'); setError('location'); });
  }

  useEffect(() => { fetchWeather(24.7136, 46.6753, { name: lang === 'ar' ? 'الرياض' : 'Riyadh', country: lang === 'ar' ? 'السعودية' : 'Saudi Arabia' }); }, [unit]);

  const days = useMemo(() => weather?.daily?.time?.map((date, i) => ({
    date, code: weather.daily.weather_code[i], max: weather.daily.temperature_2m_max[i],
    min: weather.daily.temperature_2m_min[i], sunrise: weather.daily.sunrise[i], sunset: weather.daily.sunset[i]
  })) || [], [weather]);

  const tempSymbol = unit === 'f' ? '°F' : '°';
  const favoriteKey = place ? `${place.name}|${place.country}` : '';
  const isFavorite = favorites.some(f => f.key === favoriteKey);
  const toggleFavorite = () => {
    if (!place || !weather) return;
    if (isFavorite) setFavorites(favorites.filter(f => f.key !== favoriteKey));
    else setFavorites([...favorites, { key:favoriteKey, name:place.name, country:place.country, latitude:weather.latitude, longitude:weather.longitude }]);
  };
  const insight = getInsight(weather, lang, unit);
  return (
    <div className="app-shell">
      <div className="orb orb-one"/><div className="orb orb-two"/>
      <header className="topbar wrap">
        <div className="brand"><span className="brand-icon"><CloudSun /></span><div><strong>{t.app}</strong><small>{t.subtitle}</small></div></div>
        <div className="controls">
          <button className="icon-btn unit" onClick={() => setUnit(unit === 'c' ? 'f' : 'c')} title={unit === 'c' ? t.fahrenheit : t.celsius}>{unit === 'c' ? '°C' : '°F'}</button>
          <button className="icon-btn" onClick={() => setDark(!dark)} aria-label="theme">{dark ? <Sun/> : <Moon/>}</button>
          <button className="lang-btn" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}><Languages/> {lang === 'ar' ? 'English' : 'العربية'}</button>
        </div>
      </header>

      <main className="wrap">
        <section className="search-section">
          <form className="search-box" onSubmit={searchCity}>
            <Search/><input value={query} onChange={e => setQuery(e.target.value)} placeholder={t.search} aria-label={t.search}/>
            {query && <button type="button" className="clear" onClick={() => setQuery('')}><X/></button>}
            <button className="search-submit">{lang === 'ar' ? 'بحث' : 'Search'}</button>
          </form>
          <button className="location-btn" onClick={useLocation}><Navigation/> {t.locate}</button>
        </section>

        {favorites.length > 0 && <section className="favorites-strip">
          <span className="favorites-label"><Star/> {t.favorites}</span>
          <div className="favorite-list">{favorites.map(f => <button key={f.key} onClick={() => fetchWeather(f.latitude, f.longitude, f)}>{f.name}<small>{f.country}</small></button>)}</div>
        </section>}

        {status === 'loading' && <div className="state-card"><LoaderCircle className="spinner"/><h2>{t.loading}</h2></div>}
        {status === 'error' && <div className="state-card error"><CloudRain/><h2>{error === 'notFound' ? t.notFound : error === 'location' ? t.locationError : (lang === 'ar' ? 'حدث خطأ في الاتصال' : 'Connection error')}</h2><p>{error === 'notFound' ? t.retry : ''}</p></div>}

        {status === 'ready' && weather && <>
          <section className="hero-card">
            <div className="hero-main">
              <div className="place-row"><div className="place"><MapPin/><div><h1>{place?.name}</h1><p>{[place?.admin, place?.country].filter(Boolean).join('، ')}</p></div></div><button className={`favorite-toggle ${isFavorite ? 'saved' : ''}`} onClick={toggleFavorite} title={isFavorite ? t.removeFavorite : t.addFavorite}><Star/></button></div>
              <div className="current">
                <div className="big-icon"><WeatherIcon code={weather.current.weather_code} size={105}/></div>
                <div><div className="temperature">{Math.round(weather.current.temperature_2m)}<span>{tempSymbol}</span></div><h2>{weatherText[lang][weather.current.weather_code] || ''}</h2><p>{t.feels} {Math.round(weather.current.apparent_temperature)}{tempSymbol}</p></div>
              </div>
              <p className="updated">{t.updated}: {fmtTime(weather.current.time, locale)}</p>
            </div>
            <div className="details-grid">
              <Metric icon={<Droplets/>} label={t.humidity} value={`${weather.current.relative_humidity_2m}%`}/>
              <Metric icon={<Wind/>} label={t.wind} value={`${Math.round(weather.current.wind_speed_10m)} ${unit === 'f' ? 'mph' : t.kmh}`}/>
              <Metric icon={<Eye/>} label={t.visibility} value={`${Math.round(weather.current.visibility / 1000)} ${t.km}`}/>
              <Metric icon={<Gauge/>} label={t.pressure} value={`${Math.round(weather.current.surface_pressure)} ${t.hpa}`}/>
              <Metric icon={<Sunrise/>} label={t.sunrise} value={fmtTime(days[0].sunrise, locale)}/>
              <Metric icon={<Sunset/>} label={t.sunset} value={fmtTime(days[0].sunset, locale)}/>
            </div>
          </section>

          <section className="insight-card">
            <div className="insight-icon"><Sparkles/></div>
            <div className="insight-copy"><span>{t.insight}</span><h2>{insight.title}</h2><p>{insight.body}</p></div>
            <div className="insight-actions">{insight.icons.map((Icon, i) => <span key={i}><Icon/></span>)}</div>
          </section>

          <section className="hourly-section">
            <div className="section-title"><div><span>{lang === 'ar' ? 'خطط ليومك بثقة' : 'Plan your day with confidence'}</span><h2>{t.hourly}</h2></div><Clock3/></div>
            <div className="hourly-track">
              {weather.hourly.time.slice(0, 16).map((time, i) => <article className={`hour-card ${i === 0 ? 'now' : ''}`} key={time}>
                <strong>{i === 0 ? (lang === 'ar' ? 'الآن' : 'Now') : fmtTime(time, locale)}</strong>
                <WeatherIcon code={weather.hourly.weather_code[i]} size={28}/>
                <b>{Math.round(weather.hourly.temperature_2m[i])}{tempSymbol}</b>
                <small><Droplets/> {weather.hourly.precipitation_probability[i]}%</small>
              </article>)}
            </div>
          </section>

          <section className="forecast-section">
            <div className="section-title"><div><span>{lang === 'ar' ? 'الأسبوع القادم' : 'Coming week'}</span><h2>{t.forecast}</h2></div><Thermometer/></div>
            <div className="forecast-grid">
              {days.map((d, i) => <article className={`day-card ${i === 0 ? 'active' : ''}`} key={d.date}>
                <div><strong>{i === 0 ? t.today : new Intl.DateTimeFormat(locale, { weekday:'long' }).format(new Date(`${d.date}T12:00`))}</strong><small>{new Intl.DateTimeFormat(locale, { day:'numeric', month:'short' }).format(new Date(`${d.date}T12:00`))}</small></div>
                <span className="day-icon"><WeatherIcon code={d.code}/></span>
                <p>{weatherText[lang][d.code] || ''}</p>
                <div className="temps"><b>{Math.round(d.max)}{tempSymbol}</b><span>{Math.round(d.min)}{tempSymbol}</span></div>
              </article>)}
            </div>
          </section>
        </>}
      </main>
      <footer>{lang === 'ar' ? 'بيانات الطقس بواسطة Open‑Meteo' : 'Weather data by Open‑Meteo'}</footer>
    </div>
  );
}

function Metric({ icon, label, value }) {
  return <div className="metric"><span>{icon}</span><div><small>{label}</small><strong>{value}</strong></div></div>;
}

function getInsight(weather, lang, unit) {
  if (!weather) return { title:'', body:'', icons:[] };
  const c = weather.current;
  const rain = Math.max(...(weather.hourly?.precipitation_probability?.slice(0, 8) || [0]));
  const tempC = unit === 'f' ? (c.temperature_2m - 32) * 5 / 9 : c.temperature_2m;
  if (rain >= 60) return lang === 'ar'
    ? { title:'خذ مظلة معك', body:`احتمال المطر يصل إلى ${rain}% خلال الساعات القادمة. خطط لخروجك مع مظلة.`, icons:[Umbrella, Car] }
    : { title:'Take an umbrella', body:`Rain chance reaches ${rain}% in the next few hours. Plan your trip with an umbrella.`, icons:[Umbrella, Car] };
  if (c.wind_speed_10m >= 35) return lang === 'ar'
    ? { title:'رياح قوية اليوم', body:'انتبه أثناء القيادة وتجنب ترك الأشياء الخفيفة في الخارج.', icons:[Wind, Car] }
    : { title:'Strong winds today', body:'Take extra care while driving and secure loose outdoor items.', icons:[Wind, Car] };
  if (tempC >= 36) return lang === 'ar'
    ? { title:'أجّل نشاطك إلى المساء', body:'الحرارة مرتفعة الآن. اشرب الماء واختر وقتًا أبرد للمشي.', icons:[Droplets, Footprints] }
    : { title:'Move activities to the evening', body:'It is hot now. Stay hydrated and choose a cooler time for walking.', icons:[Droplets, Footprints] };
  if (tempC <= 14) return lang === 'ar'
    ? { title:'الجو بارد نسبيًا', body:'ستشعر ببرودة أكبر في الخارج، وستكون السترة خيارًا مناسبًا.', icons:[Shirt] }
    : { title:'It feels chilly', body:'It may feel cooler outdoors, so a jacket would be a good choice.', icons:[Shirt] };
  return lang === 'ar'
    ? { title:'وقت مناسب للخروج', body:'الطقس مستقر خلال الساعات القادمة؛ استمتع بنشاطك الخارجي.', icons:[Footprints, Sun] }
    : { title:'A good time to go out', body:'Conditions look stable over the next few hours. Enjoy your time outside.', icons:[Footprints, Sun] };
}
