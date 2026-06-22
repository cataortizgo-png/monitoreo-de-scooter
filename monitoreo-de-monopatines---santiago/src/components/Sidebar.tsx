import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Map, Radio, ListFilter, Sliders, Activity, Info, ShieldAlert, Cpu, Video, Eye, ShieldCheck, Compass } from 'lucide-react';
import { CommuneMetric } from '../types';

interface SidebarProps {
  communes: CommuneMetric[];
  selectedCommune: string | null;
  onSelectCommune: (commune: string | null) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Sidebar({
  communes,
  selectedCommune,
  onSelectCommune,
  activeTab,
  setActiveTab
}: SidebarProps) {
  const [santiagoTime, setSantiagoTime] = useState<string>('');

  useEffect(() => {
    // Generate active local Santiago time (UTC-4/Chile standard time depending on offset)
    const updateTime = () => {
      const now = new Date();
      // Format to Chilean local time timezone
      const timeStr = now.toLocaleTimeString('es-CL', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });
      setSantiagoTime(timeStr);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const menuItems = [
    { id: 'dashboard', name: 'Monitoreo General', icon: <Map className="w-4 h-4 transition-transform group-hover:scale-110" /> },
    { id: 'live', name: 'Monitoreo en Vivo', icon: <Video className="w-4 h-4 text-[#A8A3F6] animate-pulse" /> },
    { id: 'cameras', name: 'Nodos de Vídeo IA', icon: <Radio className="w-4 h-4 transition-transform group-hover:scale-110" /> },
    { id: 'parameters', name: 'Ajustes del Sistema', icon: <Sliders className="w-4 h-4 transition-transform group-hover:scale-110" /> }
  ];

  return (
    <aside id="left-sidebar" className="glass-panel w-full lg:w-76 rounded-[32px] p-6 flex flex-col gap-6 relative overflow-hidden shrink-0 border border-white/60 shadow-[0_25px_60px_-15px_rgba(36,49,104,0.08)]">
      {/* Background ambient gradient decoration matching pixelift / Apple vision pro theme */}
      <div className="absolute -top-12 -right-12 w-40 h-40 bg-[#F6D5E8]/30 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-12 -left-12 w-40 h-40 bg-[#A8A3F6]/20 rounded-full blur-3xl pointer-events-none" />

      {/* Brand logo & Smart title */}
      <div className="z-10 flex flex-col gap-2 border-b border-white/40 pb-5">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#A8A3F6] via-[#F6D5E8] to-[#FFF9FC] flex items-center justify-center font-black text-[#243168] shadow-[0_8px_20px_rgba(168,163,246,0.3)] border border-white/80">
            S
          </div>
          <div>
            <h1 className="text-base font-extrabold text-[#243168] tracking-tight leading-4">Santiago</h1>
            <span className="text-[10px] font-mono text-[#243168]/60 font-bold uppercase tracking-wider">
              Smart City • Scooters
            </span>
          </div>
        </div>

        {/* Live digital clock */}
        <div className="mt-3 bg-white/40 backdrop-blur-md rounded-2xl p-3 border border-white/60 flex flex-col gap-1 shadow-sm">
          <span className="text-[8px] font-mono font-bold text-[#243168]/70 uppercase tracking-widest flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" />
            Hora Local Santiago
          </span>
          <div className="text-lg font-mono font-black text-[#243168] tracking-wider">
            {santiagoTime || '16:49:54'} <span className="text-xs text-[#243168]/60 font-normal">CLT</span>
          </div>
        </div>
      </div>

      {/* Modules Menu */}
      <div className="z-10 flex flex-col gap-2">
        <span className="text-[10px] font-mono text-[#243168]/50 uppercase tracking-widest font-extrabold px-1">
          Menú de Módulos
        </span>
        <nav className="flex flex-col gap-1.5">
          {menuItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`group w-full px-4 py-3 rounded-2xl text-xs font-bold text-left flex items-center gap-3 transition-all duration-300 relative overflow-hidden ${
                  isActive
                    ? 'text-[#243168] bg-white border border-white/80 shadow-[0_12px_24px_rgba(168,163,246,0.18)] hover:shadow-[0_15px_30px_rgba(168,163,246,0.25)]'
                    : 'text-[#243168]/70 hover:text-[#243168] hover:bg-white/40 border border-transparent'
                }`}
              >
                {/* Active Soft Gradient Indicator */}
                {isActive && (
                  <span className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-[#A8A3F6] to-[#F6D5E8]" />
                )}
                
                <div className={`p-1.5 rounded-xl transition-all duration-300 ${
                  isActive 
                    ? 'bg-gradient-to-br from-[#A8A3F6]/20 to-[#F6D5E8]/20 text-[#243168] scale-105' 
                    : 'text-[#243168]/40 group-hover:text-[#A8A3F6] group-hover:scale-105'
                }`}>
                  {item.icon}
                </div>
                <span className="tracking-tight">{item.name}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Commune Filter List & metrics preview */}
      <div className="z-10 flex flex-col gap-2 flex-1">
        <span className="text-[10px] font-mono text-[#243168]/50 uppercase tracking-widest font-extrabold px-1 flex items-center justify-between">
          <span>Filtro de Comunas</span>
          <ListFilter className="w-3.5 h-3.5 text-[#243168]/40" />
        </span>

        <div className="flex flex-col gap-1.5 max-h-[220px] overflow-y-auto no-scrollbar pr-1">
          {/* Universal clear button */}
          <button
            onClick={() => onSelectCommune(null)}
            className={`w-full px-4 py-2.5 rounded-2xl text-left text-xs font-bold transition-all duration-300 flex items-center justify-between border ${
              selectedCommune === null
                ? 'bg-[#243168] text-white border-transparent shadow-[0_10px_20px_rgba(36,49,104,0.15)]'
                : 'text-[#243168]/80 bg-white/30 border-white/50 hover:bg-white/60 hover:border-white'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5" />
              Todas las comunas
            </span>
            <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-black ${
              selectedCommune === null 
                ? 'bg-white/25 text-white' 
                : 'bg-white/80 text-[#243168]/80'
            }`}>
              1,575 m/p
            </span>
          </button>

          {communes.map((commune) => {
            const isSelected = selectedCommune === commune.name;
            return (
              <button
                key={commune.name}
                onClick={() => onSelectCommune(isSelected ? null : commune.name)}
                className={`w-full px-4 py-2.5 rounded-2xl text-left text-xs font-semibold transition-all duration-300 flex items-center justify-between border ${
                  isSelected
                    ? 'font-extrabold bg-white border-white/80 shadow-[0_10px_20px_rgba(168,163,246,0.12)] text-[#243168]'
                    : 'text-[#243168]/70 hover:text-[#243168] bg-white/20 border-transparent hover:bg-white/40 hover:border-white/40'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-white shadow-xs"
                    style={{ backgroundColor: commune.color }}
                  />
                  <span>{commune.name}</span>
                </div>
                <span className="text-[9px] font-mono text-[#243168]/50">
                  {commune.activeScooters} m/p
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer information bar regarding System Health */}
      <div className="z-10 mt-auto border-t border-white/40 pt-4 flex flex-col gap-2">
        <div className="flex items-center gap-2 bg-white/40 backdrop-blur-md p-3 rounded-2xl border border-white/60 shadow-xs">
          <Cpu className="w-5 h-5 text-[#A8A3F6]" />
          <div className="flex-1 min-w-0">
            <div className="text-[10px] font-extrabold text-[#243168] truncate">Soporte Telemático</div>
            <div className="text-[8px] font-mono text-[#243168]/60 uppercase font-black">TELEMETRÍA EN LÍNEA</div>
          </div>
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
        </div>

        <div className="text-[9px] text-[#243168]/40 text-center uppercase tracking-wider font-bold font-mono">
          STGO URBAN SYSTEMS © 2026
        </div>
      </div>
    </aside>
  );
}
