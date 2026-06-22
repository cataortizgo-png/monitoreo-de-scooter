import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, RefreshCw, Radio, Play, ShieldAlert, CheckCircle, Flame, Server } from 'lucide-react';
import { CameraFeed } from '../types';

interface CameraSectionProps {
  cameras: CameraFeed[];
  onInspectCamera: (camera: CameraFeed | null) => void;
  selectedCommune: string | null;
}

export default function CameraSection({ cameras, onInspectCamera, selectedCommune }: CameraSectionProps) {
  const [activeCameraId, setActiveCameraId] = useState<string>('cam-1');
  const [isScanning, setIsScanning] = useState(true);
  const [frameTick, setFrameTick] = useState(0);

  // Filter cameras based on selected commune
  const filteredCameras = cameras.filter(
    (c) => !selectedCommune || c.commune === selectedCommune
  );

  // Find currently active camera
  const selectedCamera = cameras.find((c) => c.id === activeCameraId) || cameras[0];

  useEffect(() => {
    // Simulate interactive changing frames or bounding boxes telemetry
    const interval = setInterval(() => {
      setFrameTick((v) => v + 1);
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  // Preset live bounding box coordinates and objects depending on current streamUrl
  const mockDetectionsForCameras: Record<string, Array<{ x: number; y: number; w: number; h: number; label: string; conf: number; ok: boolean }>> = {
    prov_toba: [
      { x: 30, y: 40, w: 60, h: 90, label: 'Lime STGO-LM-041', conf: 99.1, ok: true },
      { x: 120, y: 70, w: 45, h: 75, label: 'Cabify STGO-CB-704', conf: 98.4, ok: false }, // Rider count alert
      { x: 230, y: 35, w: 50, h: 80, label: 'Peatón', conf: 95.0, ok: true }
    ],
    vit_costa: [
      { x: 75, y: 60, w: 50, h: 80, label: 'Lime STGO-LM-005', conf: 98.7, ok: true },
      { x: 190, y: 50, w: 55, h: 85, label: 'Peatón', conf: 92.4, ok: true }
    ],
    lc_isidora: [
      { x: 40, y: 55, w: 45, h: 80, label: 'Whoosh STGO-WH-218', conf: 99.4, ok: true },
      { x: 110, y: 65, w: 50, h: 85, label: 'Lime STGO-LM-388', conf: 96.8, ok: false }, // Helmet missing
      { x: 200, y: 45, w: 40, h: 70, label: 'Ciclista', conf: 97.2, ok: true }
    ],
    nun_plaza: [
      { x: 80, y: 50, w: 50, h: 80, label: 'Whoosh STGO-WH-095', conf: 97.9, ok: true }
    ],
    stgo_baq: [
      { x: 50, y: 60, w: 60, h: 95, label: 'Grin STGO-GR-102', conf: 98.2, ok: false }, // Excessive speed
      { x: 180, y: 40, w: 50, h: 80, label: 'Peatón', conf: 99.0, ok: true }
    ],
    vit_alonso: []
  };

  const currentDetections = mockDetectionsForCameras[selectedCamera.streamUrl] || [];

  return (
    <div id="camera-section" className="glass-panel p-6 rounded-[32px] flex flex-col h-full relative overflow-hidden shadow-[0_20px_45px_-15px_rgba(36,49,104,0.06)] border border-white/60">
      {/* Background soft pink/purple splash */}
      <div className="absolute -top-12 -left-12 w-44 h-44 bg-[#FADCE4]/15 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex justify-between items-center mb-4 z-10">
        <div>
          <span className="text-[9px] font-mono font-black text-[#243168]/50 uppercase tracking-widest flex items-center gap-1.5 animate-pulse">
            <Radio className="w-3.5 h-3.5 text-rose-400" />
            RECONOCIMIENTO ÓPTICO MÓVIL
          </span>
          <h3 className="text-xl font-black text-[#243168] mt-0.5 tracking-tight flex items-center gap-2">
            Cámaras IA Urbanas
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsScanning((v) => !v)}
            className={`px-3 py-1 bg-white/80 border border-white/80 hover:bg-white transition-colors text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-xs ${
              isScanning ? 'text-emerald-700' : 'text-[#243168]/60'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${isScanning ? 'bg-emerald-500 animate-ping' : 'bg-slate-300'}`} />
            {isScanning ? 'Escaneo Activo' : 'Pausado'}
          </button>
        </div>
      </div>

      {/* Main Stream Frame Viewport */}
      <div className="relative aspect-video w-full rounded-2xl bg-slate-900 border border-slate-950 overflow-hidden group shadow-inner">
        {selectedCamera.status === 'connected' ? (
          <>
            {selectedCamera.streamUrl === '/video-feed/' ? (
              <img src="/video-feed/?cam=1" alt="Live webcam" className="absolute inset-0 w-full h-full object-cover" />
            ) : (
            <div className="absolute inset-0 bg-[#243168] flex items-center justify-center opacity-95 transition-all duration-300">
              {/* Retro digital map outline grid representing corner video */}
              <div
                className="absolute inset-0 bg-[radial-gradient(#ffffff0a_1.5px,transparent_1.5px)] [background-size:16px_16px]"
                style={{ opacity: 0.3 }}
              />

              {/* Central premium camera graphics representation */}
              <div className="relative flex flex-col items-center">
                {/* Simulated geometric streets lines under the cameras to emphasize tracking */}
                <div className="absolute w-85 h-32 border-b border-white/[0.04] rotate-12 -translate-y-4 pointer-events-none" />
                <div className="absolute w-85 h-32 border-b border-white/[0.04] -rotate-12 translate-y-4 pointer-events-none" />

                <Camera className="w-14 h-14 text-white/20 mb-2 animate-pulse" />
                <span className="text-xs font-mono text-white/50 tracking-widest uppercase font-black">
                  Feed de Vídeo Analítico ({selectedCamera.commune})
                </span>
                <span className="text-[10px] font-mono text-[#FADCE4]/60 mt-1 font-bold">
                  FPS: 30 • Latencia: ~40ms • Resol.: 1080p
                </span>
              </div>
            </div>
            )}

            {/* Dynamic Bounding Boxes Overlay */}
            {isScanning && (
              <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 320 180">
                {currentDetections.map((d, idx) => {
                  // Simulate minor box shivering to make it look incredibly real
                  const shiverX = (frameTick + idx) % 2 === 0 ? 0.3 : -0.3;
                  const shiverY = (frameTick + idx) % 3 === 0 ? 0.3 : -0.3;

                  return (
                    <g key={`bbox-${idx}`}>
                      {/* Bounding box rect */}
                      <rect
                        x={d.x + shiverX}
                        y={d.y + shiverY}
                        width={d.w}
                        height={d.h}
                        fill="none"
                        stroke={d.ok ? '#D7E0AB' : '#FBC6BE'}
                        strokeWidth="1.5"
                        strokeDasharray={d.ok ? 'none' : '3 1'}
                        className="transition-all duration-300 pointer-events-none"
                      />
                      {/* Corner crop style markings */}
                      <path d={`M ${d.x} ${d.y + 6} L ${d.x} ${d.y} L ${d.x + 6} ${d.y}`} fill="none" stroke={d.ok ? '#9FC280' : '#FBC6BE'} strokeWidth="1.5" />
                      <path d={`M ${d.x + d.w - 6} ${d.y} L ${d.x + d.w} ${d.y} L ${d.x + d.w} ${d.y + 6}`} fill="none" stroke={d.ok ? '#9FC280' : '#FBC6BE'} strokeWidth="1.5" />
                      <path d={`M ${d.x} ${d.y + d.h - 6} L ${d.x} ${d.y + d.h} L ${d.x + 6} ${d.y + d.h}`} fill="none" stroke={d.ok ? '#9FC280' : '#FBC6BE'} strokeWidth="1.5" />
                      <path d={`M ${d.x + d.w - 6} ${d.y + d.h} L ${d.x + d.w} ${d.y + d.h} L ${d.x + d.w} ${d.y + d.h - 6}`} fill="none" stroke={d.ok ? '#9FC280' : '#FBC6BE'} strokeWidth="1.5" />

                      {/* Header Badge */}
                      <rect
                        x={d.x}
                        y={d.y - 11}
                        width={d.w}
                        height="11"
                        fill={d.ok ? 'rgba(143, 179, 112, 0.95)' : 'rgba(251, 198, 190, 0.95)'}
                        rx="1"
                      />
                      <text
                        x={d.x + 3}
                        y={d.y - 3}
                        fill={d.ok ? '#ffffff' : '#243168'}
                        fontSize="6.5"
                        fontWeight="black"
                        fontFamily="monospace"
                      >
                        {d.label} {Math.round(d.conf)}%
                      </text>

                      {/* Alert status dots */}
                      {!d.ok && (
                        <circle cx={d.x + d.w - 6} cy={d.y - 5.5} r="2" fill="#fff" className="animate-ping" />
                      )}
                    </g>
                  );
                })}
              </svg>
            )}

            {/* Premium HUD Overlays */}
            <div className="absolute top-3 left-3 flex flex-col gap-1 pointer-events-none">
              <span className="px-2 py-0.5 bg-rose-500 md:bg-rose-500/80 backdrop-blur-xs text-[10px] font-mono text-white rounded-md flex items-center gap-1.5 font-semibold w-max shadow-md">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                VIVO • STREAM {selectedCamera.id.toUpperCase()}
              </span>
              <span className="px-1.5 py-0.5 bg-slate-900/60 backdrop-blur-xs text-[8px] font-mono text-slate-300 rounded font-medium w-max border border-white/5">
                LOC: {selectedCamera.name}
              </span>
            </div>

            <div className="absolute top-3 right-3 flex items-center gap-2 pointer-events-none">
              <span className="px-2 py-0.5 bg-emerald-500 md:bg-emerald-500/80 backdrop-blur-xs text-[9px] font-mono text-white rounded-md font-bold flex items-center gap-1 shadow-md">
                <CheckCircle className="w-2.5 h-2.5" /> IA ONLINE
              </span>
            </div>

            {/* Bounding box dynamic stats side-bars */}
            <div className="absolute bottom-3 left-3 bg-slate-950/75 backdrop-blur-xs border border-white/[0.08] p-2 rounded-xl text-[9px] font-mono text-slate-300 pointer-events-none max-w-[155px]">
              <div className="text-white font-bold border-b border-white/[0.08] pb-1 mb-1 uppercase flex items-center gap-1">
                <Server className="w-2.5 h-2.5 text-[#D7E0AB]" /> Telemetría
              </div>
              <div className="flex justify-between gap-1">
                <span>Detecciones:</span>
                <span className="font-bold text-[#D7E0AB]">{selectedCamera.scooterCount} m/p</span>
              </div>
              <div className="flex justify-between gap-1">
                <span>Infracciones:</span>
                <span className={`font-bold ${selectedCamera.infractionsCount > 0 ? 'text-[#FBC6BE]' : 'text-slate-400'}`}>
                  {selectedCamera.infractionsCount} hoy
                </span>
              </div>
            </div>

            {/* Scanning line animation */}
            {isScanning && (
              <motion.div
                initial={{ y: '0%' }}
                animate={{ y: '100%' }}
                transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-[#FBC6BE] to-transparent pointer-events-none shadow-[0_0_12px_rgba(251,198,190,0.6)]"
              />
            )}
          </>
        ) : (
          <div className="absolute inset-0 bg-slate-950 flex flex-col items-center justify-center text-center p-4">
            <span className="px-2 py-0.5 bg-red-500 text-[10px] uppercase font-mono text-white rounded mb-2">
              CONEXIÓN PERDIDA
            </span>
            <span className="text-sm font-semibold text-slate-400 mb-1">{selectedCamera.name}</span>
            <p className="text-xs text-slate-600 max-w-sm">
              Hubo un problema de señal con el nodo municipal. Equipo técnico notificado para reinicio físico de receptor óptico.
            </p>
          </div>
        )}
      </div>

      {/* Select Camera Slider/List */}
      <div className="mt-4 flex flex-col gap-2 relative">
        <span className="text-[10px] font-mono text-[#243168]/50 uppercase tracking-wider font-extrabold">
          Seleccionar canal óptico:
        </span>
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar scroll-smooth pr-1">
          {filteredCameras.map((cam) => {
            const isActive = cam.id === activeCameraId;
            return (
              <button
                key={cam.id}
                onClick={() => setActiveCameraId(cam.id)}
                className={`flex-none p-3.5 rounded-2xl text-left transition-all max-w-[175px] border ${
                  isActive
                    ? 'bg-white border-[#A8A3F6]/80 ring-2 ring-[#A8A3F6]/30 shadow-md scale-98'
                    : 'bg-white/40 hover:bg-white/70 border-white/40 shadow-xs'
                }`}
              >
                <div className="flex justify-between items-start gap-1">
                  <span className={`w-1.5 h-1.5 rounded-full mt-1 ${cam.status === 'connected' ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                  <span className="text-[8px] font-mono font-black text-[#243168]/50 uppercase tracking-tight bg-white/50 border border-white/60 px-1 rounded">
                    {cam.commune.split(' ')[0]}
                  </span>
                </div>
                <h4 className="text-[11px] font-black text-[#243168] line-clamp-1 mt-1.5">
                  {cam.name.split(' / ')[0]}
                </h4>
                <p className="text-[9px] text-slate-500 mt-1 flex justify-between gap-2.5">
                  <span className="font-semibold text-slate-400">Scooters: <strong className="text-[#243168]/80">{cam.scooterCount}</strong></span>
                  {cam.infractionsCount > 0 && (
                    <span className="text-rose-500 font-extrabold">⚠️ {cam.infractionsCount}</span>
                  )}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
