import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, MapPin, Radio, Bot, ShieldAlert, Cpu, HeartHandshake, Eye, Info } from 'lucide-react';

// Core component modules
import Sidebar from './components/Sidebar';
import DashboardStats from './components/DashboardStats';
import InteractiveMap from './components/InteractiveMap';
import CameraSection from './components/CameraSection';
import DetectionsTable from './components/DetectionsTable';
import AlertsSection from './components/AlertsSection';
import AnalyticsCharts from './components/AnalyticsCharts';
import ParametersSection from './components/ParametersSection';
import LiveMonitorSection from './components/LiveMonitorSection';

// Mock datasets & helpers
import {
  initialScooters,
  initialCameras,
  initialDetections,
  initialAlerts,
  communeMetrics,
  generateNewDetection,
  generateNewAlert
} from './data/mockData';

import { Scooter, CameraFeed, DetectionEvent, AlertEvent } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedCommune, setSelectedCommune] = useState<string | null>(null);

  // Connection indicator and persistent server-replicated zones metrics
  const [apiStatus, setApiStatus] = useState<'connected' | 'disconnected'>('connected');
  const [zones, setZones] = useState<any[]>(communeMetrics);

  // Core reactive municipal database states
  const [scooters, setScooters] = useState<Scooter[]>(initialScooters);
  const [cameras, setCameras] = useState<CameraFeed[]>(initialCameras);
  const [detections, setDetections] = useState<DetectionEvent[]>(initialDetections);
  const [alerts, setAlerts] = useState<AlertEvent[]>(initialAlerts);

  // Filter-specific stats overview
  const totalDetectionsCount = detections.length;
  const unresolvedAlertsCount = alerts.filter(a => a.status !== 'resolved').length;

  // 1. Unified background polling effect for standard /api endpoints every 10 seconds
  useEffect(() => {
    let isMounted = true;

    const fetchAllData = async () => {
      try {
        const [resDashboard, resDetecciones, resAlertas, resZonas, resCamaras] = await Promise.all([
          fetch('/api/smartcity/dashboard'),
          fetch('/api/smartcity/detecciones'),
          fetch('/api/smartcity/alertas'),
          fetch('/api/smartcity/zonas'),
          fetch('/api/smartcity/camaras')
        ]);

        if (!resDashboard.ok || !resDetecciones.ok || !resAlertas.ok || !resZonas.ok || !resCamaras.ok) {
          throw new Error('Unsuccessful response status from server');
        }

        const dataDashboard = await resDashboard.json();
        const dataDetecciones = await resDetecciones.json();
        const dataAlertas = await resAlertas.json();
        const dataZonas = await resZonas.json();
        const dataCamaras = await resCamaras.json();

        if (isMounted) {
          if (dataDashboard && dataDashboard.scooters) {
            setScooters(dataDashboard.scooters);
          }
          if (dataDetecciones && dataDetecciones.detections) {
            setDetections(dataDetecciones.detections);
          }
          if (dataAlertas && dataAlertas.alerts) {
            setAlerts(dataAlertas.alerts);
          }
          if (dataZonas && dataZonas.communeMetrics) {
            setZones(dataZonas.communeMetrics);
          }
          if (dataCamaras && dataCamaras.cameras) {
            setCameras(dataCamaras.cameras);
          }
          setApiStatus('connected');
        }
      } catch (err) {
        console.warn('API error caught. Reeling into automated simulated fallback loop:', err);
        if (isMounted) {
          setApiStatus('disconnected');
        }
      }
    };

    // Immediate invoke
    fetchAllData();

    // Poll every 2 seconds for real-time detection feedback
    const pollInterval = setInterval(() => {
      fetchAllData();
    }, 2000);

    return () => {
      isMounted = false;
      clearInterval(pollInterval);
    };
  }, []);

  // 2. City Simulation Loop with automatic client-side mock-data fallback support
  useEffect(() => {
    // Every 8 seconds, simulate a scooter being detected on Santiago streets only if API is offline
    const interval = setInterval(() => {
      setApiStatus((currentStatus) => {
        if (currentStatus === 'disconnected') {
          const newDet = generateNewDetection();
          
          setDetections((prev) => [newDet, ...prev.slice(0, 19)]);

          const possibleAlert = generateNewAlert(newDet);
          if (possibleAlert) {
            setAlerts((prev) => [possibleAlert, ...prev]);

            setCameras((prevCams) =>
              prevCams.map((c) => {
                if (c.commune === newDet.commune && c.status === 'connected') {
                  return {
                     ...c,
                     scooterCount: c.scooterCount + 1,
                     infractionsCount: c.infractionsCount + 1
                  };
                }
                return c;
              })
            );

            // Update fallback zone infractions
            setZones((prevZones) =>
              prevZones.map((z) => {
                if (z.name === newDet.commune) {
                  return { ...z, infractionsToday: z.infractionsToday + 1 };
                }
                return z;
              })
            );
          } else {
            setCameras((prevCams) =>
              prevCams.map((c) => {
                if (c.commune === newDet.commune && c.status === 'connected') {
                  return {
                    ...c,
                    scooterCount: Math.max(2, c.scooterCount + (Math.random() > 0.5 ? 1 : -1))
                  };
                }
                return c;
              })
            );
          }

          setScooters((prevScooters) => {
            return prevScooters.map((scoot) => {
              if (scoot.status === 'active' && Math.random() > 0.4) {
                const jitterLat = (Math.random() - 0.5) * 0.003;
                const jitterLng = (Math.random() - 0.5) * 0.003;
                const newSpeed = Math.floor(Math.random() * 15) + 10;
                return {
                  ...scoot,
                  lat: scoot.lat + jitterLat,
                  lng: scoot.lng + jitterLng,
                  speed: newSpeed,
                  battery: Math.max(5, scoot.battery - 1)
                };
              }
              return scoot;
            });
          });
        }
        return currentStatus;
      });
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  // Handler to resolve alerts
  const handleResolveAlert = (alertId: string, action: 'dismiss' | 'fine' | 'dispatch') => {
    setAlerts((prevAlerts) =>
      prevAlerts.map((alt) => {
        if (alt.id === alertId) {
          if (action === 'dispatch') {
            return { ...alt, status: 'dispatching' };
          } else {
            return { ...alt, status: 'resolved' };
          }
        }
        return alt;
      })
    );

    if (action === 'dispatch') {
      setTimeout(() => {
        setAlerts((prevAlerts) =>
          prevAlerts.map((alt) => {
            if (alt.id === alertId) {
               return { ...alt, status: 'resolved' };
            }
            return alt;
          })
        );
      }, 12000);
    }

    // Sync to backend if api is Online
    if (apiStatus === 'connected') {
      fetch(`/api/smartcity/alertas/${alertId}/resolver`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action })
      }).catch(err => console.warn('Failed to post resolver state to backend:', err));
    }
  };

  return (
    <div className="relative min-h-screen flex items-stretch p-4 lg:p-6 select-none overflow-x-hidden">
      
      {/* Exquisite custom ambient background pastel circles (Inspiration: Pixelift, Omagie, MYDNA) */}
      <div className="absolute top-[8%] left-[15%] w-[550px] h-[550px] bg-[#F6D5E8]/35 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[10%] right-[5%] w-[600px] h-[600px] bg-[#A8A3F6]/20 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute top-[35%] right-[25%] w-[450px] h-[450px] bg-[#F8FFA1]/15 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-[-30px] right-[2%] w-[400px] h-[400px] bg-[#FEE5CF]/30 rounded-full blur-[110px] pointer-events-none" />

      {/* Main Container */}
      <div className="relative z-10 w-full max-w-[1700px] mx-auto flex flex-col lg:flex-row gap-6 items-stretch">
        
        {/* Left Sidebar Layout */}
        <Sidebar
          communes={zones}
          selectedCommune={selectedCommune}
          onSelectCommune={setSelectedCommune}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />

        {/* Right Dashboard Content */}
        <main className="flex-1 flex flex-col gap-6 min-w-0">
          
          {/* Top Welcome Navbar - Styled as a suspended glass bar */}
          <header className="glass-panel px-6 py-4 rounded-[28px] flex flex-col md:flex-row md:items-center justify-between gap-4 border border-white/60 shadow-[0_20px_40px_-15px_rgba(36,49,104,0.06)]">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-white/60 border border-white/80 shadow-xs flex items-center justify-center text-xl transition-transform hover:scale-110">
                🇨🇱
              </div>
              <div>
                <h2 className="text-lg font-black text-[#243168] tracking-tight flex items-center gap-2">
                  Santiago Smart City Hub
                  <Sparkles className="w-4 h-4 text-[#A8A3F6]" />
                </h2>
                <p className="text-xs text-[#243168]/70 font-semibold">
                  {selectedCommune ? `Visualizando filtros de seguridad para: ${selectedCommune}` : 'Vigilancia Inteligente de Micromovilidad Urbana'}
                </p>
              </div>
            </div>

            {/* Quick telemetry compliance pill */}
            <div className="flex items-center gap-4 text-xs font-mono">
              <div className="flex flex-col text-right">
                <span className="text-[9px] text-[#243168]/50 uppercase tracking-widest font-extrabold">Base Servidor</span>
                <span className="font-extrabold flex items-center justify-end gap-1.5 mt-0.5">
                  {apiStatus === 'connected' ? (
                    <span className="text-emerald-600 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse" />
                      🟢 Conectado
                    </span>
                  ) : (
                    <span className="text-rose-600 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-rose-500 inline-block animate-pulse" />
                      🔴 Desconectado
                    </span>
                  )}
                </span>
              </div>
              <div className="h-6 w-px bg-white/60" />
              <div className="flex flex-col text-right">
                <span className="text-[9px] text-[#243168]/50 uppercase tracking-widest font-extrabold">Estado de Nodos</span>
                <span className="font-extrabold text-[#243168]/80 flex items-center justify-end gap-1.5 mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  11/12 Canales
                </span>
              </div>
              <div className="h-6 w-px bg-white/60" />
              <div className="flex flex-col text-right">
                <span className="text-[9px] text-[#243168]/50 uppercase tracking-widest font-extrabold">Alertas Activas</span>
                <span className={`font-extrabold flex items-center justify-end gap-1 ${unresolvedAlertsCount > 0 ? 'text-rose-500' : 'text-[#243168]/80'}`}>
                  {unresolvedAlertsCount} críticas
                </span>
              </div>
            </div>
          </header>

          {/* Dynamic Tab Switching */}
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <motion.div
                key="dashboard-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.35 }}
                className="flex flex-col gap-6"
              >
                {/* Large Beautiful Stats summary */}
                <DashboardStats scooters={scooters} />

                {/* Main Middle section: Map + Charts */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
                  <div className="col-span-1 xl:col-span-8 h-full">
                    <InteractiveMap
                      scooters={scooters}
                      selectedCommune={selectedCommune}
                      onSelectCommune={setSelectedCommune}
                    />
                  </div>
                  <div className="col-span-1 xl:col-span-4 h-full">
                    <AnalyticsCharts communes={zones} selectedCommune={selectedCommune} />
                  </div>
                </div>

                {/* Bottom section: Cameras + Detections */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
                  <div className="col-span-1 xl:col-span-5 h-full">
                    <CameraSection
                      cameras={cameras}
                      onInspectCamera={() => {}}
                      selectedCommune={selectedCommune}
                    />
                  </div>
                  <div className="col-span-1 xl:col-span-7 h-full">
                    <DetectionsTable detections={detections} selectedCommune={selectedCommune} />
                  </div>
                </div>

                {/* Separate Alerts column block */}
                <div className="w-full">
                  <AlertsSection
                    alerts={alerts}
                    onResolveAlert={handleResolveAlert}
                    selectedCommune={selectedCommune}
                  />
                </div>
              </motion.div>
            )}

            {activeTab === 'live' && (
              <motion.div
                key="live-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.355 }}
                className="w-full h-full"
              >
                <LiveMonitorSection />
              </motion.div>
            )}

            {activeTab === 'cameras' && (
              <motion.div
                key="cameras-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.355 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
              >
                <div className="col-span-1 lg:col-span-7 h-full">
                  <CameraSection
                    cameras={cameras}
                    onInspectCamera={() => {}}
                    selectedCommune={selectedCommune}
                  />
                </div>
                <div className="col-span-1 lg:col-span-5 h-full">
                  <AlertsSection
                    alerts={alerts}
                    onResolveAlert={handleResolveAlert}
                    selectedCommune={selectedCommune}
                  />
                </div>
              </motion.div>
            )}

            {activeTab === 'parameters' && (
              <motion.div
                key="parameters-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.35 }}
                className="w-full h-full"
              >
                <ParametersSection />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Quick Informational Tip */}
          <div className="glass-panel p-4 rounded-2xl flex items-center gap-3 border border-white/60 text-xs text-slate-500 justify-between">
            <div className="flex items-center gap-2.5">
              <span className="text-base">💡</span>
              <span>
                <strong>Simulador Activo:</strong> El sistema simula la llegada de telemetría de monopatines cada 8 segundos. Puedes hacer clic en las comunas del mapa o el menú lateral para filtrar toda la interfaz.
              </span>
            </div>
            <a
              href="#interactive-map-container"
              className="text-stone-700 hover:text-indigo-600 font-bold hidden sm:inline"
            >
              Ir al mapa →
            </a>
          </div>

        </main>
      </div>
    </div>
  );
}
