import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sliders, Save, RefreshCw, Sparkles, CheckCircle, Smartphone, AlertTriangle } from 'lucide-react';

export default function ParametersSection() {
  const [maxSpeed, setMaxSpeed] = useState<number>(25);
  const [fineAmount, setFineAmount] = useState<number>(35000);
  const [autoScanFreq, setAutoScanFreq] = useState<number>(3);
  const [safetyMessage, setSafetyMessage] = useState<string>('Disminuya la velocidad por favor: Zona de alto flujo peatonal.');
  const [isSaved, setIsSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
    }, 2000);
  };

  return (
    <div id="parameters-section" className="glass-panel p-6 rounded-[32px] flex flex-col h-full relative overflow-hidden shadow-[0_20px_45px_-15px_rgba(36,49,104,0.06)] border border-white/60">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-44 h-44 bg-[#CFC3FF]/15 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex justify-between items-center mb-5 z-10">
        <div>
          <span className="text-[9px] font-mono font-black text-[#243168]/50 uppercase tracking-widest flex items-center gap-1.5 animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-[#A8A3F6]" />
            CONSOLA DE CONTROL DE SMART CITY
          </span>
          <h3 className="text-xl font-black text-[#243168] mt-0.5 tracking-tight flex items-center gap-2">
            Parámetros de Regulación Vial
            <Sparkles className="w-5 h-5 text-[#FBC6BE]" />
          </h3>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start mt-2">
        {/* Form controls */}
        <form onSubmit={handleSave} className="col-span-1 xl:col-span-7 flex flex-col gap-5 bg-white/40 p-6 rounded-[24px] border border-white/50">
          
          {/* Max Speed Slider */}
          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center">
              <label className="text-[11px] font-black text-[#243168]/70 uppercase tracking-wide">Velocidad Máxima Permitida</label>
              <span className="px-2.5 py-1 bg-[#D7E0AB] text-[#243168] rounded-xl text-xs font-mono font-black border border-white/40 shadow-xs">
                {maxSpeed} km/h
              </span>
            </div>
            <input
              type="range"
              min="15"
              max="35"
              step="1"
              value={maxSpeed}
              onChange={(e) => setMaxSpeed(Number(e.target.value))}
              className="w-full h-1.5 bg-white/60 rounded-lg appearance-none cursor-pointer accent-[#D7E0AB]"
            />
            <p className="text-[10px] text-slate-400 font-semibold leading-relaxed">
              Límite para monopatines circulando en ciclovías y calzadas principales de Santiago. Se aplica regulación telemática en tiempo real.
            </p>
          </div>

          {/* Fine amount */}
          <div className="flex flex-col gap-2">
            <label className="text-[11px] font-black text-[#243168]/70 uppercase tracking-wide">Multa por Infracción Crítica (CLP)</label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-mono text-[#243168]/50 font-black">
                $
              </span>
              <input
                type="number"
                value={fineAmount}
                onChange={(e) => setFineAmount(Number(e.target.value))}
                className="w-full pl-8 pr-4 py-2 bg-white/50 border border-white/60 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#A8A3F6] text-[#243168]"
              />
            </div>
            <p className="text-[10px] text-slate-400 font-semibold leading-relaxed">
              Monto en pesos chilenos facturado directamente a las empresas operadoras por cada aviso verificado de acera o doble pasajero.
            </p>
          </div>

          {/* Scan frequency */}
          <div className="flex flex-col gap-2">
            <label className="text-[11px] font-black text-[#243168]/70 uppercase tracking-wide">Intervalo de Refresco Analítico de Cámaras</label>
            <select
              value={autoScanFreq}
              onChange={(e) => setAutoScanFreq(Number(e.target.value))}
              className="w-full px-3 py-2 bg-white/50 border border-white/60 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#A8A3F6] text-[#243168] appearance-none"
            >
              <option value={1}>Instantáneo (1 seg • Alta potencia GPU)</option>
              <option value={3}>Estándar (3 seg • Balanceado)</option>
              <option value={5}>Ecológico (5 seg • Ahorro energético)</option>
            </select>
          </div>

          {/* Broadcast Safety message */}
          <div className="flex flex-col gap-2">
            <label className="text-[11px] font-black text-[#243168]/70 uppercase tracking-wide">Mensaje de Alerta por Altavoz de Monopatín</label>
            <textarea
              rows={2}
              value={safetyMessage}
              onChange={(e) => setSafetyMessage(e.target.value)}
              className="w-full px-3 py-2 bg-white/50 border border-white/60 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#A8A3F6] text-[#243168] resize-none"
            />
          </div>

          {/* Save trigger button */}
          <button
            type="submit"
            className="w-full py-3 bg-[#243168] hover:bg-[#243168]/90 transition-all font-black text-white text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-md"
          >
            {isSaved ? <CheckCircle className="w-4.5 h-4.5 text-emerald-400" /> : <Save className="w-4.5 h-4.5 text-[#A8A3F6]" />}
            {isSaved ? 'Ajustes Aplicados en Todo Santiago' : 'Guardar y Desplegar Configuración'}
          </button>
        </form>

        {/* Live Simulator Preview */}
        <div className="col-span-1 xl:col-span-5 flex flex-col gap-4 bg-white/20 border border-white/40 p-6 rounded-[24px] text-xs">
          <h4 className="text-[11px] font-black text-[#243168]/70 uppercase tracking-wider mb-1 flex items-center gap-1.5">
            <Smartphone className="w-4 h-4 text-[#A8A3F6]" /> Vista Previa Telemática (SMS / App)
          </h4>
          <p className="text-[11px] text-[#243168]/70 mb-2 font-semibold">
            Así recibe el usuario el aviso instantáneo de control vial en su dispositivo móvil cuando ingresa a calles reguladas o comete una infracción en Santiago:
          </p>

          {/* Interactive Screen Mock */}
          <div className="bg-[#243168]/5 rounded-[32px] p-4 border border-white/80 flex flex-col gap-3 max-w-xs mx-auto shadow-sm w-full relative">
            <div className="w-20 h-4 bg-[#243168]/10 rounded-full mx-auto mb-2" /> {/* Speaker cutout */}
            
            <div className="bg-white/85 backdrop-blur-md rounded-2xl p-3 border border-white flex items-start gap-2.5 shadow-sm">
              <span className="text-lg">📢</span>
              <div>
                <div className="font-extrabold text-[#243168] text-[11px]">Santiago Movilidad Inteligente</div>
                <div className="text-[9px] text-[#243168]/40 font-mono font-bold">Justo ahora</div>
                <p className="text-[10px] text-slate-600 mt-1.5 font-semibold italic">
                  "{safetyMessage}"
                </p>
              </div>
            </div>

            <div className="border-t border-[#243168]/10 pt-2 flex justify-between text-[8px] text-[#243168]/50 font-black">
              <span>ZONA CONTROLADA: {maxSpeed} KM/H LÍMITE</span>
              <span className="text-rose-500">MULTA FACTURABLE</span>
            </div>
          </div>

          <div className="p-3 bg-[#FEE5CF]/30 border border-[#FEE5CF]/50 rounded-xl flex items-start gap-2.5 mt-4 text-[10px] text-slate-600 leading-relaxed font-semibold shadow-xs">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <span>
              <strong>Nota del simulador telemático:</strong> Modificar los valores actualiza dinámicamente los límites del comportamiento automático del panel. No se requiere conexión a backend externo para testear las deducciones.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
