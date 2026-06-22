import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Eye, ShieldCheck, AlertTriangle, AlertCircle, Sparkles, Navigation } from 'lucide-react';
import { DetectionEvent } from '../types';

interface DetectionsTableProps {
  detections: DetectionEvent[];
  selectedCommune: string | null;
}

export default function DetectionsTable({ detections, selectedCommune }: DetectionsTableProps) {
  // Filter detections based on selected commune
  const filteredDetections = detections.filter(
    (d) => !selectedCommune || d.commune === selectedCommune
  );

  return (
    <div id="detections-table-container" className="glass-panel p-6 rounded-[32px] flex flex-col h-full relative overflow-hidden shadow-[0_20px_45px_-15px_rgba(36,49,104,0.06)] border border-white/60">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-[#9FC280]/10 rounded-full blur-2xl pointer-events-none" />

      {/* Header */}
      <div className="flex justify-between items-center mb-5 z-10">
        <div>
          <span className="text-[9px] font-mono font-black text-[#243168]/50 uppercase tracking-widest flex items-center gap-1.5 animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-[#9FC280]" />
            LOG DE DETECCIONES EN TIEMPO REAL
          </span>
          <h3 className="text-xl font-black text-[#243168] mt-0.5 tracking-tight flex items-center gap-2">
            Flujo de Detecciones
            <Sparkles className="w-4 h-4 text-[#9FC280]" />
          </h3>
        </div>
        <span className="px-3.5 py-1 bg-white/70 border border-white/70 text-[#243168] rounded-xl text-xs font-black shadow-xs">
          {filteredDetections.length} Recientes
        </span>
      </div>

      {/* Cards list container representing the modern glass cards design */}
      <div className="space-y-3 overflow-y-auto max-h-[460px] pr-1.5 no-scrollbar scroll-smooth">
        <AnimatePresence initial={false}>
          {filteredDetections.slice(0, 7).map((det, index) => {
            let statusBadgeColor = 'bg-[#D7E0AB]/40 text-emerald-900 border border-[#9FC280]/30';
            let statusIcon = <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />;
            let statusText = 'Normal';

            if (det.status === 'restricted') {
              statusBadgeColor = 'bg-[#FBC6BE]/40 text-rose-900 border border-[#FBC6BE]/40';
              statusIcon = <AlertCircle className="w-3.5 h-3.5 text-rose-600" />;
              statusText = 'Infracción';
            } else if (det.status === 'warning') {
              statusBadgeColor = 'bg-[#FEE5CF]/50 text-amber-900 border border-[#FEE5CF]/40';
              statusIcon = <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />;
              statusText = 'Advertencia';
            }

            // Operator colors
            let operatorColor = 'bg-white/70 text-[#243168] border border-white/80';
            if (det.operator === 'Lime') operatorColor = 'bg-[#D7E0AB]/50 text-emerald-900 border border-[#9FC280]/30';
            else if (det.operator === 'Whoosh') operatorColor = 'bg-[#CFC3FF]/40 text-purple-900 border border-[#CFC3FF]/30';
            else if (det.operator === 'Cabify') operatorColor = 'bg-[#FBC6BE]/40 text-rose-950 border border-[#FBC6BE]/30';

            return (
              <motion.div
                key={det.id}
                layoutId={`det-${det.id}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                className={`p-4 rounded-2xl border transition-all duration-300 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 relative overflow-hidden hover:scale-[1.01] ${
                  index === 0 
                  ? 'bg-white/80 border-[#A8A3F6]/40 shadow-[0_8px_20px_rgba(168,163,246,0.06)]' 
                  : 'bg-white/35 border-white/50 hover:bg-white/50'
                }`}
              >
                {/* Left section: operator & scooter parameters */}
                <div className="flex items-center gap-3">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-wider ${operatorColor}`}>
                        {det.operator}
                      </span>
                      <span className="text-xs text-[#243168] font-mono font-black">{det.scooterCode}</span>
                    </div>
                    <div className="text-[10px] text-slate-400 font-semibold flex items-center gap-1.5">
                      <span className="font-bold text-[#243168]">{det.timestamp}</span>
                      <span>•</span>
                      <span className="flex items-center gap-0.5"><Navigation className="w-2.5 h-2.5 text-[#A8A3F6]" /> {det.location}</span>
                    </div>
                  </div>
                </div>

                {/* Right section: telemetries badging */}
                <div className="flex flex-wrap items-center gap-3.5 w-full md:w-auto justify-between md:justify-end">
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-black text-[#243168]/50 bg-white/50 px-2.5 py-1 rounded-xl border border-white/60">
                      {det.commune}
                    </span>

                    <span className={`text-xs font-black px-2 py-1 rounded-xl bg-white/40 border border-white/50 ${det.speed > 25 ? 'text-rose-600 bg-[#FADCE4]/40 border-rose-200' : 'text-[#243168]'}`}>
                      {det.speed} km/h
                    </span>

                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider ${statusBadgeColor}`}>
                      {statusIcon}
                      {statusText}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 bg-white/40 border border-white/60 p-1 rounded-xl">
                    <span className="text-[10px] font-bold text-[#243168]/60 px-1.5">Casco:</span>
                    <span className={`inline-flex items-center justify-center w-5 h-5 rounded-lg text-xs ${det.helmetWorn ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                      {det.helmetWorn ? '✓' : '✗'}
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {filteredDetections.length === 0 && (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-white/20 rounded-2xl border border-dashed border-white/40 mt-2">
          <Eye className="w-8 h-8 text-slate-300 mb-2 animate-bounce" />
          <p className="text-xs font-bold text-slate-400">Sin detecciones ópticas activas en {selectedCommune || 'esta comuna'}</p>
        </div>
      )}
    </div>
  );
}
