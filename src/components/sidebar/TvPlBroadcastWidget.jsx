import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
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
  Send,
  Volume2,
  Play,
  Pause,
  FileText,
  Sparkles,
  ExternalLink,
  Video,
  Upload,
} from 'lucide-react';
import {
  DEFAULT_OZ_SESSION,
  DEFAULT_RESPONDENT,
  DEFAULT_TICKER_TEXT,
  DEFAULT_WATERMARK_CONFIG,
  OFFICIAL_OZ_AGENDA_2026_11_18,
  PRESET_RESPONDENTS,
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

const TELEPROMPTER_DEFAULT = `Vážení občania a diváci, vitajte pri priamom prenose zo zasadnutia Obecného zastupiteľstva obce Plešivec na TV PL Plešivec SK.

Dnes sledujeme rokovanie 9 poslancov obecného zastupiteľstva, prezentáciu prítomných a priebeh hlasovaní v jednotlivých bodoch programu.`;

export default function TvPlBroadcastWidget({ onSendOutput }) {
  const [tab, setTab] = useState('voting');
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
  const [diskVideoReady, setDiskVideoReady] = useState(false);

  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [latestRecording, setLatestRecording] = useState(null);
  const [voteProtocol, setVoteProtocol] = useState([]);

  // Teleprompter state
  const [prompterPlaying, setPrompterPlaying] = useState(false);
  const [prompterSpeed, setPrompterSpeed] = useState(2);
  const [prompterText, setPrompterText] = useState(TELEPROMPTER_DEFAULT);
  const prompterBoxRef = useRef(null);

  // Canvas & media refs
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

  // Continuous 30 FPS Broadcast Monitor Renderer
  useEffect(() => {
    let animId;
    let tickerOffset = 0;
    let lastTime = performance.now();

    const drawLoop = (now) => {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;
      tickerOffset += dt * 78;

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          renderBroadcastFrame(
            ctx,
            canvas.width,
            canvas.height,
            stateRef.current,
            {
              cameraVideo: cameraVideoRef.current,
              diskVideo: diskVideoRef.current,
            },
            tickerOffset
          );
        }
      }
      animId = requestAnimationFrame(drawLoop);
    };

    animId = requestAnimationFrame(drawLoop);
    return () => cancelAnimationFrame(animId);
  }, []);

  const diskVideoUrlRef = useRef(null);
  diskVideoUrlRef.current = diskVideoUrl;
  const latestRecordingRef = useRef(null);
  latestRecordingRef.current = latestRecording;

  // Cleanup only on component unmount
  useEffect(() => {
    return () => {
      if (cameraStreamRef.current) {
        cameraStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (diskVideoUrlRef.current) {
        URL.revokeObjectURL(diskVideoUrlRef.current);
      }
      if (latestRecordingRef.current?.url) {
        URL.revokeObjectURL(latestRecordingRef.current.url);
      }
      stopCensorshipBeep();
    };
  }, []);

  // Recording timer
  useEffect(() => {
    if (!isRecording) return;
    const timer = setInterval(() => setRecordSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [isRecording]);

  // Teleprompter auto-scroll loop
  useEffect(() => {
    if (!prompterPlaying) return;
    let animId;
    let lastTime = performance.now();

    const tick = (now) => {
      const delta = (now - lastTime) / 1000;
      lastTime = now;
      const el = prompterBoxRef.current;
      if (el) {
        el.scrollTop += prompterSpeed * 24 * delta;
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

  const formatDuration = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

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
    const url = URL.createObjectURL(file);
    setDiskVideoReady(false);
    setDiskVideoPlaying(true);
    setDiskVideoUrl(url);
    setDiskVideoName(file.name);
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

    const canvasStream = canvas.captureStream(30);
    try {
      const audioDest = getBroadcastMasterDestination();
      audioDest.stream.getAudioTracks().forEach((track) => {
        canvasStream.addTrack(track);
      });
    } catch {
      // Video-only recording fallback
    }

    const mimeTypes = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
    const selectedMime = mimeTypes.find((m) => MediaRecorder.isTypeSupported(m)) || 'video/webm';

    recordedChunksRef.current = [];
    const recorder = new MediaRecorder(canvasStream, {
      mimeType: selectedMime,
      videoBitsPerSecond: 3500000,
    });

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) {
        recordedChunksRef.current.push(ev.data);
      }
    };

    recorder.onstop = () => {
      const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
      setLatestRecording((prev) => {
        if (prev?.url) URL.revokeObjectURL(prev.url);
        return {
          url,
          filename: `TVPL_Plesivec_${stamp}.webm`,
          sizeMb: (blob.size / (1024 * 1024)).toFixed(2),
        };
      });
      setIsRecording(false);
    };

    recorderRef.current = recorder;
    setRecordSeconds(0);
    setIsRecording(true);
    recorder.start(500);
  };

  const handleStopRecording = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  };

  const handleSnapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    playCameraShutter(true);
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `TVPL_Plesivec_Snapshot_${Date.now()}.png`;
    a.click();
  };

  const handleFullscreen = () => {
    const el = monitorBoxRef.current || canvasRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
  };

  const downloadTextFile = (filename, content) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const stats = computeOzSessionStats(ozSession);
  const agendaItems =
    ozSession.agendaItems && ozSession.agendaItems.length > 0
      ? ozSession.agendaItems
      : OFFICIAL_OZ_AGENDA_2026_11_18;

  const handleSaveVoteProtocol = () => {
    const record = {
      id: `vote_${Date.now()}`,
      timestamp: new Date().toLocaleTimeString('sk-SK'),
      agendaNumber: ozSession.currentAgendaNumber,
      agendaTitle: ozSession.currentAgendaTitle,
      presentCount: stats.presentCount,
      votedCount: stats.votedCount,
      forCount: stats.forCount,
      againstCount: stats.againstCount,
      abstainCount: stats.abstainCount,
      result: stats.result,
    };
    setVoteProtocol((prev) => [record, ...prev]);
  };

  const handleDownloadProtocol = () => {
    const itemsToExport =
      voteProtocol.length > 0
        ? voteProtocol
        : [
            {
              timestamp: new Date().toLocaleTimeString('sk-SK'),
              agendaNumber: ozSession.currentAgendaNumber,
              agendaTitle: ozSession.currentAgendaTitle,
              presentCount: stats.presentCount,
              votedCount: stats.votedCount,
              forCount: stats.forCount,
              againstCount: stats.againstCount,
              abstainCount: stats.abstainCount,
              result: stats.result,
            },
          ];

    const lines = [
      'OBECNÉ ZASTUPITEĽSTVO PLEŠIVEC — ZÁPISNICA HLASOVANÍ (9 POSLANCOV)',
      `Zasadnutie: ${ozSession.sessionTitle} (${ozSession.sessionDate})`,
      '====================================================================',
      ...itemsToExport
        .slice()
        .reverse()
        .map(
          (r) =>
            `[${r.timestamp}] Bod č. ${r.agendaNumber}: ${r.agendaTitle}\n` +
            `  Prítomní: ${r.presentCount}/9 | Hlasovalo: ${r.votedCount} | ZA: ${r.forCount} | PROTI: ${r.againstCount} | Zdržalo sa: ${r.abstainCount} | Výsledok: ${
              r.result === 'approved'
                ? 'SCHVÁLENÉ'
                : r.result === 'rejected'
                ? 'NESCHVÁLENÉ'
                : 'PREBIEHA'
            }`
        ),
    ].join('\n\n');

    downloadTextFile('OZ_Plesivec_Hlasovania.txt', lines);
  };

  const handleSendSummaryToChat = () => {
    if (!onSendOutput) return;
    const verdict =
      stats.result === 'approved'
        ? 'NÁVRH SCHVÁLENÝ'
        : stats.result === 'rejected'
        ? 'NÁVRH NESCHVÁLENÝ'
        : 'PREBIEHA HLASOVANIE';
    onSendOutput(
      `Spracuj televízny výstup a zápisnicu pre TV PL Plešivec SK:\n` +
        `Bod č. ${ozSession.currentAgendaNumber}: ${ozSession.currentAgendaTitle}\n` +
        `Prítomní: ${stats.presentCount}/9 | Hlasovalo: ${stats.votedCount} | ZA: ${stats.forCount} | PROTI: ${stats.againstCount} | Zdržalo sa: ${stats.abstainCount}\n` +
        `Stav: ${verdict}`
    );
  };

  return (
    <section className="bg-slate-900/50 backdrop-blur-sm border border-rose-900/50 rounded-xl p-3.5 space-y-3">
      {/* Hidden active source elements (not display:none so frames continue decoding) */}
      <video ref={cameraVideoRef} muted playsInline className="w-px h-px opacity-0 pointer-events-none absolute -z-10" />
      <video
        ref={diskVideoRef}
        src={diskVideoUrl || undefined}
        loop
        muted={diskVideoMuted}
        preload="auto"
        controls={false}
        playsInline
        autoPlay
        onCanPlay={() => {
          setDiskVideoReady(true);
          diskVideoRef.current?.play().then(() => setDiskVideoPlaying(true)).catch(() => {});
        }}
        onError={() => setCameraError('Video súbor má nepodporovaný kodek alebo sa nepodarilo načítať.')}
        className="w-px h-px opacity-0 pointer-events-none absolute -z-10"
      />
      <input
        ref={fileInputRef}
        type="file"
        accept="video/*"
        onChange={handleVideoFileChange}
        className="hidden"
      />

      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-8 rounded-md bg-slate-950 border border-slate-800 flex items-center justify-center shrink-0">
            <PlesivecCrestSvg className="w-5 h-6" />
          </div>
          <div className="min-w-0">
            <h3 className="text-xs font-bold text-slate-100 flex items-center gap-1.5 truncate">
              <Tv size={13} className="text-rose-400 shrink-0" />
              TV PL Plešivec SK
            </h3>
            <p className="text-[11px] text-slate-400 tabular-nums truncate">
              Bod {ozSession.currentAgendaNumber} · Prítomní {stats.presentCount}/9 · ZA {stats.forCount}
            </p>
          </div>
        </div>

        <Link
          to="/studio?tab=tvpl"
          title="Otvoriť plnú Broadcast Maticu v Studio PL"
          className="px-2 py-1 rounded-md border border-slate-700 bg-slate-950/80 hover:border-rose-600 text-[11px] text-slate-200 hover:text-white flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors"
        >
          <span>Matica</span>
          <ExternalLink size={11} />
        </Link>
      </div>

      {/* Live 16:9 Program Monitor */}
      <div
        ref={monitorBoxRef}
        className="relative rounded-lg overflow-hidden border border-slate-800 bg-black aspect-video group"
      >
        <canvas
          ref={canvasRef}
          width={1280}
          height={720}
          className="w-full h-full object-contain block"
        />

        {/* Quick Top-Right Monitor Controls */}
        <div className="absolute bottom-2 right-2 flex items-center gap-1 bg-slate-950/85 border border-slate-800 rounded-md p-1">
          {!isRecording ? (
            <button
              type="button"
              onClick={handleStartRecording}
              title="Spustiť záznam obrazu"
              className="px-2 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-bold flex items-center gap-1 whitespace-nowrap"
            >
              <Disc size={10} />
              REC
            </button>
          ) : (
            <button
              type="button"
              onClick={handleStopRecording}
              title="Zastaviť záznam"
              className="px-2 py-1 rounded bg-red-700 hover:bg-red-600 text-white text-[10px] font-bold font-mono tabular-nums flex items-center gap-1 whitespace-nowrap"
            >
              <Square size={9} />
              {formatDuration(recordSeconds)}
            </button>
          )}
          <button
            type="button"
            onClick={handleSnapshot}
            title="Snímka obrazovky PNG"
            className="p-1 rounded hover:bg-slate-800 text-slate-200"
          >
            <Camera size={12} />
          </button>
          <button
            type="button"
            onClick={handleFullscreen}
            title="Celá obrazovka"
            className="p-1 rounded hover:bg-slate-800 text-slate-200"
          >
            <Maximize2 size={12} />
          </button>
        </div>
      </div>

      {latestRecording && (
        <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-emerald-950/40 border border-emerald-800/60 text-[11px]">
          <span className="text-emerald-300 truncate">
            Záznam pripravený ({latestRecording.sizeMb} MB)
          </span>
          <a
            href={latestRecording.url}
            download={latestRecording.filename}
            className="text-emerald-200 hover:text-white font-semibold flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <Download size={11} />
            Stiahnuť .webm
          </a>
        </div>
      )}

      {/* 4 Compact Single-Line Cockpit Tabs */}
      <div className="grid grid-cols-4 gap-1 bg-slate-950/90 p-1 rounded-lg border border-slate-800">
        {[
          { id: 'voting', label: 'Hlasov.' },
          { id: 'titles', label: 'Titulky' },
          { id: 'audio', label: 'Zvuk' },
          { id: 'source', label: 'Zdroj' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`py-1 px-1.5 rounded text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
              tab === item.id
                ? 'bg-rose-600 text-white font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB 1: OZ HLASOVANIE */}
      {tab === 'voting' && (
        <div className="space-y-2.5">
          {/* Overlay Mode Switcher */}
          <div className="grid grid-cols-4 gap-1">
            {[
              { id: 'presentation', label: 'Prezent.', icon: Users, activeClass: 'bg-emerald-600 text-white' },
              { id: 'voting', label: 'Hlasov.', icon: Vote, activeClass: 'bg-rose-600 text-white' },
              { id: 'program', label: 'Program', icon: ListOrdered, activeClass: 'bg-sky-600 text-white' },
              { id: 'hidden', label: 'Skryť', icon: EyeOff, activeClass: 'bg-slate-700 text-white' },
            ].map((m) => {
              const Icon = m.icon;
              const isActive = ozSession.overlayMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setOzSession((prev) => ({ ...prev, overlayMode: m.id }))}
                  className={`py-1.5 px-1 rounded-md text-[10px] font-semibold flex items-center justify-center gap-1 transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? m.activeClass
                      : 'bg-slate-950 border border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <Icon size={11} />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>

          {/* Agenda Selector */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={ozSession.currentAgendaNumber <= 1}
              onClick={() =>
                setOzSession((prev) =>
                  transitionAgendaItem(prev, Math.max(1, prev.currentAgendaNumber - 1))
                )
              }
              className="p-1.5 rounded-md bg-slate-950 border border-slate-800 text-slate-300 hover:text-white disabled:opacity-40 shrink-0"
              title="Predchádzajúci bod"
            >
              <ChevronLeft size={12} />
            </button>
            <select
              value={ozSession.currentAgendaNumber}
              onChange={(e) =>
                setOzSession((prev) => transitionAgendaItem(prev, Number(e.target.value)))
              }
              className="flex-1 min-w-0 bg-slate-950 border border-slate-800 rounded-md px-2 py-1 text-[11px] text-slate-200 focus:outline-none focus:border-rose-500"
            >
              {agendaItems.map((item) => (
                <option key={item.number} value={item.number}>
                  {item.number}. {item.title}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={ozSession.currentAgendaNumber >= agendaItems.length}
              onClick={() =>
                setOzSession((prev) =>
                  transitionAgendaItem(
                    prev,
                    Math.min(agendaItems.length, prev.currentAgendaNumber + 1)
                  )
                )
              }
              className="p-1.5 rounded-md bg-slate-950 border border-slate-800 text-slate-300 hover:text-white disabled:opacity-40 shrink-0"
              title="Nasledujúci bod"
            >
              <ChevronRight size={12} />
            </button>
          </div>

          {/* 5 Tabular Metrics */}
          <div className="grid grid-cols-5 gap-1 text-center font-mono tabular-nums">
            <div className="bg-slate-950 border border-slate-800 rounded p-1">
              <span className="text-[9px] text-slate-400 block">Prít.</span>
              <span className="text-xs font-bold text-sky-400">{stats.presentCount}/9</span>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded p-1">
              <span className="text-[9px] text-slate-400 block">Hlas.</span>
              <span className="text-xs font-bold text-slate-100">{stats.votedCount}</span>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded p-1">
              <span className="text-[9px] text-slate-400 block">ZA</span>
              <span className="text-xs font-bold text-emerald-400">{stats.forCount}</span>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded p-1">
              <span className="text-[9px] text-slate-400 block">PROTI</span>
              <span className="text-xs font-bold text-rose-400">{stats.againstCount}</span>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded p-1">
              <span className="text-[9px] text-slate-400 block">ZDRŽ.</span>
              <span className="text-xs font-bold text-amber-400">{stats.abstainCount}</span>
            </div>
          </div>

          {/* Bulk Controls */}
          <div className="flex items-center justify-between gap-1 text-[10px]">
            <button
              type="button"
              onClick={() => setOzSession((prev) => setAllMembersPresentInSession(prev, true))}
              className="flex-1 py-1 px-1.5 rounded bg-slate-950 border border-slate-800 hover:border-sky-600 text-sky-300 font-medium whitespace-nowrap"
            >
              Všetci prítomní
            </button>
            <button
              type="button"
              onClick={() => setOzSession((prev) => setAllPresentForInSession(prev))}
              className="flex-1 py-1 px-1.5 rounded bg-slate-950 border border-slate-800 hover:border-emerald-600 text-emerald-300 font-medium whitespace-nowrap"
            >
              Všetci ZA
            </button>
            <button
              type="button"
              onClick={() => setOzSession((prev) => resetAllVotesInSession(prev))}
              className="p-1.5 rounded bg-slate-950 border border-slate-800 hover:border-slate-600 text-slate-400 hover:text-white shrink-0"
              title="Vynulovať hlasy"
            >
              <RotateCcw size={11} />
            </button>
          </div>

          {/* 9 Councillors Roll-Call List */}
          <div className="divide-y divide-slate-800/70 bg-slate-950/60 border border-slate-800 rounded-lg max-h-44 overflow-y-auto px-2">
            {ozSession.councillors.map((c) => (
              <div key={c.id} className="py-1.5 flex items-center justify-between gap-1.5 text-[10px]">
                <button
                  type="button"
                  onClick={() => setOzSession((prev) => toggleMemberPresenceInSession(prev, c.id))}
                  className={`flex items-center gap-1.5 min-w-0 text-left ${
                    c.present ? 'text-slate-200' : 'text-slate-500 line-through'
                  }`}
                  title="Prepnúť prítomnosť"
                >
                  <span className="font-mono text-[10px] text-slate-400 shrink-0">#{c.id}</span>
                  <span className="truncate">{c.name}</span>
                </button>
                <div className="flex items-center gap-1 shrink-0">
                  {[
                    { v: 'for', label: 'ZA', active: 'bg-emerald-600 text-white' },
                    { v: 'against', label: 'PR', active: 'bg-rose-600 text-white' },
                    { v: 'abstain', label: 'ZD', active: 'bg-amber-600 text-white' },
                  ].map((btn) => (
                    <button
                      key={btn.v}
                      type="button"
                      disabled={!c.present}
                      onClick={() =>
                        setOzSession((prev) =>
                          setMemberVoteInSession(prev, c.id, c.vote === btn.v ? 'none' : btn.v)
                        )
                      }
                      className={`px-1.5 py-0.5 rounded font-semibold disabled:opacity-30 whitespace-nowrap ${
                        c.vote === btn.v
                          ? btn.active
                          : 'bg-slate-900 text-slate-400 hover:text-white'
                      }`}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Protocol & Send to Chat */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleSaveVoteProtocol}
              className="flex-1 py-1.5 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-medium flex items-center justify-center gap-1 whitespace-nowrap"
            >
              <FileText size={11} />
              Uložiť ({voteProtocol.length})
            </button>
            <button
              type="button"
              onClick={handleDownloadProtocol}
              title="Stiahnuť zápisnicu .txt"
              className="py-1.5 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-medium flex items-center gap-1 whitespace-nowrap"
            >
              <Download size={11} />
              .txt
            </button>
            {onSendOutput && (
              <button
                type="button"
                onClick={handleSendSummaryToChat}
                className="py-1.5 px-2.5 rounded-lg border border-rose-800/70 text-rose-300 hover:bg-rose-950/40 text-[11px] font-medium flex items-center gap-1 whitespace-nowrap"
                title="Odoslať výsledok hlasovania do AI chatu"
              >
                <Send size={11} />
                Do chatu
              </button>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: TITULKY & TICKER */}
      {tab === 'titles' && (
        <div className="space-y-2.5 text-[11px]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-300 font-semibold">Titulok respondenta</span>
            <button
              type="button"
              onClick={() => setRespondent((prev) => ({ ...prev, active: !prev.active }))}
              className={`px-2 py-0.5 rounded text-[10px] font-semibold whitespace-nowrap ${
                respondent.active ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-400'
              }`}
            >
              {respondent.active ? 'Zobrazený' : 'Skrytý'}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1">
            {PRESET_RESPONDENTS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() =>
                  setRespondent((prev) => ({ ...prev, ...preset.data, active: true }))
                }
                className="py-1 px-2 rounded bg-slate-950 border border-slate-800 hover:border-rose-500 text-slate-300 hover:text-white text-[10px] truncate text-left"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="space-y-1.5">
            <input
              type="text"
              value={respondent.name}
              onChange={(e) => setRespondent((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="Meno respondenta"
              className="w-full bg-slate-950 border border-slate-800 rounded-md px-2.5 py-1.5 text-[11px] text-white focus:outline-none focus:border-rose-500"
            />
            <input
              type="text"
              value={respondent.role}
              onChange={(e) => setRespondent((prev) => ({ ...prev, role: e.target.value }))}
              placeholder="Funkcia / rola"
              className="w-full bg-slate-950 border border-slate-800 rounded-md px-2.5 py-1.5 text-[11px] text-slate-200 focus:outline-none focus:border-rose-500"
            />
            <input
              type="text"
              value={respondent.topic}
              onChange={(e) => setRespondent((prev) => ({ ...prev, topic: e.target.value }))}
              placeholder="Téma vstupu"
              className="w-full bg-slate-950 border border-slate-800 rounded-md px-2.5 py-1.5 text-[11px] text-slate-200 focus:outline-none focus:border-rose-500"
            />
          </div>

          <div className="border-t border-slate-800 pt-2 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-300 font-semibold">Bežiaca lišta správ</span>
              <div className="flex items-center gap-1">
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
                  className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-sky-300 text-[10px] font-medium whitespace-nowrap"
                >
                  Program OZ
                </button>
                <button
                  type="button"
                  onClick={() => setShowTicker((prev) => !prev)}
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold whitespace-nowrap ${
                    showTicker ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {showTicker ? 'Zapnutá' : 'Vypnutá'}
                </button>
              </div>
            </div>
            <textarea
              rows={2}
              value={tickerText}
              onChange={(e) => setTickerText(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-md p-2 text-[10px] text-slate-200 focus:outline-none focus:border-rose-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-1.5 border-t border-slate-800 pt-2">
            <button
              type="button"
              onClick={() =>
                setWatermarks((prev) => ({ ...prev, showTvLogo: !prev.showTvLogo }))
              }
              className={`py-1 px-2 rounded text-[10px] font-semibold border ${
                watermarks.showTvLogo
                  ? 'bg-rose-950/40 border-rose-700 text-rose-200'
                  : 'bg-slate-950 border-slate-800 text-slate-400'
              }`}
            >
              Logo TV PL: {watermarks.showTvLogo ? 'ÁNO' : 'NIE'}
            </button>
            <button
              type="button"
              onClick={() =>
                setWatermarks((prev) => ({
                  ...prev,
                  showMunicipalCrest: !prev.showMunicipalCrest,
                }))
              }
              className={`py-1 px-2 rounded text-[10px] font-semibold border ${
                watermarks.showMunicipalCrest
                  ? 'bg-rose-950/40 border-rose-700 text-rose-200'
                  : 'bg-slate-950 border-slate-800 text-slate-400'
              }`}
            >
              Erb Plešivec: {watermarks.showMunicipalCrest ? 'ÁNO' : 'NIE'}
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: ZVUK & PROMPTER */}
      {tab === 'audio' && (
        <div className="space-y-2.5 text-[11px]">
          <div className="flex items-center gap-1.5 text-slate-300 font-semibold">
            <Volume2 size={12} className="text-rose-400" />
            <span>Zvuková réžia (Web Audio)</span>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => playNewsFanfare(true)}
              className="py-1.5 px-2 rounded bg-slate-950 border border-slate-800 hover:border-rose-500 text-slate-200 text-[10px] font-medium text-left truncate"
            >
              Fanfára správ
            </button>
            <button
              type="button"
              onClick={() => playBreakingNewsAlert(true)}
              className="py-1.5 px-2 rounded bg-slate-950 border border-slate-800 hover:border-rose-500 text-slate-200 text-[10px] font-medium text-left truncate"
            >
              Mimoriadna správa
            </button>
            <button
              type="button"
              onClick={() => playInterviewJingle(true)}
              className="py-1.5 px-2 rounded bg-slate-950 border border-slate-800 hover:border-rose-500 text-slate-200 text-[10px] font-medium text-left truncate"
            >
              Prechod rozhovoru
            </button>
            <button
              type="button"
              onClick={() => playRomaniTheme(true)}
              className="py-1.5 px-2 rounded bg-slate-950 border border-slate-800 hover:border-rose-500 text-slate-200 text-[10px] font-medium text-left truncate"
            >
              Rómsky motív TV PL
            </button>
            <button
              type="button"
              onClick={() => playTvGong(true)}
              className="py-1.5 px-2 rounded bg-slate-950 border border-slate-800 hover:border-rose-500 text-slate-200 text-[10px] font-medium text-left truncate"
            >
              Záverečný gong
            </button>
            <button
              type="button"
              onClick={play1KhzCalibrationTone}
              className="py-1.5 px-2 rounded bg-slate-950 border border-slate-800 hover:border-sky-500 text-sky-300 text-[10px] font-medium text-left truncate"
            >
              1000 Hz kalibrácia
            </button>
          </div>

          <button
            type="button"
            onMouseDown={startCensorshipBeep}
            onMouseUp={stopCensorshipBeep}
            onMouseLeave={stopCensorshipBeep}
            onTouchStart={startCensorshipBeep}
            onTouchEnd={stopCensorshipBeep}
            className="w-full py-1.5 px-2 rounded bg-amber-950/40 border border-amber-700/60 hover:bg-amber-900/50 text-amber-200 text-[10px] font-bold flex items-center justify-center gap-1.5 select-none"
          >
            <Sparkles size={11} />
            Držať pre PÍP cenzúru (1000 Hz)
          </button>

          {/* Compact Teleprompter */}
          <div className="border-t border-slate-800 pt-2 space-y-1.5">
            <div className="flex items-center justify-between gap-1">
              <span className="text-slate-300 font-semibold">Teleprompter</span>
              <div className="flex items-center gap-1">
                <select
                  value={prompterSpeed}
                  onChange={(e) => setPrompterSpeed(Number(e.target.value))}
                  className="bg-slate-950 border border-slate-800 rounded px-1.5 py-0.5 text-[10px] text-slate-200"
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
                  className="p-1 rounded bg-slate-950 border border-slate-800 text-slate-300 hover:text-white"
                  title="Na začiatok"
                >
                  <RotateCcw size={10} />
                </button>
                <button
                  type="button"
                  onClick={() => setPrompterPlaying((p) => !p)}
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold flex items-center gap-1 ${
                    prompterPlaying ? 'bg-amber-600 text-white' : 'bg-emerald-600 text-white'
                  }`}
                >
                  {prompterPlaying ? <Pause size={10} /> : <Play size={10} />}
                  {prompterPlaying ? 'Stop' : 'Posuv'}
                </button>
              </div>
            </div>

            <div
              ref={prompterBoxRef}
              className="h-24 overflow-y-auto bg-black border border-slate-800 rounded-md p-2 text-xs text-slate-100 leading-relaxed whitespace-pre-wrap"
            >
              {prompterText}
            </div>

            <textarea
              rows={2}
              value={prompterText}
              onChange={(e) => setPrompterText(e.target.value)}
              placeholder="Text pre moderátora..."
              className="w-full bg-slate-950 border border-slate-800 rounded-md p-1.5 text-[10px] text-slate-300 focus:outline-none focus:border-rose-500"
            />
          </div>
        </div>
      )}

      {/* TAB 4: ZDROJ & EXPORT */}
      {tab === 'source' && (
        <div className="space-y-2.5 text-[11px]">
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setSource('studio')}
              className={`py-1.5 px-2 rounded border text-[10px] font-semibold ${
                source === 'studio'
                  ? 'bg-rose-600 border-rose-500 text-white'
                  : 'bg-slate-950 border-slate-800 text-slate-300'
              }`}
            >
              Virtuálne štúdio
            </button>
            <button
              type="button"
              onClick={() => activateCamera('user')}
              className={`py-1.5 px-2 rounded border text-[10px] font-semibold flex items-center justify-center gap-1 ${
                source === 'camera'
                  ? 'bg-rose-600 border-rose-500 text-white'
                  : 'bg-slate-950 border-slate-800 text-slate-300'
              }`}
            >
              <Video size={11} />
              Živá kamera
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`py-1.5 px-2 rounded border text-[10px] font-semibold flex items-center justify-center gap-1 ${
                source === 'disk_video'
                  ? 'bg-rose-600 border-rose-500 text-white'
                  : 'bg-slate-950 border-slate-800 text-slate-300'
              }`}
            >
              <Upload size={11} />
              Video zo súboru
            </button>
            <button
              type="button"
              onClick={() => setSource('testpattern')}
              className={`py-1.5 px-2 rounded border text-[10px] font-semibold ${
                source === 'testpattern'
                  ? 'bg-rose-600 border-rose-500 text-white'
                  : 'bg-slate-950 border-slate-800 text-slate-300'
              }`}
            >
              SMPTE obrazec
            </button>
          </div>

          {source === 'camera' && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => activateCamera('environment')}
                className="flex-1 py-1 px-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-[10px]"
              >
                Zadná kamera
              </button>
              <button
                type="button"
                onClick={() => setMirrorSelfie((m) => !m)}
                className="flex-1 py-1 px-2 rounded bg-slate-950 border border-slate-800 text-slate-300 text-[10px]"
              >
                Zrkadliť: {mirrorSelfie ? 'ÁNO' : 'NIE'}
              </button>
            </div>
          )}

          {diskVideoName && (
            <div className="bg-slate-950 border border-slate-800 rounded-lg p-2 space-y-1.5">
              <p className="text-[10px] text-slate-300 truncate">
                Súbor: {diskVideoName} {!diskVideoReady && source === 'disk_video' ? '· Načítavam...' : ''}
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={toggleDiskVideoPlay}
                  className="flex-1 py-1 px-2 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-[10px] flex items-center justify-center gap-1"
                >
                  {diskVideoPlaying ? <Pause size={10} /> : <Play size={10} />}
                  {diskVideoPlaying ? 'Pozastaviť' : 'Prehrať'}
                </button>
                <button
                  type="button"
                  onClick={() => setDiskVideoMuted((m) => !m)}
                  className="flex-1 py-1 px-2 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-[10px]"
                >
                  Zvuk: {diskVideoMuted ? 'STLMENÝ' : 'ZAPNUTÝ'}
                </button>
              </div>
            </div>
          )}

          {cameraError && (
            <p className="text-[10px] text-rose-400 leading-snug">{cameraError}</p>
          )}
        </div>
      )}
    </section>
  );
}
