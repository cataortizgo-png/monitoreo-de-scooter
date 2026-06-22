import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Eye, Shield, Sparkles, Radio, Cpu, RefreshCw, AlertTriangle, ShieldCheck, Zap, Maximize2, Video } from 'lucide-react';

interface SimulatedCamera {
  id: string;
  name: string;
  commune: string;
  speedRange: [number, number]; // [min, max]
  gridCoords: string;
  angle: number;
}

export default function LiveMonitorSection() {
  const [santiagoTime, setSantiagoTime] = useState<string>('');
  const [frameCounter, setFrameCounter] = useState<number>(100);
  const [speeds, setSpeeds] = useState<Record<string, number>>({
    'prov-norte': 18,
    'stgo-centro': 29,
    'las-condes': 14,
    'nunoa-centro': 21,
  });
  
  // Real-time jittering of detected scooter speeds to simulate dynamic live recognition
  useEffect(() => {
    const interval = setInterval(() => {
      setSpeeds(prev => {
        const next = { ...prev };
        Object.keys(next).forEach(key => {
          let change = Math.floor(Math.random() * 7) - 3; // -3 to +3
          
          // Speed limits/ranges depending on exact municipal zones
          let min = 5;
          let max = 35;
          if (key === 'stgo-centro') { min = 12; max = 38; } // often fast
          if (key === 'las-condes') { min = 8; max = 28; }
          if (key === 'prov-norte') { min = 10; max = 26; }
          if (key === 'nunoa-centro') { min = 6; max = 24; }

          let newVal = prev[key] + change;
          if (newVal < min) newVal = min;
          if (newVal > max) newVal = max;
          next[key] = newVal;
        });
        return next;
      });
      
      setFrameCounter(f => (f + 1) % 1000);
    }, 900);

    return () => clearInterval(interval);
  }, []);

  // Sync fine timestamp counter
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      // Hour, minute, second plus simulated sub-milliseconds frame indexing for full hacker/surveillance center vibe
      const hms = now.toLocaleTimeString('es-CL', { hour12: false });
      const ms = Math.floor(Math.random() * 90 + 10);
      setSantiagoTime(`${hms}.${ms}`);
    }, 150);

    return () => clearInterval(interval);
  }, []);

  // Standard cameras configuration requested
  const cameras: SimulatedCamera[] = [
    {
      id: 'prov-norte',
      name: 'Cámara Providencia Norte',
      commune: 'Providencia',
      speedRange: [10, 26],
      gridCoords: '33.4253° S, 70.6135° W',
      angle: 42,
    },
    {
      id: 'stgo-centro',
      name: 'Cámara Santiago Centro',
      commune: 'Santiago Centro',
      speedRange: [12, 38],
      gridCoords: '33.4489° S, 70.6693° W',
      angle: 118,
    },
    {
      id: 'las-condes',
      name: 'Cámara Las Condes',
      commune: 'Las Condes',
      speedRange: [8, 28],
      gridCoords: '33.4121° S, 70.5694° W',
      angle: 85,
    },
    {
      id: 'nunoa-centro',
      name: 'Cámara Ñuñoa Centro',
      commune: 'Ñuñoa',
      speedRange: [6, 24],
      gridCoords: '33.4569° S, 70.6033° W',
      angle: 210,
    },
  ];

  // Helper function to return visual state depending on current live speed
  // Verde = normal (<= 20)
  // Amarillo = advertencia (20-25)
  // Rojo = exceso de velocidad (> 25)
  const getSpeedClassification = (speed: number) => {
    if (speed > 25) {
      return {
        label: 'EXCESO VELOCIDAD DETECTANTE',
        color: 'text-rose-500',
        bg: 'bg-rose-500/10 border-rose-500/30',
        dot: 'bg-rose-500',
        badge: 'bg-rose-500 text-white',
        border: 'border-rose-500/40 shadow-[0_0_15px_rgba(239,68,68,0.15)]',
        accentBg: '#EF4444',
      };
    } else if (speed > 20) {
      return {
        label: 'ALERTA PREVENTIVA TRÁNSITO',
        color: 'text-amber-500',
        bg: 'bg-amber-500/10 border-amber-500/30',
        dot: 'bg-amber-500',
        badge: 'bg-amber-500 text-slate-950',
        border: 'border-amber-500/30 shadow-[0_0_10px_rgba(245,158,11,0.1)]',
        accentBg: '#F59E0B',
      };
    } else {
      return {
        label: 'TRÁNSITO CONTROLADO',
        color: 'text-emerald-500',
        bg: 'bg-emerald-500/10 border-emerald-500/30',
        dot: 'bg-emerald-500',
        badge: 'bg-emerald-500 text-white',
        border: 'border-emerald-500/20',
        accentBg: '#10B981',
      };
    }
  };

  return (
    <div id="live-monitor-section" className="glass-panel p-6 rounded-[32px] flex flex-col relative overflow-hidden w-full h-full shadow-[0_20px_45px_-15px_rgba(36,49,104,0.06)] border border-white/60">
      {/* Sci-fi radar ring overlay decorations */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-[#A8A3F6]/5 to-transparent rounded-full border border-[#A8A3F6]/10 pointer-events-none" />
      <div className="absolute top-10 right-10 w-60 h-60 bg-gradient-to-br from-[#FADCE4]/5 to-transparent rounded-full border border-[#FADCE4]/10 pointer-events-none" />

      {/* Header telemetry info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 z-10">
        <div>
          <span className="text-[9px] font-mono font-black text-[#243168]/50 uppercase tracking-widest flex items-center gap-1.5 animate-pulse">
            <Radio className="w-3.5 h-3.5 text-rose-500" />
            CENTRAL DE VIGILANCIA FUTURISTA SANTIAGO
          </span>
          <h2 className="text-2xl font-black text-[#243168] mt-0.5 tracking-tight flex items-center gap-2">
            Monitoreo en Vivo IA
            <span className="bg-rose-500 text-white text-[9px] uppercase font-black font-mono px-2 py-0.5 rounded-lg animate-pulse shadow-sm">
              LIVE MATRIX
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-1 font-semibold">
            Canales binarios automáticos decodificando flujo, posiciones vectoriales y calibración de micromovilidad en tiempo real.
          </p>
        </div>

        {/* Global center controller info */}
        <div className="flex items-center gap-3 bg-white/70 backdrop-blur-md p-3 rounded-2xl border border-white/80 shadow-xs">
          <div className="w-8 h-8 rounded-xl bg-[#243168] flex items-center justify-center font-mono text-[#D7E0AB] text-[10px] font-black border border-white/20">
            FPS
          </div>
          <div className="text-left font-mono">
            <div className="text-[9px] text-[#243168]/50 font-black uppercase leading-none">FRAME BUFFER</div>
            <div className="text-xs font-black text-[#243168] mt-1">30.00 FPS • AUTO_SYNC</div>
          </div>
        </div>
      </div>

      {/* 4 Large simulated surveillance feeds */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 z-10">
        {cameras.map((cam, idx) => {
          const currentSpeed = speeds[cam.id] || 15;
          const status = getSpeedClassification(currentSpeed);
          
          // Generate customized sci-fi element offsets based on tick frames
          const lineY = (frameCounter * 1.5 + idx * 80) % 100;
          const boxX = 30 + Math.sin(frameCounter / 10 + idx) * 20;
          const boxY = 40 + Math.cos(frameCounter / 8 + idx) * 15;
          
          return (
            <motion.div
              key={cam.id}
              initial={{ opacity: 0, scale: 0.98, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
              className={`p-5 rounded-[28px] flex flex-col bg-white/40 border backdrop-blur-xl transition-all duration-300 relative overflow-hidden shadow-sm hover:shadow-md border-white/60`}
            >
              {/* Sci-fi Scanlines layer overlay covering the stream screen */}
              <div className="absolute inset-0 bg-[linear-gradient(rgba(18,24,38,0)_95%,rgba(0,0,0,0.3)_95%)] bg-[size:100%_4px] opacity-10 pointer-events-none z-10" />

              {/* Feed Header info bar */}
              <div className="flex justify-between items-center mb-3 z-10">
                <div className="flex items-center gap-2">
                  <span className="flex h-2.5 w-2.5 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span>
                  </span>
                  <span className="text-[9px] font-mono text-rose-500 font-black uppercase tracking-widest bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                    LIVE FEED
                  </span>
                  <span className="text-[9px] font-mono text-slate-400 font-semibold tracking-wider">
                    {cam.gridCoords}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-[9px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-black flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    ONLINE
                  </span>
                  <Maximize2 className="w-3.5 h-3.5 text-[#243168]/50 hover:text-[#243168] cursor-pointer transition-colors" />
                </div>
              </div>

              {/* Central Premium Stream Screen Vector Design */}
              <div className="relative aspect-video w-full rounded-2xl bg-[#243168] border border-[#243168]/10 overflow-hidden flex flex-col items-center justify-center text-center shadow-lg">
                {/* Advanced futuristic radar display blueprint layer */}
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_transparent_50%,_rgba(36,49,104,0.3))] z-5 pointer-events-none" />
                <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none" />
                
                {/* Radar sweep line */}
                <div 
                  className="absolute left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-[#A8A3F6]/30 to-transparent pointer-events-none z-1"
                  style={{ top: `${lineY}%` }}
                />

                {/* Scope visual center crosshairs */}
                <div className="absolute w-12 h-12 border border-white/10 rounded-full flex items-center justify-center">
                  <div className="w-1.5 h-1.5 bg-white/20 rounded-full" />
                </div>
                {/* HUD Corners */}
                <div className="absolute top-2 left-2 w-3.5 h-3.5 border-t-2 border-l-2 border-white/20" />
                <div className="absolute top-2 right-2 w-3.5 h-3.5 border-t-2 border-r-2 border-white/20" />
                <div className="absolute bottom-2 left-2 w-3.5 h-3.5 border-b-2 border-l-2 border-white/20" />
                <div className="absolute bottom-2 right-2 w-3.5 h-3.5 border-b-2 border-r-2 border-white/20" />

                {/* Real-time moving simulated target scooter tracking frame */}
                <div
                  className="absolute border border-dashed p-1 flex flex-col transition-all duration-300 z-10"
                  style={{
                    left: `${boxX}%`,
                    top: `${boxY}%`,
                    borderColor: status.accentBg,
                  }}
                >
                  <div className="w-8 h-8 rounded border" style={{ borderColor: status.accentBg }}>
                    <div className="w-1.5 h-1.5 rounded-full bg-white absolute -top-0.5 -left-0.5" />
                  </div>
                  <span className="text-[6px] font-mono text-white px-1 mt-0.5 rounded font-black shadow-xs" style={{ backgroundColor: status.accentBg }}>
                    STGO-MP-{idx + 104} [{currentSpeed}km/h]
                  </span>
                </div>

                {/* Sub-coordinates live telemetry logs printing */}
                <div className="absolute top-3 left-3 flex flex-col gap-0.5 font-mono text-[7px] text-white/40 text-left pointer-events-none">
                  <div>CAM_ID: {cam.id.toUpperCase()}</div>
                  <div>DEG_ANGLE: {cam.angle}°</div>
                  <div>MATRIX_LOCK: OK</div>
                </div>

                <div className="absolute top-3 right-3 text-right font-mono text-[7px] text-white/40 pointer-events-none">
                  <div>SYS_LANCER: v3.11</div>
                  <div>AZIMUTH: +{12.4 + idx * 4.2}°</div>
                </div>

                {/* Big Futuristic Central Icon with status */}
                <div className="z-10 flex flex-col items-center gap-1 opacity-60 group-hover:opacity-100 transition-opacity pointer-events-none">
                  <Video className="w-10 h-10 text-white/30 mb-1" />
                  <span className="text-[11px] font-mono font-black text-white/60 tracking-wider uppercase">
                    CANAL ÓPTICO {idx + 1} INTELIGENTE
                  </span>
                  <span className="text-[8px] font-mono text-white/40 font-semibold">
                    DIAGNOSTIC_PING: 14ms • BUFFER_BURST_MODE
                  </span>
                </div>

                {/* Mini watermark logo */}
                <div className="absolute bottom-3 left-3 text-left font-mono text-[8px] text-white/30 uppercase pointer-events-none">
                  📡 Santiago Municipal Security Hub
                </div>

                {/* Realtime flashing warning notification frame overlay */}
                {currentSpeed > 25 && (
                  <div className="absolute inset-0 border border-rose-500/40 bg-rose-500/[0.03] animate-ping pointer-events-none" />
                )}
              </div>

              {/* Feed Metadata and Metrics */}
              <div className="mt-4 grid grid-cols-3 gap-3 border-t border-[#243168]/10 pt-3">
                
                {/* 1. Camera Name/Location */}
                <div className="col-span-1">
                  <div className="text-[8px] font-mono text-[#243168]/45 uppercase font-black">CÁMARA / UBICACIÓN</div>
                  <div className="text-xs font-black text-[#243168] mt-1 truncate">{cam.name}</div>
                  <p className="text-[10px] text-[#243168]/60 font-semibold mt-0.5">{cam.commune}, Santiago</p>
                </div>

                {/* 2. Detected Speed & Flag */}
                <div className="text-center bg-white/60 border border-white/80 rounded-2xl p-2 shadow-xs">
                  <div className="text-[8px] font-mono text-[#243168]/45 uppercase font-black">VELOCIDAD CONSOLE</div>
                  <div className={`text-sm font-mono font-black mt-0.5 ${status.color}`}>
                    {currentSpeed} km/h
                  </div>
                  <span className="text-[7px] font-mono text-slate-400 font-semibold">Promedio</span>
                </div>

                {/* 3. Local Santiago timestamp with millisecond level tracking */}
                <div className="text-right">
                  <div className="text-[8px] font-mono text-[#243168]/45 uppercase font-black">TIMESTAMP</div>
                  <div className="text-xs font-mono font-black text-[#A8A3F6] mt-1.5">
                    {santiagoTime || '17:28:44.22'} 
                  </div>
                  <span className="text-[7px] font-mono text-slate-400 font-semibold">MONITOR_UTC</span>
                </div>

              </div>

              {/* Bottom alert diagnostics message bar depending on active velocity */}
              <div className={`mt-3 px-3 py-1.5 rounded-xl border font-mono text-[9px] flex items-center justify-between transition-colors ${status.bg}`}>
                <div className="flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${status.dot} animate-pulse`} />
                  <span className="text-[#243168] font-black">{status.label}</span>
                </div>
                <span className="text-slate-400 text-[8px] font-bold uppercase tracking-wider">
                  ALERT_FEED_ONLINE_OK
                </span>
              </div>

            </motion.div>
          );
        })}
      </div>
      
      {/* Footer System Calibration diagnostics info */}
      <div className="mt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-mono text-slate-400 border-t border-[#243168]/15 pt-4 z-10">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-[#A8A3F6] animate-spin-slow" />
          <span className="font-semibold text-slate-500">Red neuronal calibrando vectores ópticos cada 900ms</span>
        </div>
        <div>
          <span className="font-bold text-slate-400">Licencia IA: CL-MUN-2026-X1148 • SANTIAGO CHILE</span>
        </div>
      </div>
    </div>
  );
}
