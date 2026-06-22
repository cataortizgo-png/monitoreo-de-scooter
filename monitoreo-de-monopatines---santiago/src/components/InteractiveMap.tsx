import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Eye, Shield, Sparkles, Navigation, RefreshCw, Cpu, Activity, ShieldAlert, Video, Radio, RadioTower, Zap } from 'lucide-react';
import { Scooter } from '../types';

interface InteractiveMapProps {
  scooters: Scooter[];
  selectedCommune: string | null;
  onSelectCommune: (commune: string | null) => void;
}

interface SmartCameraNode {
  id: string;
  name: string;
  commune: string;
  lat: number;
  lng: number;
  avgSpeed: number;
  detections: number;
  activeAlerts: number;
  status: 'normal' | 'advertencia' | 'exceso';
}

export default function InteractiveMap({ scooters, selectedCommune, onSelectCommune }: InteractiveMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const polylinesRef = useRef<any[]>([]);
  const [selectedCamera, setSelectedCamera] = useState<SmartCameraNode | null>(null);

  // Compute metrics for the beautiful floating cards around the map
  const activeScootersOnMap = scooters.filter(s => s.status === 'active');
  const avgSpeedVal = Math.round(activeScootersOnMap.reduce((acc, s) => acc + s.speed, 0) / activeScootersOnMap.length) || 19;
  const activeAlertsOnMap = activeScootersOnMap.filter(s => s.battery < 20 || s.speed > 25 || !s.helmetDetected).length;
  const totalDetectados = activeScootersOnMap.length + 842;

  // 1. Defined smart cameras requested by the user
  const cameras: SmartCameraNode[] = [
    {
      id: 'node-providencia',
      name: 'Nodo Óptico Providencia - Av. Tobalaba',
      commune: 'Providencia',
      lat: -33.4253,
      lng: -70.6135,
      avgSpeed: 18,
      detections: 450,
      activeAlerts: 0,
      status: 'normal', // Green
    },
    {
      id: 'node-nunoa',
      name: 'Nodo Óptico Ñuñoa - Plaza Irarrázaval',
      commune: 'Ñuñoa',
      lat: -33.4569,
      lng: -70.6033,
      avgSpeed: 23,
      detections: 280,
      activeAlerts: 2,
      status: 'advertencia', // Yellow
    },
    {
      id: 'node-lascondes',
      name: 'Nodo Óptico Las Condes - El Golf',
      commune: 'Las Condes',
      lat: -33.4121,
      lng: -70.5694,
      avgSpeed: 19,
      detections: 390,
      activeAlerts: 0,
      status: 'normal', // Green
    },
    {
      id: 'node-centro',
      name: 'Nodo Óptico Santiago Centro - Plaza de Armas',
      commune: 'Santiago Centro',
      lat: -33.4489,
      lng: -70.6693,
      avgSpeed: 29,
      detections: 620,
      activeAlerts: 5,
      status: 'exceso', // Red
    },
    {
      id: 'node-maipu',
      name: 'Nodo Óptico Maipú - Plaza de Maipú',
      commune: 'Maipú',
      lat: -33.5104,
      lng: -70.7572,
      avgSpeed: 14,
      detections: 195,
      activeAlerts: 0,
      status: 'normal', // Green
    },
    {
      id: 'node-recoleta',
      name: 'Nodo Óptico Recoleta - Vega Central',
      commune: 'Recoleta',
      lat: -33.4061,
      lng: -70.6415,
      avgSpeed: 24,
      detections: 165,
      activeAlerts: 1,
      status: 'advertencia', // Yellow
    },
    {
      id: 'node-laflorida',
      name: 'Nodo Óptico La Florida - Bellavista de La Florida',
      commune: 'La Florida',
      lat: -33.5222,
      lng: -70.5985,
      avgSpeed: 32,
      detections: 310,
      activeAlerts: 4,
      status: 'exceso', // Red
    },
  ];

  // Networks interconnection lines
  const networkConnections = [
    ['node-maipu', 'node-centro'],
    ['node-centro', 'node-recoleta'],
    ['node-recoleta', 'node-providencia'],
    ['node-providencia', 'node-lascondes'],
    ['node-providencia', 'node-nunoa'],
    ['node-nunoa', 'node-laflorida'],
    ['node-centro', 'node-nunoa'],
  ];

  useEffect(() => {
    const L = (window as any).L;
    if (!L || !mapContainerRef.current) return;

    // Destroy existing map if it already exists to avoid re-init error
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    // Initialize rich Leaflet map centered in Santiago de Chile
    const santiagoCenter: [number, number] = [-33.4589, -70.6493];
    const map = L.map(mapContainerRef.current, {
      center: santiagoCenter,
      zoom: 12,
      zoomControl: true,
      scrollWheelZoom: true,
    });

    mapInstanceRef.current = map;

    // Apply high-contrast minimal luxury style tile layer
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; Telemetría Urbana Santiago',
      subdomains: 'abcd',
      maxZoom: 19,
    }).addTo(map);

    // Build connections polylines representing high-speed telemetric fiber network with glow
    const polylines: any[] = [];
    networkConnections.forEach(([startId, endId]) => {
      const startNode = cameras.find((c) => c.id === startId);
      const endNode = cameras.find((c) => c.id === endId);

      if (startNode && endNode) {
        // Draw fiber linkage line
        const pathLine = L.polyline(
          [
            [startNode.lat, startNode.lng],
            [endNode.lat, endNode.lng],
          ],
          {
            color: '#A8A3F6', // Beautiful Lila connection
            weight: 3.5,
            dashArray: '10, 10',
            opacity: 0.9,
          }
        ).addTo(map);

        polylines.push(pathLine);
      }
    });
    polylinesRef.current = polylines;

    // Populate markers for each Smart Camera
    const markers: any[] = [];
    cameras.forEach((cam) => {
      // Define luxurious soft pastel colors: Green (normal #D7E0AB), Yellow (advertencia #FEE5CF), Red (exceso speed #FADCE4)
      let statusColor = '#9FC280'; // normal pastel green
      let glowColor = 'rgba(159, 194, 128, 0.55)';
      let badgeType = 'bg-[#F2F9EC] text-[#558230] border-[#D1EBB0]';

      if (cam.status === 'advertencia') {
        statusColor = '#A8A3F6'; // Lila
        glowColor = 'rgba(168, 163, 246, 0.6)';
        badgeType = 'bg-[#F3EEFF] text-[#243168] border-[#A8A3F6]';
      } else if (cam.status === 'exceso') {
        statusColor = '#FADCE4'; // Pink pastel
        glowColor = 'rgba(250, 220, 228, 0.8)';
        badgeType = 'bg-[#FFF0F4] text-rose-700 border-[#FBC6BE]';
      }

      // Styled custom HTML marker representation with circular bright glow ripples (Inspiration: Nothing OS / Pixelift)
      const customIconHtml = `
        <div style="position: relative; display: flex; align-items: center; justify-content: center; width: 44px; height: 44px;">
          <div style="
            position: absolute;
            width: 34px;
            height: 34px;
            border-radius: 50%;
            background: ${glowColor};
            animation: leaflet-pulse 2.2s infinite ease-out;
            box-shadow: 0 0 20px ${glowColor};
          "></div>
          <div style="
            position: absolute;
            width: 14px;
            height: 14px;
            background: ${statusColor};
            border: 2px solid white;
            border-radius: 50%;
            box-shadow: 0 0 10px rgba(0,0,0,0.2), 0 4px 10px rgba(0,0,0,0.15);
          "></div>
        </div>
      `;

      // CSS keyframes insertion if needed
      if (!document.getElementById('leaflet-custom-animations')) {
        const style = document.createElement('style');
        style.id = 'leaflet-custom-animations';
        style.innerHTML = `
          @keyframes leaflet-pulse {
            0% { transform: scale(0.4); opacity: 1; }
            50% { opacity: 0.7; }
            100% { transform: scale(2.0); opacity: 0; }
          }
        `;
        document.head.appendChild(style);
      }

      const customIcon = L.divIcon({
        html: customIconHtml,
        className: '',
        iconSize: [44, 44],
        iconAnchor: [22, 22],
      });

      const markerPopupHtml = `
        <div style="padding: 12px; min-width: 250px; font-family: 'Inter', sans-serif; border-radius: 20px; color: #243168;">
          <div style="font-weight: 900; font-size: 14px; color: #243168; margin-bottom: 8px; tracking-tight">${cam.name}</div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 11px; margin-bottom: 10px;">
            <div style="background: rgba(246, 213, 232, 0.15); padding: 6px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.6)">
              <span style="color: #64748b; font-weight: bold;">Vel. Promedio</span><br/>
              <strong style="color: ${cam.status === 'exceso' ? '#CE3321' : '#243168'}; font-size: 13px; font-weight: 900;">${cam.avgSpeed} km/h</strong>
            </div>
            <div style="background: rgba(168, 163, 246, 0.1); padding: 6px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.6)">
              <span style="color: #64748b; font-weight: bold;">Detecciones</span><br/>
              <strong style="color: #243168; font-size: 13px; font-weight: 900;">${cam.detections}</strong>
            </div>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid rgba(36, 49, 104, 0.08); padding-top: 8px; font-size: 10px;">
            <span style="font-weight: 800; color: #243168;">Alertas Activas:</span>
            <span class="px-2.5 py-0.5 rounded-full font-extrabold ${badgeType}">
              ${cam.activeAlerts > 0 ? `⚠️ ${cam.activeAlerts}` : '✅ 0'}
            </span>
          </div>
        </div>
      `;

      const marker = L.marker([cam.lat, cam.lng], { icon: customIcon })
        .addTo(map)
        .bindPopup(markerPopupHtml);

      // Connect popup events to component state
      marker.on('click', () => {
        setSelectedCamera(cam);
        onSelectCommune(cam.commune);
      });

      markers.push(marker);
    });

    markersRef.current = markers;

    return () => {
      // Cleanup map instance upon unmounting
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update bounds when commune selection changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !selectedCommune) return;

    // Pan to the selected camera/commune location
    const matchedCamera = cameras.find((c) => c.commune === selectedCommune);
    if (matchedCamera) {
      map.setView([matchedCamera.lat, matchedCamera.lng], 14, { animate: true, duration: 1.2 });
    }
  }, [selectedCommune]);

  return (
    <div id="interactive-map-container" className="glass-panel p-6 rounded-[32px] flex flex-col relative overflow-hidden h-full min-h-[520px] shadow-[0_25px_60px_-15px_rgba(36,49,104,0.08)]">
      {/* Background ambient lights representing Pro polish theme */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-[#F6D5E8]/35 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-10 -left-10 w-60 h-60 bg-[#D7E0AB]/20 rounded-full blur-3xl pointer-events-none" />

      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 z-10">
        <div>
          <span className="text-[9px] font-mono font-black text-[#243168]/60 uppercase tracking-widest flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            SANTIAGO METROPOLITANO • EN VIVO
          </span>
          <h3 className="text-2xl font-black text-[#243168] tracking-tight flex items-center gap-2">
            Mapa Inteligente
            <Sparkles className="w-5 h-5 text-[#A8A3F6]" />
          </h3>
          <p className="text-xs text-[#243168]/60 font-semibold mt-0.5">
            Red telemétrica de cámaras de tráfico inteligente interconectadas de la micromovilidad.
          </p>
        </div>

        {/* Clear Filter button if selected */}
        {selectedCommune && (
          <button
            onClick={() => onSelectCommune(null)}
            className="px-4 py-2 bg-white/90 hover:bg-white text-[#243168] shadow-sm border border-white/85 rounded-2xl text-xs font-black flex items-center gap-1.5 transition-all duration-300"
          >
            <span className="w-2 h-2 rounded-full bg-[#A8A3F6]" />
            Restablecer Vista Santiago Centro
          </button>
        )}
      </div>

      {/* Actual Map Frame Canvas */}
      <div className="relative flex-1 rounded-3xl border border-white/60 overflow-hidden flex flex-col bg-white/20 min-h-[380px] shadow-md">
        {/* Leaflet instance mount element */}
        <div 
          ref={mapContainerRef} 
          id="leaflet-map-element" 
          className="w-full h-full absolute inset-0 z-0" 
        />

        {/* Beautiful Floating Cards Around the Map - (Apple Vision Pro/Nothing OS Inspiration) */}
        <div className="absolute top-4 left-4 z-[1000] flex flex-col gap-2 max-w-[200px] pointer-events-none">
          <div className="glass-card px-3 py-2.5 rounded-2xl pointer-events-auto border border-white/70 shadow-sm flex items-center gap-2.5 bg-white/75 backdrop-blur-lg">
            <div className="w-8 h-8 rounded-xl bg-[#A8A3F6]/20 flex items-center justify-center">
              <Navigation className="w-4 h-4 text-[#A8A3F6]" />
            </div>
            <div>
              <div className="text-[8px] font-mono text-[#243168]/50 uppercase font-black">Monopatines</div>
              <div className="text-xs font-black text-[#243168]">{totalDetectados} detectados</div>
            </div>
          </div>

          <div className="glass-card px-3 py-2.5 rounded-2xl pointer-events-auto border border-white/70 shadow-sm flex items-center gap-2.5 bg-white/75 backdrop-blur-lg">
            <div className="w-8 h-8 rounded-xl bg-orange-100 flex items-center justify-center">
              <Zap className="w-4 h-4 text-orange-500 animate-pulse" />
            </div>
            <div>
              <div className="text-[8px] font-mono text-[#243168]/50 uppercase font-black">Vel. Promedio</div>
              <div className="text-xs font-black text-[#243168]">{avgSpeedVal} km/h</div>
            </div>
          </div>
        </div>

        <div className="absolute top-4 right-4 z-[1000] flex flex-col gap-2 max-w-[200px] pointer-events-none">
          <div className="glass-card px-3 py-2.5 rounded-2xl pointer-events-auto border border-white/70 shadow-sm flex items-center gap-2.5 bg-white/75 backdrop-blur-lg">
            <div className="w-8 h-8 rounded-xl bg-[#F6D5E8]/40 flex items-center justify-center">
              <ShieldAlert className="w-4 h-4 text-rose-500" />
            </div>
            <div>
              <div className="text-[8px] font-mono text-[#243168]/50 uppercase font-black">Alertas Activas</div>
              <div className="text-xs font-black text-rose-600">{activeAlertsOnMap} en curso</div>
            </div>
          </div>

          <div className="glass-card px-3 py-2.5 rounded-2xl pointer-events-auto border border-white/70 shadow-sm flex items-center gap-2.5 bg-white/75 backdrop-blur-lg">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 flex items-center justify-center">
              <RadioTower className="w-4 h-4 text-emerald-600" />
            </div>
            <div>
              <div className="text-[8px] font-mono text-[#243168]/50 uppercase font-black">Cámaras IA</div>
              <div className="text-xs font-black text-emerald-700">100% Online</div>
            </div>
          </div>
        </div>

        {/* Dynamic bottom telemetry HUD Overlay floating above Leaflet */}
        {selectedCamera && (
          <div className="absolute bottom-4 left-4 right-4 bg-white/80 backdrop-blur-xl p-4 rounded-[24px] border border-white/75 shadow-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-3 z-[1000] animate-fadeIn">
            <div className="flex items-center gap-3">
              <div
                className="w-11 h-11 rounded-2xl flex items-center justify-center font-bold text-sm text-slate-800 shadow-sm border border-white"
                style={{
                  backgroundColor:
                    selectedCamera.status === 'normal'
                      ? '#D7E0AB'
                      : selectedCamera.status === 'advertencia'
                      ? '#FEE5CF'
                      : '#FADCE4',
                }}
              >
                📸
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-[#243168] text-sm">{selectedCamera.name}</span>
                  <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded text-[9px] uppercase font-mono font-black border border-emerald-200">
                    ACTIVA
                  </span>
                </div>
                <p className="text-xs text-[#243168]/70">
                  Comuna: <span className="font-bold text-[#243168]">{selectedCamera.commune}</span> • Detecciones Totales Hoy: <span className="font-black text-[#243168]">{selectedCamera.detections}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-6 text-xs">
              <div>
                <div className="text-[#243168]/40 font-mono text-[9px] uppercase font-black">Nivel de Velocidad</div>
                <div className="font-extrabold text-[#243168] flex items-center gap-1.5 mt-0.5">
                  <span className={`w-2.5 h-2.5 rounded-full ${selectedCamera.avgSpeed > 25 ? 'bg-[#FADCE4]' : 'bg-[#D7E0AB]'}`} />
                  {selectedCamera.avgSpeed} km/h prom.
                </div>
              </div>
              <div>
                <div className="text-[#243168]/40 font-mono text-[9px] uppercase font-black">Infracciones IA</div>
                <div className={`font-black mt-0.5 ${selectedCamera.activeAlerts > 0 ? 'text-rose-600' : 'text-[#243168]/70'}`}>
                  {selectedCamera.activeAlerts > 0 ? `${selectedCamera.activeAlerts} alertas` : 'Sin infracciones'}
                </div>
              </div>
            </div>

            <div className="flex gap-2 w-full md:w-auto">
              <button
                onClick={() => setSelectedCamera(null)}
                className="flex-1 md:flex-none px-4 py-2 bg-[#243168] text-white font-extrabold rounded-2xl text-xs shadow-md hover:opacity-90 transition-opacity"
              >
                Cerrar HUD
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Color legends and operational notes */}
      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs border-t border-[#243168]/10 pt-3 z-10 justify-between items-center">
        <div className="flex flex-wrap gap-x-4">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#D7E0AB] border border-white" />
            <span className="text-[#243168]/70 font-semibold">Verde = Normal (&lt; 20 km/h)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#A8A3F6] border border-white" />
            <span className="text-[#243168]/70 font-semibold">Amarillo = Advertencia (20-25 km/h)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FADCE4] border border-white" />
            <span className="text-[#243168]/70 font-semibold">Rojo = Exceso de Velocidad (&gt; 25 km/h)</span>
          </div>
        </div>

        <div className="text-[10px] text-[#243168]/40 font-mono flex items-center gap-1 bg-white/25 px-2.5 py-1 rounded-xl border border-white/40">
          <Cpu className="w-3.5 h-3.5 text-[#A8A3F6]" /> Red interconectada de 7 Comunas
        </div>
      </div>
    </div>
  );
}
