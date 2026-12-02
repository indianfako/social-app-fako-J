import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Tv,
  Maximize2,
  Camera,
  Disc,
  Square,
  Download,
  Users,
  Vote,
  ListOrdered,
  EyeOff,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  FileText,
  Volume2,
  Play,
  Pause,
  Video,
  Upload,
  Plus,
  Minus,
} from 'lucide-react';
import {
  DEFAULT_OZ_SESSION,
  DEFAULT_RESPONDENT,
  DEFAULT_TICKER_TEXT,
  DEFAULT_WATERMARK_CONFIG,
  OFFICIAL_OZ_AGENDA_2026_11_18,
  PRESET_RESPONDENTS,
  adjustManualCountInSession,
  buildAgendaTickerSummary,
  computeOzSessionStats,
  resetAllVotesInSession,
  setAllMembersPresentInSession,
  setAllPresentForInSession,
  setMemberVoteInSession,
  toggleMemberPresenceInSession,
  transitionAgendaItem,
} from '@/utils/tvPlDefaults';
import {
  ensureMasterKeepaliveAudio,
  getBroadcastMasterDestination,
  play1KhzCalibrationTone,
  playBreakingNewsAlert,
  playCameraShutter,
  playInterviewJingle,
  playNewsFanfare,
  playRomaniTheme,
  playTvGong,
  startCensorshipBeep,
  stopCensorshipBeep,
} from '@/utils/tvPlSoundboard';
import { PlesivecCrestSvg, renderBroadcastFrame } from '@/utils/tvPlCanvas';

export default function TvPlMatrixStudio() {
  const [ozSession, setOzSession] = useState(DEFAULT_OZ_SESSION);
  const [respondent, setRespondent] = useState(DEFAULT_RESPONDENT);
  const [tickerText, setTickerText] = useState(DEFAULT_TICKER_TEXT);
  const [showTicker, setShowTicker] = useState(true);
  const [watermarks, setWatermarks] = useState(DEFAULT_WATERMARK_CONFIG);

  const [source, setSource] = useState('studio');
  const [mirrorSelfie, setMirrorSelfie] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [diskVideoUrl, setDiskVideoUrl] = useState(null);
  const [diskVideoName, setDiskVideoName] = useState('');
  const [diskVideoPlaying, setDiskVideoPlaying] = useState(true);
  const [diskVideoMuted, setDiskVideoMuted] = useState(true);

  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [latestRecording, setLatestRecording] = useState(null);
  const [voteProtocol, setVoteProtocol] = useState([]);

  // Teleprompter state
  const [prompterPlaying, setPrompterPlaying] = useState(false);
  const [prompterSpeed, setPrompterSpeed] = useState(2);
  const [prompterText, setPrompterText] = useState(
    `Vážení občania a diváci, vitajte pri priamom prenose zo zasadnutia Obecného zastupiteľstva obce Plešivec na TV PL Plešivec SK.\n\nDnes sledujeme rokovanie našich 9 poslancov obecného zastupiteľstva, prezentáciu prítomných a priebeh hlasovaní v jednotlivých bodoch programu.`
  );
  const prompterBoxRef = useRef(null);

  const canvasRef = useRef(null);
  const monitorBoxRef = useRef(null);
  const cameraVideoRef = useRef(null);
  const diskVideoRef = useRef(null);
  const cameraStreamRef = useRef(null);
  const recorderRef = useRef(null);
  const recordedChunksRef = useRef([]);
  const fileInputRef = useRef(null);

  const stateRef = useRef({
    source,
    mirrorSelfie,
    watermarks,
    ozSession,
    respondent,
    showTicker,
    tickerText,
  });
  stateRef.current = {
    source,
    mirrorSelfie,
    watermarks,
    ozSession,
    respondent,
    showTicker,
    tickerText,
  };

  useEffect(() => {
    let animId;
    let tickerOffset = 0;
    let lastTime = performance.now();

    const drawLoop = (now) => {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;
      tickerOffset += dt * 80;
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          renderBroadcastFrame(
            ctx,
            canvas.width,
            canvas.height,
            stateRef.current,
            { cameraVideo: cameraVideoRef.current, diskVideo: diskVideoRef.current },
            tickerOffset
          );
        }
      }
      animId = requestAnimationFrame(drawLoop);
    };

    animId = requestAnimationFrame(drawLoop);
    return () => cancelAnimationFrame(animId);
  }, []);

  useEffect(() => {
    if (!isRecording) return;
    const t = setInterval(() => setRecordSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [isRecording]);

  useEffect(() => {
    if (!prompterPlaying) return;
    let animId;
    let lastTime = performance.now();
    const tick = (now) => {
      const delta = (now - lastTime) / 1000;
      lastTime = now;
      const el = prompterBoxRef.current;
      if (el) {
        el.scrollTop += prompterSpeed * 28 * delta;
        if (el.scrollTop + el.clientHeight >= el.scrollHeight - 4) {
          setPrompterPlaying(false);
          return;
        }
      }
      animId = requestAnimationFrame(tick);
    };
    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [prompterPlaying, prompterSpeed]);

  const diskVideoUrlRef = useRef(null);
  diskVideoUrlRef.current = diskVideoUrl;
  const latestRecordingRef = useRef(null);
  latestRecordingRef.current = latestRecording;

  useEffect(() => {
    return () => {
      if (cameraStreamRef.current) {
        cameraStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (diskVideoUrlRef.current) URL.revokeObjectURL(diskVideoUrlRef.current);
      if (latestRecordingRef.current?.url) URL.revokeObjectURL(latestRecordingRef.current.url);
      stopCensorshipBeep();
    };
  }, []);

  const activateCamera = useCallback(async (facingMode = 'user') => {
    setCameraError(null);
    try {
      if (cameraStreamRef.current) {
        cameraStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      cameraStreamRef.current = stream;
      if (cameraVideoRef.current) {
        cameraVideoRef.current.srcObject = stream;
        await cameraVideoRef.current.play().catch(() => {});
      }
      setMirrorSelfie(facingMode === 'user');
      setSource('camera');
    } catch {
      setCameraError('Kamera nie je dostupná alebo bol prístup zamietnutý.');
    }
  }, []);

  const handleVideoFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCameraError(null);
    if (diskVideoUrl) URL.revokeObjectURL(diskVideoUrl);
    setDiskVideoPlaying(true);
    setDiskVideoName(file.name);
    setDiskVideoUrl(URL.createObjectURL(file));
    setSource('disk_video');
    e.target.value = '';
  };

  const toggleDiskVideoPlay = () => {
    const vid = diskVideoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().then(() => setDiskVideoPlaying(true)).catch(() => {});
    } else {
      vid.pause();
      setDiskVideoPlaying(false);
    }
  };

  const handleStartRecording = () => {
    const canvas = canvasRef.current;
    if (!canvas || typeof MediaRecorder === 'undefined') return;
    ensureMasterKeepaliveAudio();
    const stream = canvas.captureStream(30);
    try {
      getBroadcastMasterDestination()
        .stream.getAudioTracks()
        .forEach((tr) => stream.addTrack(tr));
    } catch {
      // Video only fallback
    }
    recordedChunksRef.current = [];
    const rec = new MediaRecorder(stream, { videoBitsPerSecond: 4000000 });
    rec.ondataavailable = (ev) => {
      if (ev.data?.size > 0) recordedChunksRef.current.push(ev.data);
    };
    rec.onstop = () => {
      const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      setLatestRecording((prev) => {
        if (prev?.url) URL.revokeObjectURL(prev.url);
        return { url, filename: `TVPL_Studio_${Date.now()}.webm` };
      });
      setIsRecording(false);
    };
    recorderRef.current = rec;
    setRecordSeconds(0);
    setIsRecording(true);
    rec.start(500);
  };

  const handleStopRecording = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  };

  const stats = computeOzSessionStats(ozSession);
  const agendaItems =
    ozSession.agendaItems?.length > 0
      ? ozSession.agendaItems
      : OFFICIAL_OZ_AGENDA_2026_11_18;

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <video ref={cameraVideoRef} muted playsInline className="w-px h-px opacity-0 pointer-events-none absolute -z-10" />
      <video
        ref={diskVideoRef}
        src={diskVideoUrl || undefined}
        loop
        muted={diskVideoMuted}
        preload="auto"
        autoPlay
        playsInline
        onCanPlay={() => {
          diskVideoRef.current?.play().then(() => setDiskVideoPlaying(true)).catch(() => {});
        }}
        onError={() => setCameraError('Nepodarilo sa načítať vybrané video.')}
        className="w-px h-px opacity-0 pointer-events-none absolute -z-10"
      />
      <input ref={fileInputRef} type="file" accept="video/*" onChange={handleVideoFileChange} className="hidden" />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-neutral-900 border border-neutral-800 rounded-xl p-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-11 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-center shrink-0">
            <PlesivecCrestSvg className="w-7 h-8" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Tv size={18} className="text-rose-500" />
              TV PL Plešivec SK · Broadcast Matrix
            </h2>
            <p className="text-xs text-slate-400">
              {ozSession.sessionTitle} ({ozSession.sessionDate}) · 9 poslancov OZ
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSource('studio')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
              source === 'studio' ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-300'
            }`}
          >
            Štúdio
          </button>
          <button
            type="button"
            onClick={() => activateCamera('user')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 ${
              source === 'camera' ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-300'
            }`}
          >
            <Video size={13} /> Kamera
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 text-slate-300 flex items-center gap-1"
          >
            <Upload size={13} /> Video súbor
          </button>
          <button
            type="button"
            onClick={() => setSource('testpattern')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
              source === 'testpattern' ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-300'
            }`}
          >
            SMPTE
          </button>
        </div>
      </div>

      {cameraError && (
        <div className="px-4 py-2 rounded-lg bg-rose-950/60 border border-rose-800 text-xs text-rose-200">
          {cameraError}
        </div>
      )}

      {/* Program Monitor + Quick Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-3">
          <div
            ref={monitorBoxRef}
            className="relative rounded-xl overflow-hidden border border-neutral-800 bg-black aspect-video"
          >
            <canvas ref={canvasRef} width={1280} height={720} className="w-full h-full object-contain block" />
            <div className="absolute bottom-3 right-3 flex items-center gap-2 bg-slate-950/90 border border-slate-800 rounded-lg p-1.5">
              {!isRecording ? (
                <button
                  type="button"
                  onClick={handleStartRecording}
                  className="px-3 py-1.5 rounded bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <Disc size={13} /> REC
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleStopRecording}
                  className="px-3 py-1.5 rounded bg-red-700 text-white text-xs font-bold font-mono tabular-nums flex items-center gap-1.5"
                >
                  <Square size={12} /> STOP {Math.floor(recordSeconds / 60).toString().padStart(2, '0')}:
                  {(recordSeconds % 60).toString().padStart(2, '0')}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  if (!canvasRef.current) return;
                  playCameraShutter(true);
                  const a = document.createElement('a');
                  a.href = canvasRef.current.toDataURL('image/png');
                  a.download = `TVPL_Snapshot_${Date.now()}.png`;
                  a.click();
                }}
                className="p-1.5 rounded bg-slate-800 text-slate-200 hover:text-white"
                title="Snapshot PNG"
              >
                <Camera size={14} />
              </button>
              <button
                type="button"
                onClick={() => monitorBoxRef.current?.requestFullscreen?.().catch(() => {})}
                className="p-1.5 rounded bg-slate-800 text-slate-200 hover:text-white"
                title="Celá obrazovka"
              >
                <Maximize2 size={14} />
              </button>
            </div>
          </div>

          {latestRecording && (
            <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-emerald-950/40 border border-emerald-800 text-xs">
              <span className="text-emerald-300">Záznam je pripravený na stiahnutie</span>
              <a
                href={latestRecording.url}
                download={latestRecording.filename}
                className="font-bold text-white flex items-center gap-1"
              >
                <Download size={13} /> Stiahnuť .webm
              </a>
            </div>
          )}
        </div>

        {/* Lower Third + Soundboard */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">Titulok respondenta</span>
              <button
                type="button"
                onClick={() => setRespondent((p) => ({ ...p, active: !p.active }))}
                className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                  respondent.active ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-400'
                }`}
              >
                {respondent.active ? 'Aktívny' : 'Skrytý'}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {PRESET_RESPONDENTS.map((pr) => (
                <button
                  key={pr.label}
                  type="button"
                  onClick={() => setRespondent((prev) => ({ ...prev, ...pr.data, active: true }))}
                  className="py-1 px-2 rounded bg-slate-950 border border-slate-800 hover:border-rose-500 text-[11px] text-slate-200 truncate text-left"
                >
                  {pr.label}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={respondent.name}
              onChange={(e) => setRespondent((p) => ({ ...p, name: e.target.value }))}
              className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-white"
              placeholder="Meno"
            />
            <input
              type="text"
              value={respondent.role}
              onChange={(e) => setRespondent((p) => ({ ...p, role: e.target.value }))}
              className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-300"
              placeholder="Funkcia"
            />
            <input
              type="text"
              value={respondent.topic}
              onChange={(e) => setRespondent((p) => ({ ...p, topic: e.target.value }))}
              className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-300"
              placeholder="Téma"
            />
          </div>

          <div className="border-t border-neutral-800 pt-3 space-y-2">
            <span className="text-xs font-bold text-white flex items-center gap-1.5">
              <Volume2 size={14} className="text-rose-500" /> Zvuková réžia
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              <button type="button" onClick={() => playNewsFanfare(true)} className="py-1.5 px-2 rounded bg-slate-950 border border-slate-800 hover:border-rose-500 text-[11px] text-slate-200">
                Fanfára správ
              </button>
              <button type="button" onClick={() => playBreakingNewsAlert(true)} className="py-1.5 px-2 rounded bg-slate-950 border border-slate-800 hover:border-rose-500 text-[11px] text-slate-200">
                Mimoriadna
              </button>
              <button type="button" onClick={() => playInterviewJingle(true)} className="py-1.5 px-2 rounded bg-slate-950 border border-slate-800 hover:border-rose-500 text-[11px] text-slate-200">
                Prechod rozhovoru
              </button>
              <button type="button" onClick={() => playRomaniTheme(true)} className="py-1.5 px-2 rounded bg-slate-950 border border-slate-800 hover:border-rose-500 text-[11px] text-slate-200">
                Rómsky motív
              </button>
              <button type="button" onClick={() => playTvGong(true)} className="py-1.5 px-2 rounded bg-slate-950 border border-slate-800 hover:border-rose-500 text-[11px] text-slate-200">
                Záverečný gong
              </button>
              <button type="button" onClick={play1KhzCalibrationTone} className="py-1.5 px-2 rounded bg-slate-950 border border-slate-800 hover:border-sky-500 text-[11px] text-sky-300">
                1000 Hz test
              </button>
            </div>
            <button
              type="button"
              onMouseDown={startCensorshipBeep}
              onMouseUp={stopCensorshipBeep}
              onMouseLeave={stopCensorshipBeep}
              className="w-full py-1.5 rounded bg-amber-950/40 border border-amber-700/60 text-amber-200 text-[11px] font-bold"
            >
              Držať pre PÍP cenzúru
            </button>
          </div>
        </div>
      </div>

      {/* Voting Panel */}
      <section className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-800 pb-3">
          <span className="text-sm font-bold text-white">Hlasovací panel · OZ Plešivec</span>
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'presentation', label: 'Prezentácia', icon: Users, cls: 'bg-emerald-600 text-white' },
              { id: 'voting', label: 'Hlasovanie OZ', icon: Vote, cls: 'bg-rose-600 text-white' },
              { id: 'program', label: 'Program', icon: ListOrdered, cls: 'bg-sky-600 text-white' },
              { id: 'hidden', label: 'Skryť', icon: EyeOff, cls: 'bg-slate-700 text-white' },
            ].map((m) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setOzSession((p) => ({ ...p, overlayMode: m.id }))}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 ${
                    ozSession.overlayMode === m.id ? m.cls : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  <Icon size={13} /> {m.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={ozSession.currentAgendaNumber <= 1}
            onClick={() =>
              setOzSession((p) => transitionAgendaItem(p, Math.max(1, p.currentAgendaNumber - 1)))
            }
            className="p-2 rounded bg-slate-950 border border-slate-800 text-slate-300 disabled:opacity-40"
          >
            <ChevronLeft size={14} />
          </button>
          <select
            value={ozSession.currentAgendaNumber}
            onChange={(e) => setOzSession((p) => transitionAgendaItem(p, Number(e.target.value)))}
            className="flex-1 min-w-[220px] bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white"
          >
            {agendaItems.map((it) => (
              <option key={it.number} value={it.number}>
                {it.number}. {it.title}
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={ozSession.currentAgendaNumber >= agendaItems.length}
            onClick={() =>
              setOzSession((p) =>
                transitionAgendaItem(p, Math.min(agendaItems.length, p.currentAgendaNumber + 1))
              )
            }
            className="p-2 rounded bg-slate-950 border border-slate-800 text-slate-300 disabled:opacity-40"
          >
            <ChevronRight size={14} />
          </button>
          <button
            type="button"
            onClick={() => {
              setTickerText(
                buildAgendaTickerSummary(
                  agendaItems,
                  ozSession.currentAgendaNumber,
                  ozSession.sessionDate
                )
              );
              setShowTicker(true);
            }}
            className="px-3 py-2 rounded-lg bg-sky-950/60 border border-sky-700 text-sky-200 text-xs font-semibold"
          >
            Poslať do lišty
          </button>
        </div>

        {/* Manual & Roll Call Controls */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center font-mono tabular-nums">
          {[
            { label: 'Prítomní', val: `${stats.presentCount}/9`, field: 'manualPresentCount', color: 'text-sky-400' },
            { label: 'Hlasovalo', val: `${stats.votedCount}`, field: 'manualVotedCount', color: 'text-white' },
            { label: 'ZA', val: `${stats.forCount}`, field: 'manualForCount', color: 'text-emerald-400' },
            { label: 'PROTI', val: `${stats.againstCount}`, field: 'manualAgainstCount', color: 'text-rose-400' },
            { label: 'Zdržalo sa', val: `${stats.abstainCount}`, field: 'manualAbstainCount', color: 'text-amber-400' },
          ].map((m) => (
            <div key={m.field} className="bg-slate-950 border border-slate-800 rounded-lg p-2 space-y-1">
              <span className="text-[11px] text-slate-400 block font-sans">{m.label}</span>
              <span className={`text-lg font-bold block ${m.color}`}>{m.val}</span>
              <div className="flex items-center justify-center gap-1">
                <button
                  type="button"
                  onClick={() => setOzSession((p) => adjustManualCountInSession(p, m.field, -1))}
                  className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200"
                >
                  <Minus size={11} />
                </button>
                <button
                  type="button"
                  onClick={() => setOzSession((p) => adjustManualCountInSession(p, m.field, 1))}
                  className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200"
                >
                  <Plus size={11} />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {ozSession.councillors.map((c) => (
            <div
              key={c.id}
              className="flex items-center justify-between gap-2 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 text-xs"
            >
              <button
                type="button"
                onClick={() => setOzSession((p) => toggleMemberPresenceInSession(p, c.id))}
                className={`truncate text-left ${c.present ? 'text-white' : 'text-slate-500 line-through'}`}
              >
                #{c.id} {c.name}
              </button>
              <div className="flex items-center gap-1 shrink-0">
                {[
                  { v: 'for', l: 'ZA', cls: 'bg-emerald-600 text-white' },
                  { v: 'against', l: 'PR', cls: 'bg-rose-600 text-white' },
                  { v: 'abstain', l: 'ZD', cls: 'bg-amber-600 text-white' },
                ].map((b) => (
                  <button
                    key={b.v}
                    type="button"
                    disabled={!c.present}
                    onClick={() =>
                      setOzSession((p) =>
                        setMemberVoteInSession(p, c.id, c.vote === b.v ? 'none' : b.v)
                      )
                    }
                    className={`px-2 py-0.5 rounded text-[11px] font-semibold disabled:opacity-30 ${
                      c.vote === b.v ? b.cls : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {b.l}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOzSession((p) => setAllMembersPresentInSession(p, true))}
              className="px-3 py-1.5 rounded bg-slate-800 text-sky-300 text-xs font-semibold"
            >
              Všetci prítomní
            </button>
            <button
              type="button"
              onClick={() => setOzSession((p) => setAllPresentForInSession(p))}
              className="px-3 py-1.5 rounded bg-slate-800 text-emerald-300 text-xs font-semibold"
            >
              Všetci ZA
            </button>
            <button
              type="button"
              onClick={() => setOzSession((p) => resetAllVotesInSession(p))}
              className="px-3 py-1.5 rounded bg-slate-800 text-slate-300 text-xs font-semibold flex items-center gap-1"
            >
              <RotateCcw size={12} /> Reset
            </button>
          </div>
          <button
            type="button"
            onClick={() =>
              setVoteProtocol((prev) => [
                {
                  id: Date.now(),
                  timestamp: new Date().toLocaleTimeString('sk-SK'),
                  agendaNumber: ozSession.currentAgendaNumber,
                  agendaTitle: ozSession.currentAgendaTitle,
                  ...stats,
                },
                ...prev,
              ])
            }
            className="px-3 py-1.5 rounded bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-1.5"
          >
            <FileText size={13} /> Uložiť bod do zápisnice ({voteProtocol.length})
          </button>
        </div>
      </section>

      {/* Teleprompter + Studio Overlay & Video Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-white">Štúdiový Teleprompter</span>
            <div className="flex items-center gap-1.5">
              <select
                value={prompterSpeed}
                onChange={(e) => setPrompterSpeed(Number(e.target.value))}
                className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-slate-200"
              >
                <option value={1}>1x</option>
                <option value={2}>2x</option>
                <option value={3}>3x</option>
                <option value={4}>4x</option>
              </select>
              <button
                type="button"
                onClick={() => {
                  setPrompterPlaying(false);
                  if (prompterBoxRef.current) prompterBoxRef.current.scrollTop = 0;
                }}
                className="p-1.5 rounded bg-slate-800 text-slate-300"
              >
                <RotateCcw size={13} />
              </button>
              <button
                type="button"
                onClick={() => setPrompterPlaying((p) => !p)}
                className={`px-3 py-1 rounded text-xs font-bold flex items-center gap-1 ${
                  prompterPlaying ? 'bg-amber-600 text-white' : 'bg-emerald-600 text-white'
                }`}
              >
                {prompterPlaying ? <Pause size={12} /> : <Play size={12} />}
                {prompterPlaying ? 'Zastaviť' : 'Spustiť'}
              </button>
            </div>
          </div>
          <div
            ref={prompterBoxRef}
            className="h-36 overflow-y-auto bg-black border border-slate-800 rounded-lg p-3 text-sm text-white whitespace-pre-wrap leading-relaxed"
          >
            {prompterText}
          </div>
          <textarea
            rows={3}
            value={prompterText}
            onChange={(e) => setPrompterText(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-300"
          />
        </div>

        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 space-y-3">
          <span className="text-xs font-bold text-white block">Vodoznaky & Video súbor</span>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              type="button"
              onClick={() => setWatermarks((w) => ({ ...w, showTvLogo: !w.showTvLogo }))}
              className={`py-2 px-3 rounded-lg border font-semibold ${
                watermarks.showTvLogo
                  ? 'bg-rose-600/20 border-rose-500 text-rose-200'
                  : 'bg-slate-950 border-slate-800 text-slate-400'
              }`}
            >
              Logo TV PL: {watermarks.showTvLogo ? 'ZAP' : 'VYP'}
            </button>
            <button
              type="button"
              onClick={() => setWatermarks((w) => ({ ...w, showMunicipalCrest: !w.showMunicipalCrest }))}
              className={`py-2 px-3 rounded-lg border font-semibold ${
                watermarks.showMunicipalCrest
                  ? 'bg-rose-600/20 border-rose-500 text-rose-200'
                  : 'bg-slate-950 border-slate-800 text-slate-400'
              }`}
            >
              Erb Plešivec: {watermarks.showMunicipalCrest ? 'ZAP' : 'VYP'}
            </button>
          </div>
          {diskVideoUrl ? (
            <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 space-y-2">
              <p className="text-xs text-slate-300 truncate">Prehrávaný súbor: {diskVideoName}</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={toggleDiskVideoPlay}
                  className="flex-1 py-1.5 px-3 rounded bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold flex items-center justify-center gap-1"
                >
                  {diskVideoPlaying ? <Pause size={12} /> : <Play size={12} />}
                  {diskVideoPlaying ? 'Pozastaviť video' : 'Prehrať video'}
                </button>
                <button
                  type="button"
                  onClick={() => setDiskVideoMuted((m) => !m)}
                  className="flex-1 py-1.5 px-3 rounded bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold"
                >
                  Zvuk: {diskVideoMuted ? 'STLMENÝ' : 'ZAPNUTÝ'}
                </button>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400 leading-relaxed">
              Vyberte video súbor z disku v hornej lište pre plynulé prehrávanie a záznam priamo v obraze vysielania.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
