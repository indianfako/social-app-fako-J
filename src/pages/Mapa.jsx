import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, useMapEvents, Popup, CircleMarker } from 'react-leaflet';
import { ChevronLeft, Key, Save, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { useQuery } from '@tanstack/react-query';
import TriModularWidget from '@/components/TriModularWidget';

function decodeWmoWeather(code) {
  if (code === 0) return 'Jasno';
  if ([1, 2, 3].includes(code)) return 'Polooblačno';
  if ([45, 48].includes(code)) return 'Hmla';
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return 'Dážď';
  if ([71, 73, 75, 77, 85, 86].includes(code)) return 'Sneženie';
  if ([95, 96, 99].includes(code)) return 'Búrka';
  return 'Premenlivé';
}

function WeatherPopupHandler({ xweatherId, xweatherSecret }) {
  const [popupInfo, setPopupInfo] = useState(null);

  useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng;
      setPopupInfo({ latlng: e.latlng, loading: true });

      const fetchOpenMeteo = () =>
        fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lng.toFixed(4)}&current=temperature_2m,apparent_temperature,relative_humidity_2m,surface_pressure,wind_speed_10m,weather_code&timezone=auto`
        )
          .then((res) => {
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return res.json();
          })
          .then((data) => {
            const c = data?.current;
            if (!c) throw new Error('Chýbajú dáta počasia');
            setPopupInfo({
              latlng: e.latlng,
              data: {
                place: {
                  name: `${lat.toFixed(2)}°N, ${lng.toFixed(2)}°E`,
                  country: 'Open-Meteo',
                },
                periods: [
                  {
                    tempC: Math.round(c.temperature_2m),
                    feelslikeC: Math.round(c.apparent_temperature ?? c.temperature_2m),
                    weather: decodeWmoWeather(c.weather_code),
                    windSpeedKPH: Math.round(c.wind_speed_10m ?? 0),
                    humidity: Math.round(c.relative_humidity_2m ?? 0),
                    pressureMB: Math.round(c.surface_pressure ?? 1013),
                  },
                ],
              },
            });
          });

      if (!xweatherId || !xweatherSecret) {
        fetchOpenMeteo().catch(() => {
          setPopupInfo({ latlng: e.latlng, error: 'Nepodarilo sa načítať dáta o počasí pre túto lokalitu.' });
        });
        return;
      }

      fetch(`https://data.api.xweather.com/conditions/${lat},${lng}?format=json&plimit=1&filter=1min&client_id=${xweatherId}&client_secret=${xweatherSecret}`)
        .then(res => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json();
        })
        .then(data => {
          if (data.success && data.response && data.response.length > 0) {
            setPopupInfo({ latlng: e.latlng, data: data.response[0] });
          } else {
            return fetchOpenMeteo();
          }
        })
        .catch(() => {
          fetchOpenMeteo().catch(() => {
            setPopupInfo({ latlng: e.latlng, error: 'Chyba siete pri sťahovaní meteorologických dát.' });
          });
        });
    }
  });

  if (!popupInfo) return null;

  const pData = popupInfo.data?.periods?.[0];
  const place = popupInfo.data?.place;
  const radarUrl = xweatherId && xweatherSecret && popupInfo.latlng && !popupInfo.loading && !popupInfo.error ?
    `https://maps.aerisapi.com/${xweatherId}_${xweatherSecret}/flat-dark,radar,admin-cities-dark/${popupInfo.latlng.lat},${popupInfo.latlng.lng},7/250x150/map.png` : null;

  return (
    <Popup position={popupInfo.latlng} onClose={() => setPopupInfo(null)}>
      <div className="text-slate-800 p-1 min-w-[260px]">
        {popupInfo.loading ? (
           <div className="flex items-center gap-2 text-sm p-2">
             <span className="animate-spin h-4 w-4 border-2 border-cyan-500 border-t-transparent rounded-full"></span> Načítavam dáta...
           </div>
        ) : popupInfo.error ? (
           <div className="text-red-500 text-sm font-medium p-2">{popupInfo.error}</div>
        ) : (
           <div className="flex flex-col gap-3">
             <div className="flex items-center justify-between border-b border-slate-200 pb-2">
               <h4 className="font-bold text-base capitalize">
                 {place?.name}, {place?.country?.toUpperCase()}
               </h4>
               {pData?.icon && (
                 <img src={`https://cdn.aerisapi.com/wxblox/icons/${pData.icon}`} alt={pData.weather} className="w-10 h-10 object-contain drop-shadow-md" />
               )}
             </div>

             <div className="grid grid-cols-2 gap-2 text-sm">
               <div className="flex flex-col justify-center">
                 <p className="text-3xl font-black text-cyan-600 mb-0 leading-none">{pData?.tempC}°<span className="text-lg">C</span></p>
                 <p className="text-xs text-slate-500 mt-1">Pocitová: {pData?.feelslikeC}°C</p>
               </div>
               <div className="space-y-1 text-[11px] flex flex-col justify-center border-l border-slate-200 pl-3">
                 <p><strong className="font-semibold text-slate-700">Počasie:</strong> {pData?.weather}</p>
                 <p><strong className="font-semibold text-slate-700">Vietor:</strong> {pData?.windSpeedKPH} km/h</p>
                 <p><strong className="font-semibold text-slate-700">Vlhkosť:</strong> {pData?.humidity}%</p>
                 <p><strong className="font-semibold text-slate-700">Tlak:</strong> {pData?.pressureMB} hPa</p>
               </div>
             </div>

             {radarUrl && (
               <div className="mt-1 rounded-lg overflow-hidden border border-slate-200 relative shadow-inner bg-[#1a1a2e]">
                 <div className="absolute top-1.5 left-1.5 bg-black/70 text-cyan-300 font-medium text-[10px] px-2 py-0.5 rounded backdrop-blur-md z-10 border border-cyan-900/50 uppercase tracking-wider">
                   Lokálny Radar
                 </div>
                 <img src={radarUrl} alt="Weather Radar" className="w-full h-[140px] object-cover" loading="lazy" />
               </div>
             )}
           </div>
        )}
      </div>
    </Popup>
  );
  }

function AnomalyLayer() {
  const { data: anomalies } = useQuery({
    queryKey: ['anomalies'],
    queryFn: () => base44.entities.Anomaly.list()
  });

  if (!anomalies) return null;

  const getAnomalyColor = (intensity) => {
    if (intensity >= 80) return '#ef4444';
    if (intensity >= 50) return '#f59e0b';
    return '#10b981';
  };

  return (
    <>
      {anomalies.map((anomaly) => (
        <CircleMarker
          key={anomaly.id}
          center={[anomaly.latitude, anomaly.longitude]}
          radius={anomaly.intensity >= 80 ? 12 : anomaly.intensity >= 50 ? 8 : 6}
          pathOptions={{
            color: getAnomalyColor(anomaly.intensity),
            fillColor: getAnomalyColor(anomaly.intensity),
            fillOpacity: 0.6,
            weight: 2
          }}
        >
          <Popup>
            <div className="p-1 min-w-[160px]">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle size={16} color={getAnomalyColor(anomaly.intensity)} />
                <h4 className="font-bold text-slate-800 m-0">{anomaly.title}</h4>
              </div>
              <p className="text-xs text-slate-600 mb-1">{anomaly.description}</p>
              <div className="flex justify-between items-center mt-2 pt-2 border-t border-slate-200">
                <span className="text-[10px] font-semibold text-slate-500 uppercase">Intenzita</span>
                <span className="text-xs font-bold" style={{ color: getAnomalyColor(anomaly.intensity) }}>
                  {anomaly.intensity}%
                </span>
              </div>
            </div>
          </Popup>
        </CircleMarker>
      ))}
    </>
  );
}

export default function Mapa() {
  const { user } = useAuth();
  const [activeLayer, setActiveLayer] = useState('temp_new');
  const [apiKey, setApiKey] = useState('');
  const [xweatherId, setXweatherId] = useState('');
  const [xweatherSecret, setXweatherSecret] = useState('');
  const [isKeyModalOpen, setIsKeyModalOpen] = useState(false);
  const [tempKey, setTempKey] = useState('');
  const [tempXId, setTempXId] = useState('');
  const [tempXSecret, setTempXSecret] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      const owmKey = user.owm_api_key || '';
      const xId = user.xweather_id || '';
      const xSecret = user.xweather_secret || '';
      setApiKey(owmKey);
      setXweatherId(xId);
      setXweatherSecret(xSecret);
      setTempKey(owmKey);
      setTempXId(xId);
      setTempXSecret(xSecret);
    }
  }, [user]);

  const layers = [
    { id: 'temp_new', label: 'Teplota' },
    { id: 'clouds_new', label: 'Oblačnosť' },
    { id: 'precipitation_new', label: 'Zrážky' },
    { id: 'wind_new', label: 'Vietor' }
  ];

  const handleSaveKey = async () => {
    await base44.auth.updateMe({
      owm_api_key: tempKey.trim(),
      xweather_id: tempXId.trim(),
      xweather_secret: tempXSecret.trim(),
    });

    setApiKey(tempKey.trim());
    setXweatherId(tempXId.trim());
    setXweatherSecret(tempXSecret.trim());
    setIsKeyModalOpen(false);
  };

  return (
    <div className="relative w-full h-screen bg-[#0a0a12] text-white overflow-hidden">
      <div className="absolute left-4 z-[1000] flex gap-2" style={{ top: 'calc(env(safe-area-inset-top) + 1rem)' }}>
        <button
          onClick={() => navigate(-1)}
          className="p-2 bg-neutral-900/80 hover:bg-neutral-800 rounded-full transition-colors border border-cyan-900 backdrop-blur-md"
        >
          <ChevronLeft size={24} className="text-cyan-400" />
        </button>

        <button
          onClick={() => setIsKeyModalOpen(true)}
          className="p-2 bg-neutral-900/80 hover:bg-neutral-800 rounded-full transition-colors border border-cyan-900 backdrop-blur-md"
          title="Nastavenie API Kľúča"
        >
          <Key size={24} className={apiKey ? "text-cyan-400" : "text-amber-400"} />
        </button>
      </div>

      <div className="absolute right-4 z-[1000] bg-[#0a0a12]/85 p-4 rounded-xl border border-cyan-500/50 backdrop-blur-md w-48 shadow-lg shadow-cyan-900/20" style={{ top: 'calc(env(safe-area-inset-top) + 1rem)' }}>
        <h3 className="text-cyan-400 font-bold mb-3 text-sm tracking-wider">METEO ENGINE V3</h3>
        <div className="flex flex-col gap-2">
          {layers.map(layer => (
            <button
              key={layer.id}
              onClick={() => setActiveLayer(layer.id)}
              className={`px-3 py-2 text-sm text-left transition-colors border rounded-md ${
                activeLayer === layer.id
                  ? 'bg-cyan-500 text-black border-cyan-400 font-medium'
                  : 'bg-[#1a1a2e] text-slate-300 border-slate-700 hover:bg-cyan-900/50 hover:border-cyan-700'
              }`}
            >
              {layer.label}
            </button>
          ))}
        </div>
        <p className="text-[10px] text-slate-400 mt-3 leading-snug">
          Klikni na mapu pre aktuálne počasie ({xweatherId ? 'XWeather' : 'Open-Meteo'}).
        </p>
      </div>

      {isKeyModalOpen && (
        <div className="absolute inset-0 z-[2000] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#1a1a2e] border border-cyan-500/50 rounded-xl p-6 max-w-md w-full shadow-2xl shadow-cyan-900/20 overflow-y-auto max-h-[90vh]">
            <div className="flex items-center gap-3 mb-4">
              <Key className="text-cyan-400" size={24} />
              <h2 className="text-xl font-bold text-white">Nastavenie API Kľúčov</h2>
            </div>

            <div className="mb-6">
              <h3 className="font-semibold text-cyan-300 mb-2">1. OpenWeatherMap (Mapové vrstvy)</h3>
              <p className="text-xs text-slate-400 mb-2">
                Voliteľné: pre mapové vrstvy oblačnosti, teploty a zrážok vložte kľúč z <a href="https://home.openweathermap.org/api_keys" target="_blank" rel="noreferrer" className="text-cyan-400 hover:underline">openweathermap.org</a>.
              </p>
              <input
                type="text"
                value={tempKey}
                onChange={(e) => setTempKey(e.target.value)}
                placeholder="OWM API Kľúč"
                className="w-full bg-[#0a0a12] border border-cyan-900 focus:border-cyan-500 rounded-lg px-3 py-2 text-white outline-none text-sm"
              />
            </div>

            <div className="mb-6">
              <h3 className="font-semibold text-cyan-300 mb-2">2. XWeather / AerisWeather (Voliteľný radar)</h3>
              <p className="text-xs text-slate-400 mb-2">
                Bez XWeather kľúčov mapa automaticky používa bezplatný zdroj Open-Meteo.
              </p>
              <input
                type="text"
                value={tempXId}
                onChange={(e) => setTempXId(e.target.value)}
                placeholder="XWeather Client ID"
                className="w-full bg-[#0a0a12] border border-cyan-900 focus:border-cyan-500 rounded-lg px-3 py-2 text-white outline-none mb-2 text-sm"
              />
              <input
                type="text"
                value={tempXSecret}
                onChange={(e) => setTempXSecret(e.target.value)}
                placeholder="XWeather Client Secret"
                className="w-full bg-[#0a0a12] border border-cyan-900 focus:border-cyan-500 rounded-lg px-3 py-2 text-white outline-none text-sm"
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setIsKeyModalOpen(false)}
                className="px-4 py-2 rounded-lg text-slate-400 hover:bg-white/5 transition-colors"
              >
                Zavrieť
              </button>
              <button
                onClick={handleSaveKey}
                className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-black font-bold rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                <Save size={18} />
                Uložiť
              </button>
            </div>
          </div>
        </div>
      )}

      <MapContainer 
        center={[48.66, 19.69]} 
        zoom={7} 
        zoomControl={false}
        className="w-full h-full z-0"
        style={{ background: '#0a0a12' }}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution="&copy; OpenStreetMap contributors"
        />
        {apiKey && (
          <TileLayer
            key={`${activeLayer}-${apiKey}`}
            url={`https://tile.openweathermap.org/map/${activeLayer}/{z}/{x}/{y}.png?appid=${apiKey}`}
            opacity={0.6}
          />
        )}
        <WeatherPopupHandler xweatherId={xweatherId} xweatherSecret={xweatherSecret} />
        <AnomalyLayer />
      </MapContainer>
      
      <TriModularWidget />
    </div>
  );
}