import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertCircle, ShieldAlert, BadgeInfo, Check, Send, AlertTriangle, Coins, Download } from 'lucide-react';
import { AlertEvent } from '../types';

interface AlertsSectionProps {
  alerts: AlertEvent[];
  onResolveAlert: (alertId: string, actionTaken: 'dismiss' | 'fine' | 'dispatch') => void;
  selectedCommune: string | null;
}

export default function AlertsSection({ alerts, onResolveAlert, selectedCommune }: AlertsSectionProps) {
  const [notifyingAlertId, setNotifyingAlertId] = useState<string | null>(null);

  // Filter alerts based on selected commune
  const filteredAlerts = alerts.filter(
    (a) => !selectedCommune || a.commune === selectedCommune
  );

  const handleAction = (alertId: string, action: 'dismiss' | 'fine' | 'dispatch') => {
    // Show a quick visual loading feedback for dispatching assistant or imposing fine
    setNotifyingAlertId(alertId);
    setTimeout(() => {
      onResolveAlert(alertId, action);
      setNotifyingAlertId(null);
    }, 1200);
  };

  // Generate and download a simple CSV report of registered infraction alerts
  const downloadCSV = () => {
    const headers = ['ID', 'Codigo Monopatin', 'Tipo Infraccion', 'Gravedad', 'Hora', 'Ubicacion', 'Comuna', 'Estado'];
    
    const rows = filteredAlerts.map(alert => [
      alert.id,
      `"${alert.scooterCode.replace(/"/g, '""')}"`,
      `"${alert.type.replace(/"/g, '""')}"`,
      alert.severity,
      `"${alert.timestamp.replace(/"/g, '""')}"`,
      `"${alert.location.replace(/"/g, '""')}"`,
      `"${alert.commune.replace(/"/g, '""')}"`,
      alert.status
    ]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map(e => e.join(','))
    ].join('\n');
    
    // Use BOM for Excel compatibility with utf-8
    const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `reporte_alertas_${selectedCommune ? selectedCommune.toLowerCase().replace(/\s+/g, '_') : 'santiago_completo'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div id="alerts-section" className="glass-panel p-6 rounded-[32px] flex flex-col h-full relative overflow-hidden shadow-[0_20px_45px_-15px_rgba(36,49,104,0.06)] border border-white/60">
      {/* Background decoration gradient */}
      <div className="absolute -bottom-10 -right-10 w-36 h-36 bg-[#FBC6BE]/10 rounded-full blur-2xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 z-10 w-full">
        <div>
          <span className="text-[9px] font-mono font-black text-[#243168]/50 uppercase tracking-widest flex items-center gap-1.5 animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FBC6BE]" />
            CONSOLA DE INFRACCIONES & SEGURIDAD VIAL
          </span>
          <h3 className="text-xl font-black text-[#243168] mt-0.5 tracking-tight flex items-center gap-2">
            Alertas Críticas Activas
          </h3>
        </div>
        <div className="flex items-center gap-2.5 self-start sm:self-auto flex-wrap sm:flex-nowrap">
          <button
            onClick={downloadCSV}
            className="px-3.5 py-1.5 bg-white/85 hover:bg-white border border-[#243168]/15 hover:border-[#243168]/30 text-[#243168] rounded-xl text-xs font-black shadow-xs flex items-center gap-1.5 transition-all duration-300 cursor-pointer text-nowrap"
            title="Descargar alertas en formato CSV"
          >
            <Download className="w-3.5 h-3.5 text-[#A8A3F6]" />
            Descargar CSV
          </button>
          <div className="flex items-center gap-2 bg-white/70 border border-white/70 px-3 py-1.5 rounded-xl shadow-xs h-[34px]">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
            <span className="text-xs font-mono font-black text-rose-500 uppercase">
              {alerts.filter((a) => a.status !== 'resolved').length} Pendientes
            </span>
          </div>
        </div>
      </div>

      {/* Grid Layout of Alerts for responsive look */}
      <div className="flex-1 flex flex-col gap-3 max-h-[460px] overflow-y-auto no-scrollbar pr-1">
        <AnimatePresence initial={false}>
          {filteredAlerts.map((alert) => {
            const isCritical = alert.severity === 'critical';
            const isModerate = alert.severity === 'moderate';
            const isNotifying = notifyingAlertId === alert.id;

            // Highlight color
            let alertBg = 'bg-white/40 hover:bg-white/70';
            let alertBorder = 'border-white/50';
            let iconComponent = <BadgeInfo className="w-5 h-5 text-indigo-500" />;

            if (alert.status === 'resolved') {
              alertBg = 'bg-white/10 opacity-60';
              alertBorder = 'border-white/20';
              iconComponent = <Check className="w-5 h-5 text-emerald-600" />;
            } else if (isCritical) {
              alertBg = 'bg-[#FBC6BE]/20 hover:bg-[#FBC6BE]/30';
              alertBorder = 'border-[#FBC6BE]/50';
              iconComponent = <ShieldAlert className="w-5 h-5 text-rose-600 animate-pulse" />;
            } else if (isModerate) {
              alertBg = 'bg-[#FEE5CF]/20 hover:bg-[#FEE5CF]/30';
              alertBorder = 'border-[#FEE5CF]/50';
              iconComponent = <AlertTriangle className="w-5 h-5 text-amber-600" />;
            }

            return (
              <motion.div
                key={alert.id}
                layoutId={`alert-card-${alert.id}`}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: 200 }}
                transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                className={`p-4 rounded-2.5xl border ${alertBorder} ${alertBg} transition-all duration-300 relative overflow-hidden`}
              >
                {/* Loader Overlay */}
                {isNotifying && (
                  <div className="absolute inset-0 bg-white/95 backdrop-blur-md rounded-2xl flex items-center justify-center gap-2.5 z-25 text-xs font-black text-[#243168]">
                    <span className="w-4 h-4 border-2 border-[#243168] border-t-transparent rounded-full animate-spin" />
                    Ejecutando acción telemática...
                  </div>
                )}

                <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 bg-white rounded-2xl shadow-xs border border-white/80 flex items-center justify-center">
                      {iconComponent}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-black text-[#243168] uppercase tracking-wide">
                          {alert.type}
                        </span>
                        <span className="px-2 py-0.5 rounded-lg text-[9px] font-mono font-black bg-white/60 text-[#243168]/70 border border-white/60">
                          {alert.scooterCode}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono font-semibold">
                          {alert.timestamp}
                        </span>
                      </div>
                      <p className="text-xs text-[#243168]/75 font-semibold mt-1 flex items-center gap-1">
                        <span>📍 {alert.location}</span>
                        <span>•</span>
                        <span className="font-extrabold text-[#243168]">{alert.commune}</span>
                      </p>
                    </div>
                  </div>

                  {/* Actions Column */}
                  <div className="flex items-center gap-1.5 self-end xl:self-auto">
                    {alert.status === 'unresolved' ? (
                      <>
                        <button
                          onClick={() => handleAction(alert.id, 'dismiss')}
                          className="px-3 py-1.5 bg-white/70 hover:bg-white text-[#243168]/70 hover:text-[#243168] border border-white/80 font-black rounded-xl text-[10px] uppercase tracking-wider transition-all duration-300 shadow-xs cursor-pointer"
                          title="Descartar Falsa Alarma"
                        >
                          Ignorar
                        </button>
                        <button
                          onClick={() => handleAction(alert.id, 'fine')}
                          className="px-3.5 py-1.5 bg-[#FBC6BE]/45 hover:bg-[#FBC6BE]/60 text-rose-950 font-black rounded-xl text-[10px] uppercase tracking-wider transition-all duration-300 flex items-center gap-1.5 border border-[#FBC6BE]/30 shadow-xs cursor-pointer"
                          title="Emitir Multa Automatizada a Operador"
                        >
                          <Coins className="w-3.5 h-3.5 text-rose-700" />
                          Multar
                        </button>
                        <button
                          onClick={() => handleAction(alert.id, 'dispatch')}
                          className="px-3.5 py-1.5 bg-[#243168] hover:bg-[#243168]/90 text-white font-black rounded-xl text-[10px] uppercase tracking-wider transition-all duration-300 flex items-center gap-1.5 shadow-md cursor-pointer"
                          title="Despachar Asistente de Seguridad Municipal"
                        >
                          <Send className="w-3 h-3 rotate-45 text-[#A8A3F6]" />
                          Despachar
                        </button>
                      </>
                    ) : alert.status === 'dispatching' ? (
                      <span className="px-3 py-1.5 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 animate-pulse shadow-sm">
                        🏍️ ASISTENCIA EN CAMINO
                      </span>
                    ) : (
                      <span className="px-3 py-1.5 bg-emerald-50 border border-emerald-150 text-emerald-700 rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
                        <Check className="w-3.5 h-3.5 text-emerald-600" /> RESUELTO
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {filteredAlerts.length === 0 && (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-white/20 rounded-[24px] border border-dashed border-white/50 mt-2">
          <Check className="w-8 h-8 text-[#9FC280] mb-2 animate-bounce" />
          <p className="text-xs font-black text-[#243168]/60">Excelente. Sin alertas pendientes en {selectedCommune || 'esta comuna'}</p>
        </div>
      )}
    </div>
  );
}
