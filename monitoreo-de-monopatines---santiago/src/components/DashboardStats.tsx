import React from 'react';
import { motion } from 'motion/react';
import { Zap, Navigation, Clock, ShieldAlert, CheckCircle, Sparkles } from 'lucide-react';
import { Scooter } from '../types';

interface DashboardStatsProps {
  scooters: Scooter[];
}

export default function DashboardStats({ scooters }: DashboardStatsProps) {
  // Compute nice metrics
  const totalOnFlot = 1575; // simulated Santiago total constant
  const activeCount = scooters.filter((s) => s.status === 'active').length + 842; // simulated total active
  const chargingCount = scooters.filter((s) => s.status === 'charging').length + 115;
  const avgBattery = Math.round(scooters.reduce((acc, s) => acc + s.battery, 0) / scooters.length) || 71;
  const averageSpeed = Math.round(scooters.filter(s => s.speed > 0).reduce((acc, s) => acc + s.speed, 0) / scooters.filter(s => s.speed > 0).length) || 19;
  const helmetCompliance = 81; // percentage compliance

  const stats = [
    {
      id: 'active-rides',
      title: 'Monopatines Activos',
      val: activeCount.toLocaleString(),
      sub: 'En tránsito ahora mismo',
      color: 'bg-[#A8A3F6]/20 text-[#243168] border-[#A8A3F6]/40',
      icon: <Navigation className="w-5 h-5 text-[#A8A3F6] rotate-45" />,
      tag: '+12% vs ayer',
      tagColor: 'bg-emerald-100 text-emerald-800'
    },
    {
      id: 'flow-compliance',
      title: 'Cumplimiento de Casco',
      val: `${helmetCompliance}%`,
      sub: 'Monitoreado por cámaras IA',
      color: 'bg-[#D7E0AB]/30 text-[#243168] border-[#D7E0AB]/50',
      icon: <CheckCircle className="w-5 h-5 text-emerald-700" />,
      tag: 'Meta: 90%',
      tagColor: 'bg-amber-100/80 text-amber-900'
    },
    {
      id: 'average-speed',
      title: 'Velocidad Promedio',
      val: `${averageSpeed} km/h`,
      sub: 'Límites seguros controlados',
      color: 'bg-[#FEE5CF]/40 text-[#243168] border-[#FEE5CF]/60',
      icon: <Clock className="w-5 h-5 text-amber-700" />,
      tag: 'Máx 25 km/h',
      tagColor: 'bg-slate-200/80 text-slate-700'
    },
    {
      id: 'charging-units',
      title: 'Recarga y Logística',
      val: chargingCount.toString(),
      sub: 'JuicePoints activos',
      color: 'bg-[#F6D5E8]/30 text-[#243168] border-[#F6D5E8]/50',
      icon: <Zap className="w-5 h-5 text-rose-700 animate-pulse" />,
      tag: '12 bases activas',
      tagColor: 'bg-rose-100/80 text-rose-800'
    }
  ];

  return (
    <div id="dashboard-stats-grid" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
      {stats.map((stat, idx) => (
        <motion.div
          key={stat.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: idx * 0.08 }}
          className="p-6 rounded-[32px] border glass-card flex flex-col justify-between h-40 relative group overflow-hidden"
        >
          {/* Ambient vector circle decoration with glow */}
          <div className="absolute -bottom-10 -right-10 w-28 h-28 bg-white/20 rounded-full blur-xl pointer-events-none group-hover:scale-110 transition-transform duration-500" />
          <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-tr from-transparent to-[#A8A3F6]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-bl-full pointer-events-none" />

          <div className="flex justify-between items-start z-10">
            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-bold text-[#243168]/70 tracking-tight group-hover:text-[#243168] transition-colors">{stat.title}</span>
              <span className="text-[10px] text-[#243168]/50 font-semibold leading-normal">{stat.sub}</span>
            </div>
            <div className={`p-2.5 rounded-2xl flex items-center justify-center ${stat.color} border shadow-xs transition-transform duration-300 group-hover:scale-110`}>
              {stat.icon}
            </div>
          </div>

          <div className="flex items-baseline justify-between mt-4 z-10">
            <span className="text-3xl font-black text-[#243168] tracking-tight font-sans">
              {stat.val}
            </span>
            <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${stat.tagColor} border border-white/40`}>
              {stat.tag}
            </span>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
