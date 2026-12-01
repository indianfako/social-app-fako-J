import React, { useState, useRef, useCallback } from 'react';
import { Cpu, Play, RotateCcw, Copy, Check, ArrowUpDown, Send } from 'lucide-react';

const RUST_SOURCE = `use std::sync::{Arc, Mutex};
use std::thread;

/// Štruktúra reprezentujúca riadený dátový uzol v rámci AGI.HORIZON systému.
struct DataNode {
    id: u32,
    payload: String,
}

fn main() {
    let shared_data = Arc::new(Mutex::new(Vec::new()));
    let mut handles = vec![];

    for i in 0..5 {
        let data_clone = Arc::clone(&shared_data);
        let handle = thread::spawn(move || {
            let mut data = data_clone.lock().unwrap();
            data.push(DataNode {
                id: i,
                payload: format!("Node_Execution_{}", i),
            });
        });
        handles.push(handle);
    }

    for handle in handles {
        handle.join().unwrap();
    }

    let final_data = shared_data.lock().unwrap();
    for node in final_data.iter() {
        println!("[SYSTEM] Node ID: {} | Payload: {}", node.id, node.payload);
    }
}`;

export default function DataNodeWidget({ onSendOutput }) {
  const [tab, setTab] = useState('runtime');
  const [threadCount, setThreadCount] = useState(5);
  const [sortById, setSortById] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [nodes, setNodes] = useState([]);
  const [logs, setLogs] = useState([]);
  const [copied, setCopied] = useState(false);
  const runTokenRef = useRef(0);

  const runSimulation = useCallback(async () => {
    const token = ++runTokenRef.current;
    setIsRunning(true);
    setNodes([]);
    setLogs([]);

    const sharedData = [];
    let mutexQueue = Promise.resolve();

    const acquireLock = (fn) => {
      const next = mutexQueue.then(fn);
      mutexQueue = next.catch(() => {});
      return next;
    };

    const handles = Array.from({ length: threadCount }, (_, i) => {
      const spawnStart = performance.now();
      const jitterMs = 45 + Math.floor(Math.random() * 140);
      return new Promise((resolve) => {
        setTimeout(() => {
          acquireLock(async () => {
            if (runTokenRef.current !== token) return;
            await new Promise((r) => setTimeout(r, 25));
            if (runTokenRef.current !== token) return;
            const elapsedMs = Math.round(performance.now() - spawnStart);
            const node = {
              id: i,
              payload: `Node_Execution_${i}`,
              elapsedMs,
            };
            sharedData.push(node);
            setNodes([...sharedData]);
          }).then(resolve);
        }, jitterMs);
      });
    });

    await Promise.all(handles);
    if (runTokenRef.current !== token) return;

    const finalData = sortById
      ? [...sharedData].sort((a, b) => a.id - b.id)
      : [...sharedData];

    setNodes(finalData);
    setLogs(finalData.map((node) => `[SYSTEM] Node ID: ${node.id} | Payload: ${node.payload}`));
    setIsRunning(false);
  }, [threadCount, sortById]);

  const handleReset = () => {
    runTokenRef.current += 1;
    setIsRunning(false);
    setNodes([]);
    setLogs([]);
  };

  const handleToggleSort = () => {
    const nextSort = !sortById;
    setSortById(nextSort);
    if (nodes.length > 0 && !isRunning) {
      const nextNodes = nextSort
        ? [...nodes].sort((a, b) => a.id - b.id)
        : nodes;
      setNodes(nextNodes);
      setLogs(nextNodes.map((n) => `[SYSTEM] Node ID: ${n.id} | Payload: ${n.payload}`));
    }
  };

  const handleCopyRust = async () => {
    try {
      await navigator.clipboard.writeText(RUST_SOURCE);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors in restricted frames
    }
  };

  return (
    <section className="bg-slate-900/50 backdrop-blur-sm border border-cyan-900/60 rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-xs font-semibold text-slate-100 flex items-center gap-2 whitespace-nowrap">
            <Cpu size={14} className="text-cyan-400 shrink-0" />
            DataNode Monitor
          </h3>
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-0.5 tabular-nums">
            <span>{threadCount} vlákien</span>
            <span aria-hidden="true">·</span>
            <span>Arc&lt;Mutex&gt;</span>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-slate-950/80 p-0.5 rounded-lg border border-slate-800 shrink-0">
          <button
            type="button"
            onClick={() => setTab('runtime')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
              tab === 'runtime'
                ? 'bg-cyan-600 text-slate-950 font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Výkon
          </button>
          <button
            type="button"
            onClick={() => setTab('rust')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
              tab === 'rust'
                ? 'bg-cyan-600 text-slate-950 font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Rust
          </button>
        </div>
      </div>

      {tab === 'runtime' ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1">
              {[3, 5, 8].map((count) => (
                <button
                  key={count}
                  type="button"
                  disabled={isRunning}
                  onClick={() => setThreadCount(count)}
                  className={`px-2 py-1 rounded text-[11px] font-mono tabular-nums transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 ${
                    threadCount === count
                      ? 'bg-slate-800 text-cyan-300 border border-cyan-800/70'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {count}x
                </button>
              ))}
              <button
                type="button"
                onClick={handleToggleSort}
                title="Zoradiť podľa ID"
                className={`px-2 py-1 rounded text-[11px] flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 border ${
                  sortById
                    ? 'bg-slate-800 text-cyan-300 border-cyan-800/70'
                    : 'text-slate-400 hover:text-slate-200 border-transparent'
                }`}
              >
                <ArrowUpDown size={11} />
                Zoradiť
              </button>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {nodes.length > 0 && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="p-1.5 rounded-lg border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 transition-colors"
                  title="Vynulovať"
                >
                  <RotateCcw size={12} />
                </button>
              )}
              <button
                type="button"
                onClick={runSimulation}
                disabled={isRunning}
                className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-slate-950 text-[11px] font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              >
                <Play size={11} />
                {isRunning ? 'Prebieha...' : 'Spustiť'}
              </button>
            </div>
          </div>

          {nodes.length === 0 && !isRunning ? (
            <div className="border-t border-slate-800/80 pt-3 text-[11px] text-slate-400 leading-relaxed">
              Spusti paralelné vlákna na zápis štruktúr <span className="text-slate-200 font-mono">DataNode</span> do zdieľaného Mutex úložiska.
            </div>
          ) : (
            <div className="border-t border-slate-800/80 pt-2 space-y-2">
              <div className="divide-y divide-slate-800/70 max-h-40 overflow-y-auto pr-1">
                {nodes.map((node) => (
                  <div
                    key={node.id}
                    className="py-1.5 flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums"
                  >
                    <span className="text-slate-200 truncate">
                      #{node.id} · {node.payload}
                    </span>
                    <span className="text-emerald-400 shrink-0">{node.elapsedMs} ms</span>
                  </div>
                ))}
              </div>

              {logs.length > 0 && (
                <div className="border-t border-slate-800/80 pt-2 space-y-2">
                  <div className="bg-black/60 rounded-lg p-2 max-h-28 overflow-y-auto font-mono text-[10px] text-cyan-300/90 space-y-0.5 leading-relaxed">
                    {logs.map((line, idx) => (
                      <div key={idx} className="truncate">{line}</div>
                    ))}
                  </div>
                  {onSendOutput && (
                    <button
                      type="button"
                      onClick={() => onSendOutput(`Analyzuj výstup DataNode:\n${logs.join('\n')}`)}
                      className="w-full py-1.5 px-3 rounded-lg border border-cyan-900/70 text-cyan-300 hover:bg-cyan-950/40 text-[11px] font-medium flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                    >
                      <Send size={11} />
                      Vložiť výstup do chatu
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>src/main.rs</span>
            <button
              type="button"
              onClick={handleCopyRust}
              className="flex items-center gap-1 text-cyan-400 hover:text-cyan-300 transition-colors whitespace-nowrap"
            >
              {copied ? <Check size={12} /> : <Copy size={12} />}
              {copied ? 'Skopírované' : 'Kopírovať'}
            </button>
          </div>
          <pre className="bg-black/70 border border-slate-800 rounded-lg p-2.5 text-[10px] text-slate-300 font-mono overflow-x-auto max-h-56 leading-relaxed">
            <code>{RUST_SOURCE}</code>
          </pre>
        </div>
      )}
    </section>
  );
}
