import React, { useState } from 'react';
import { motion } from 'motion/react';
import { TrendingUp, Flame, Battery, ShieldAlert, Sparkles, AlertCircle } from 'lucide-react';
import { CommuneMetric } from '../types';

interface AnalyticsChartsProps {
  communes: CommuneMetric[];
  selectedCommune: string | null;
}

export default function AnalyticsCharts({ communes, selectedCommune }: AnalyticsChartsProps) {
  const [hoveredBarIndex, setHoveredBarIndex] = useState<number | null>(null);
  const [selectedDataset, setSelectedDataset] = useState<'flow' | 'infractions'>('flow');

  // Interactive flow curve dataset (Hours: 08:00, 11:00, 14:00, 17:00, 20:00, 23:00)
  const flowRates = {
    flow: [
      { hour: '08:00', val: 780, label: 'Pico Mañana' },
      { hour: '11:00', val: 512, label: 'Mediodía' },
      { hour: '14:00', val: 690, label: 'Eje Almuerzo' },
      { hour: '17:00', val: 980, label: 'Pico Tarde' },
      { hour: '20:00', val: 820, label: 'Salida Cines' },
      { hour: '23:00', val: 340, label: 'Nocturno' }
    ],
    infractions: [
      { hour: '08:00', val: 12, label: 'Casco faltante' },
      { hour: '11:00', val: 24, label: 'Uso de acera' },
      { hour: '14:00', val: 18, label: 'Mal estacionados' },
      { hour: '17:00', val: 41, label: 'Doble pasajero' },
      { hour: '20:00', val: 35, label: 'Exceso velocidad' },
      { hour: '23:00', val: 29, label: 'Geofence violado' }
    ]
  };

  const currentDataset = flowRates[selectedDataset];
  const maxVal = Math.max(...currentDataset.map((d) => d.val));

  // Battery health metric styled with premium pastel tokens
  const batteryStats = [
    { label: 'Óptimo (80-100%)', pct: 64, color: 'bg-[#9FC280]' },
    { label: 'Moderado (20-80%)', pct: 28, color: 'bg-[#A8A3F6]' },
    { label: 'Bajo/Cargando (<20%)', pct: 8, color: 'bg-[#FBC6BE]' }
  ];

  return (
    <div id="analytics-charts" className="glass-panel p-6 rounded-[32px] flex flex-col h-full relative overflow-hidden shadow-[0_20px_45px_-15px_rgba(36,49,104,0.06)] border border-white/60">
      {/* Background decoration */}
      <div className="absolute top-1/2 right-0 w-32 h-32 bg-[#A8A3F6]/10 rounded-full blur-2xl pointer-events-none" />

      {/* Header and selection */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 z-10">
        <div>
          <span className="text-[9px] font-mono font-black text-[#243168]/50 uppercase tracking-widest flex items-center gap-1.5 animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-[#A8A3F6]" />
            MÉTRICAS CONSOLIDADAS • SANTIAGO HOY
          </span>
          <h3 className="text-xl font-black text-[#243168] tracking-tight flex items-center gap-2 mt-0.5">
            Análisis de Desplazamientos
          </h3>
        </div>

        {/* Dataset switches */}
        <div className="flex bg-white/50 backdrop-blur-md p-1 rounded-2xl border border-white/70 self-start sm:self-auto shadow-xs">
          <button
            onClick={() => setSelectedDataset('flow')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all duration-300 ${
              selectedDataset === 'flow' ? 'bg-[#243168] text-white shadow-xs' : 'text-[#243168]/60 hover:text-[#243168]'
            }`}
          >
            Flujo Horario
          </button>
          <button
            onClick={() => setSelectedDataset('infractions')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all duration-300 ${
              selectedDataset === 'infractions' ? 'bg-[#243168] text-white shadow-xs' : 'text-[#243168]/60 hover:text-[#243168]'
            }`}
          >
            Infracciones IA
          </button>
        </div>
      </div>

      {/* 2-Column widgets layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch flex-1">
        
        {/* Custom interactive bar chart representing hourly flow */}
        <div className="col-span-1 xl:col-span-8 flex flex-col justify-between">
          <div className="mb-2">
            <span className="text-xs text-[#243168]/60 font-semibold leading-relaxed">
              {selectedDataset === 'flow' ? 'Monopatines activos circulando en Santiago por bloque horario' : 'Infracciones detectadas automáticamente por cámaras municipales'}
            </span>
          </div>

          {/* Interactive SVG Bar chart - Highly Styled with custom vertical gradients and shadows */}
          <div className="h-44 flex items-end justify-between gap-4 mt-2 px-2 relative">
            {/* Guide line grids */}
            <div className="absolute inset-x-0 bottom-0 h-px bg-white/80" />
            <div className="absolute inset-x-0 bottom-[33%] h-px bg-white/40 border-dashed border-t" />
            <div className="absolute inset-x-0 bottom-[66%] h-px bg-white/40 border-dashed border-t" />
            <div className="absolute inset-x-0 bottom-[99%] h-px bg-white/40 border-dashed border-t" />

            {currentDataset.map((item, index) => {
              const heightPct = (item.val / maxVal) * 100;
              const isFirst = index === 0;
              const isHovered = hoveredBarIndex === index;

              // Dynamic color scheme with elegant gradients (Inspiration: Apple / Nothing OS)
              const barGradient = selectedDataset === 'flow'
                ? 'from-[#A8A3F6] to-[#FADCE4]'
                : 'from-[#FBC6BE] to-[#FADCE4]';

              return (
                <div
                  key={`chart-bar-${index}`}
                  className="flex-1 flex flex-col items-center group cursor-pointer z-10"
                  onMouseEnter={() => setHoveredBarIndex(index)}
                  onMouseLeave={() => setHoveredBarIndex(null)}
                >
                  {/* Floating tooltip */}
                  <div className={`absolute bottom-[90%] left-1/2 -translate-x-1/2 bg-[#243168] text-white rounded-xl px-3 py-1.5 text-[9px] font-mono tracking-wider pointer-events-none border border-white/25 shadow-xl transition-all duration-300 ${isHovered ? 'opacity-100 scale-100' : 'opacity-0 scale-90 translate-y-2'}`}>
                    <div className="font-extrabold text-white">{item.val} {selectedDataset === 'flow' ? 'viajes' : 'infracc.'}</div>
                    <div className="opacity-70 text-[8px] font-semibold">{item.label}</div>
                  </div>

                  {/* Colored column block */}
                  <div className="w-full flex justify-center items-end" style={{ height: '140px' }}>
                    <motion.div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full max-w-[28px] rounded-full bg-gradient-to-t ${barGradient} transition-all duration-300 shadow-[0_4px_12px_rgba(168,163,246,0.15)]`}
                      whileHover={{ scaleY: 1.05, originY: 1 }}
                    />
                  </div>

                  {/* Hourly Label */}
                  <span className="text-[10px] font-mono font-black text-[#243168]/70 mt-2">
                    {item.hour}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Battery / Right mini widget column - styled as glass capsule card */}
        <div className="col-span-1 xl:col-span-4 flex flex-col justify-between p-5 bg-white/30 border border-white/60 rounded-[28px] relative shadow-xs">
          <div>
            <h4 className="text-xs font-black text-[#243168] uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Battery className="w-4 h-4 text-[#9FC280]" /> Estado de Baterías
            </h4>
            <p className="text-[10px] font-semibold text-[#243168]/60 leading-relaxed mb-3">
              Mantenimiento inteligente telemático del parque total en Santiago.
            </p>
          </div>

          <div className="flex flex-col gap-3.5">
            {batteryStats.map((stat, i) => (
              <div key={i} className="flex flex-col gap-1">
                <div className="flex justify-between text-[11px] font-bold">
                  <span className="text-[#243168]/80">{stat.label}</span>
                  <span className="text-[#243168]">{stat.pct}%</span>
                </div>
                <div className="w-full h-2 bg-white/50 rounded-full overflow-hidden border border-white/40">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${stat.pct}%` }}
                    transition={{ duration: 1, delay: i * 0.15 }}
                    className={`h-full rounded-full ${stat.color} shadow-inner`}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 text-[9px] font-black text-[#243168]/70 bg-white/70 border border-white/80 p-2.5 rounded-2xl flex items-center gap-2 leading-snug shadow-xs">
            <span className="text-sm">🔌</span>
            <span>Batería promedio de flota en Santiago: <strong className="text-[#243168]">71.4%</strong></span>
          </div>
        </div>

      </div>
    </div>
  );
}
