import { useState } from 'react';
import { Settings, Mic, Video, HardDrive, Save, Check } from 'lucide-react';

const SETTINGS_KEY = 'cm_studio_settings_v1';
const DEFAULT_SETTINGS = {
  audioInput: 'default',
  audioQuality: 'high',
  videoResolution: '1080p',
  videoFps: '30',
  sampleRate: '48000',
  channels: 'stereo',
  storage: 'cloud',
  bitrate: '320',
  noiseReduction: true,
  autoGain: true,
  echoCancellation: true,
};

export default function SettingsPanel() {
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY);
      if (saved) return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
    } catch { /* ignore */ }
    return DEFAULT_SETTINGS;
  });
  const [savedFeedback, setSavedFeedback] = useState(false);

  const update = (key, value) => setSettings(prev => ({ ...prev, [key]: value }));

  const handleSave = () => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
      setSavedFeedback(true);
      setTimeout(() => setSavedFeedback(false), 2000);
    } catch { /* ignore */ }
  };

  const Section = ({ icon: Icon, title, children }) => (
    <div className="bg-[#111] border border-neutral-800 rounded-xl p-4">
      <div className="flex items-center gap-2 mb-4">
        <Icon size={16} className="text-indigo-400" />
        <h3 className="text-sm font-bold text-white uppercase tracking-wider">{title}</h3>
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  );

  const Toggle = ({ label, checked, onChange }) => (
    <div className="flex items-center justify-between">
      <span className="text-sm text-slate-300">{label}</span>
      <button onClick={() => onChange(!checked)} className={`w-10 h-5 rounded-full transition-colors relative ${checked ? 'bg-indigo-600' : 'bg-neutral-700'}`}>
        <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform ${checked ? 'translate-x-5' : 'translate-x-0.5'}`} />
      </button>
    </div>
  );

  const Select = ({ label, value, options, onChange }) => (
    <div className="flex items-center justify-between">
      <span className="text-sm text-slate-300">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-1.5 text-xs text-white focus:border-indigo-500 outline-none">
        {options.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
      </select>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Settings size={18} className="text-indigo-400" />
          <h2 className="text-lg font-bold text-white">Nastavenia</h2>
        </div>
        <button onClick={handleSave} className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 rounded-lg text-xs font-bold text-white transition-colors">
          {savedFeedback ? <><Check size={14} /> Uložené</> : <><Save size={14} /> Uložiť</>}
        </button>
      </div>

      <Section icon={Mic} title="Audio">
        <Select label="Vstupné zariadenie" value={settings.audioInput} onChange={(v) => update('audioInput', v)} options={[{ value: 'default', label: 'Predvolené' }, { value: 'usb', label: 'USB Mikrofón' }, { value: 'bluetooth', label: 'Bluetooth' }]} />
        <Select label="Kvalita" value={settings.audioQuality} onChange={(v) => update('audioQuality', v)} options={[{ value: 'low', label: 'Nízka (128k)' }, { value: 'medium', label: 'Stredná (192k)' }, { value: 'high', label: 'Vysoká (320k)' }]} />
        <Select label="Sample Rate" value={settings.sampleRate} onChange={(v) => update('sampleRate', v)} options={[{ value: '44100', label: '44.1 kHz' }, { value: '48000', label: '48 kHz' }, { value: '96000', label: '96 kHz' }]} />
        <Select label="Kanály" value={settings.channels} onChange={(v) => update('channels', v)} options={[{ value: 'mono', label: 'Mono' }, { value: 'stereo', label: 'Stereo' }]} />
        <Toggle label="Redukcia šumu" checked={settings.noiseReduction} onChange={(v) => update('noiseReduction', v)} />
        <Toggle label="Automatické zosilnenie" checked={settings.autoGain} onChange={(v) => update('autoGain', v)} />
        <Toggle label="Rúšenie ozveny" checked={settings.echoCancellation} onChange={(v) => update('echoCancellation', v)} />
      </Section>

      <Section icon={Video} title="Video">
        <Select label="Rozlíšenie" value={settings.videoResolution} onChange={(v) => update('videoResolution', v)} options={[{ value: '720p', label: '720p' }, { value: '1080p', label: '1080p' }, { value: '4k', label: '4K' }]} />
        <Select label="FPS" value={settings.videoFps} onChange={(v) => update('videoFps', v)} options={[{ value: '24', label: '24 fps' }, { value: '30', label: '30 fps' }, { value: '60', label: '60 fps' }]} />
      </Section>

      <Section icon={HardDrive} title="Ukladanie">
        <Select label="Umiestnenie" value={settings.storage} onChange={(v) => update('storage', v)} options={[{ value: 'cloud', label: 'Cloud' }, { value: 'local', label: 'Lokálne' }]} />
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-300">Bitrate</span>
          <span className="text-xs text-slate-500 font-mono">{settings.bitrate} kbps</span>
        </div>
        <input type="range" min="128" max="320" step="32" value={settings.bitrate} onChange={(e) => update('bitrate', e.target.value)} className="w-full accent-indigo-600" />
      </Section>
    </div>
  );
}