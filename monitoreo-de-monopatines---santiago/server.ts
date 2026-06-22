import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';

// Types representation matching client types exactly
interface Scooter {
  id: string;
  code: string;
  operator: 'Lime' | 'Whoosh' | 'Cabify' | 'Grin';
  battery: number;
  lat: number;
  lng: number;
  commune: string;
  status: 'active' | 'inactive' | 'charging' | 'reserved';
  speed: number;
  lastActive: string;
  riderCount: number;
  helmetDetected: boolean;
}

interface CameraFeed {
  id: string;
  name: string;
  commune: string;
  scooterCount: number;
  status: 'connected' | 'offline';
  streamUrl: string;
  infractionsCount: number;
}

interface DetectionEvent {
  id: string;
  scooterCode: string;
  operator: 'Lime' | 'Whoosh' | 'Cabify' | 'Grin';
  timestamp: string;
  location: string;
  commune: string;
  speed: number;
  helmetWorn: boolean;
  status: 'approved' | 'restricted' | 'warning';
}

interface AlertEvent {
  id: string;
  scooterCode: string;
  type: 'Sidewalk Riding' | 'Multiple Riders' | 'Speeding' | 'No Helmet' | 'Geofence Violation' | 'Critical Battery';
  severity: 'critical' | 'moderate' | 'info';
  timestamp: string;
  location: string;
  commune: string;
  status: 'unresolved' | 'dispatching' | 'resolved';
}

interface CommuneMetric {
  name: string;
  activeScooters: number;
  occupancyRate: number;
  infractionsToday: number;
  color: string;
}

// In-memory persistent database states on Express server
let scooters: Scooter[] = [
  { id: '1', code: 'STGO-LM-041', operator: 'Lime', battery: 84, lat: -33.4253, lng: -70.6135, commune: 'Providencia', status: 'active', speed: 18, lastActive: 'Hace 2 min', riderCount: 1, helmetDetected: true },
  { id: '2', code: 'STGO-WH-218', operator: 'Whoosh', battery: 92, lat: -33.4121, lng: -70.5694, commune: 'Las Condes', status: 'active', speed: 22, lastActive: 'Hace 1 min', riderCount: 1, helmetDetected: true },
  { id: '3', code: 'STGO-CB-704', operator: 'Cabify', battery: 45, lat: -33.4253, lng: -70.6135, commune: 'Providencia', status: 'active', speed: 27, lastActive: 'Ahora', riderCount: 2, helmetDetected: false },
  { id: '4', code: 'STGO-LM-109', operator: 'Lime', battery: 18, lat: -33.4489, lng: -70.6693, commune: 'Santiago Centro', status: 'charging', speed: 0, lastActive: 'Hace 45 min', riderCount: 0, helmetDetected: false },
  { id: '5', code: 'STGO-WH-095', operator: 'Whoosh', battery: 71, lat: -33.4569, lng: -70.6033, commune: 'Ñuñoa', status: 'active', speed: 12, lastActive: 'Hace 5 min', riderCount: 1, helmetDetected: true },
  { id: '6', code: 'STGO-GR-312', operator: 'Grin', battery: 59, lat: -33.402, lng: -70.575, commune: 'Vitacura', status: 'reserved', speed: 0, lastActive: 'Hace 10 min', riderCount: 0, helmetDetected: false },
  { id: '7', code: 'STGO-LM-388', operator: 'Lime', battery: 88, lat: -33.4121, lng: -70.5694, commune: 'Las Condes', status: 'active', speed: 15, lastActive: 'Hace 3 min', riderCount: 1, helmetDetected: false },
  { id: '8', code: 'STGO-CB-112', operator: 'Cabify', battery: 12, lat: -33.4489, lng: -70.6693, commune: 'Santiago Centro', status: 'inactive', speed: 0, lastActive: 'Hace 2 horas', riderCount: 0, helmetDetected: false },
  { id: '9', code: 'STGO-WH-440', operator: 'Whoosh', battery: 65, lat: -33.4253, lng: -70.6135, commune: 'Providencia', status: 'active', speed: 19, lastActive: 'Hace 8 min', riderCount: 1, helmetDetected: true },
  { id: '10', code: 'STGO-LM-005', operator: 'Lime', battery: 96, lat: -33.402, lng: -70.569, commune: 'Vitacura', status: 'active', speed: 25, lastActive: 'Ahora', riderCount: 1, helmetDetected: true },
];

let cameras: CameraFeed[] = [
  { id: 'cam-1', name: 'Av. Providencia / Tobalaba', commune: 'Providencia', scooterCount: 14, status: 'connected', streamUrl: 'prov_toba', infractionsCount: 2 },
  { id: 'cam-2', name: 'Aurelio González / Nueva Costanera', commune: 'Vitacura', scooterCount: 6, status: 'connected', streamUrl: 'vit_costa', infractionsCount: 0 },
  { id: 'cam-3', name: 'Isidora Goyenechea / El Golf', commune: 'Las Condes', scooterCount: 18, status: 'connected', streamUrl: 'lc_isidora', infractionsCount: 4 },
  { id: 'cam-4', name: 'Av. Irarrázaval / Plaza Ñuñoa', commune: 'Ñuñoa', scooterCount: 8, status: 'connected', streamUrl: 'nun_plaza', infractionsCount: 1 },
  { id: 'cam-5', name: 'Plaza Baquedano / Alameda', commune: 'Santiago Centro', scooterCount: 11, status: 'connected', streamUrl: 'stgo_baq', infractionsCount: 3 },
  { id: 'cam-6', name: 'Vitacura / Alonso de Córdova', commune: 'Vitacura', scooterCount: 4, status: 'offline', streamUrl: 'vit_alonso', infractionsCount: 0 }
];

let detections: DetectionEvent[] = [
  { id: 'det-1', scooterCode: 'STGO-WH-218', operator: 'Whoosh', timestamp: '16:48:10', location: 'Isidora Goyenechea', commune: 'Las Condes', speed: 22, helmetWorn: true, status: 'approved' },
  { id: 'det-2', scooterCode: 'STGO-CB-704', operator: 'Cabify', timestamp: '16:47:32', location: 'Av. Holanda con Providencia', commune: 'Providencia', speed: 27, helmetWorn: false, status: 'warning' },
  { id: 'det-3', scooterCode: 'STGO-LM-388', operator: 'Lime', timestamp: '16:46:15', location: 'Parque Araucano Escalinatas', commune: 'Las Condes', speed: 15, helmetWorn: false, status: 'warning' },
  { id: 'det-4', scooterCode: 'STGO-WH-440', operator: 'Whoosh', timestamp: '16:45:01', location: 'Av. Suecia con 11 de Septiembre', commune: 'Providencia', speed: 19, helmetWorn: true, status: 'approved' },
  { id: 'det-5', scooterCode: 'STGO-LM-041', operator: 'Lime', timestamp: '16:43:50', location: 'Pedro de Valdivia Sur', commune: 'Providencia', speed: 18, helmetWorn: true, status: 'approved' },
  { id: 'det-6', scooterCode: 'STGO-GR-102', operator: 'Grin', timestamp: '16:41:12', location: 'Plaza Italia Norte', commune: 'Santiago Centro', speed: 32, helmetWorn: false, status: 'restricted' }
];

let alerts: AlertEvent[] = [
  { id: 'alt-1', scooterCode: 'STGO-CB-704', type: 'Multiple Riders', severity: 'critical', timestamp: '16:47:32', location: 'Av. Holanda con Providencia', commune: 'Providencia', status: 'dispatching' },
  { id: 'alt-2', scooterCode: 'STGO-GR-102', type: 'Speeding', severity: 'critical', timestamp: '16:41:12', location: 'Plaza Italia Norte', commune: 'Santiago Centro', status: 'unresolved' },
  { id: 'alt-3', scooterCode: 'STGO-LM-415', type: 'Sidewalk Riding', severity: 'moderate', timestamp: '16:38:40', location: 'Alonso de Córdova fte. 3200', commune: 'Vitacura', status: 'resolved' },
  { id: 'alt-4', scooterCode: 'STGO-WH-119', type: 'No Helmet', severity: 'info', timestamp: '16:32:05', location: 'Av. Irarrázaval 2400', commune: 'Ñuñoa', status: 'resolved' },
  { id: 'alt-5', scooterCode: 'STGO-LM-109', type: 'Critical Battery', severity: 'moderate', timestamp: '16:05:12', location: 'Paseo Ahumada esq. Huérfanos', commune: 'Santiago Centro', status: 'unresolved' }
];

let communeMetrics: CommuneMetric[] = [
  { name: 'Las Condes', activeScooters: 342, occupancyRate: 78, infractionsToday: 21, color: '#CFC3FF' },
  { name: 'Providencia', activeScooters: 418, occupancyRate: 84, infractionsToday: 34, color: '#FBC6BE' },
  { name: 'Vitacura', activeScooters: 189, occupancyRate: 62, infractionsToday: 8, color: '#D7E0AB' },
  { name: 'Ñuñoa', activeScooters: 231, occupancyRate: 70, infractionsToday: 15, color: '#FEE5CF' },
  { name: 'Santiago Centro', activeScooters: 395, occupancyRate: 89, infractionsToday: 41, color: '#FADCE4' }
];

// Helper to simulate city telemetry ticking on backend
setInterval(() => {
  // Generate random simulation event
  const codes = ['STGO-LM-404', 'STGO-WH-992', 'STGO-CB-125', 'STGO-GR-712', 'STGO-LM-088'];
  const operators: ('Lime' | 'Whoosh' | 'Cabify' | 'Grin')[] = ['Lime', 'Whoosh', 'Cabify', 'Grin'];
  const places = [
    { commune: 'Providencia', location: 'Av. Andrés Bello / Nueva de Lyon' },
    { commune: 'Las Condes', location: 'El Golf / Apoquindo' },
    { commune: 'Vitacura', location: 'Bicentenario de Vitacura' },
    { commune: 'Ñuñoa', location: 'Av. Italia / Santa Isabel' },
    { commune: 'Santiago Centro', location: 'Parque Forestal / Bellas Artes' }
  ];

  const randomIdx = Math.floor(Math.random() * codes.length);
  const randomPlace = places[Math.floor(Math.random() * places.length)];
  const speed = Math.floor(Math.random() * 21) + 10; // 10 to 30 km/h
  const helmetWorn = Math.random() > 0.3;
  const status = speed > 28 ? 'restricted' : (!helmetWorn ? 'warning' : 'approved');

  const now = new Date();
  const timestamp = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;

  const newDet: DetectionEvent = {
    id: `det-live-${Date.now()}`,
    scooterCode: codes[randomIdx],
    operator: operators[Math.floor(Math.random() * operators.length)],
    timestamp,
    location: randomPlace.location,
    commune: randomPlace.commune,
    speed,
    helmetWorn,
    status
  };

  // Add detection
  detections = [newDet, ...detections.slice(0, 19)];

  // Create corresponding alert if applicable
  if (status !== 'approved') {
    let type: AlertEvent['type'] = 'Sidewalk Riding';
    let severity: AlertEvent['severity'] = 'moderate';

    if (speed > 28) {
      type = 'Speeding';
      severity = 'critical';
    } else if (!helmetWorn) {
      type = 'No Helmet';
      severity = 'info';
    } else if (Math.random() > 0.6) {
      type = 'Multiple Riders';
      severity = 'critical';
    }

    const possibleAlert: AlertEvent = {
      id: `alt-live-${Date.now()}`,
      scooterCode: newDet.scooterCode,
      type,
      severity,
      timestamp: newDet.timestamp,
      location: newDet.location,
      commune: newDet.commune,
      status: 'unresolved'
    };

    alerts = [possibleAlert, ...alerts.slice(0, 24)];

    // Update camera infractions counts as well
    cameras = cameras.map(c => {
      if (c.commune === newDet.commune) {
        return {
          ...c,
          scooterCount: c.scooterCount + 1,
          infractionsCount: c.infractionsCount + 1
        };
      }
      return c;
    });

    // Also update zone metrics infractions
    communeMetrics = communeMetrics.map(z => {
      if (z.name === newDet.commune) {
        return {
          ...z,
          infractionsToday: z.infractionsToday + 1,
          activeScooters: z.activeScooters + 1
        };
      }
      return z;
    });
  } else {
    // Standard update
    cameras = cameras.map(c => {
      if (c.commune === newDet.commune) {
        return {
          ...c,
          scooterCount: Math.max(1, c.scooterCount + (Math.random() > 0.5 ? 1 : -1))
        };
      }
      return c;
    });
  }

  // Also random jitter coordinates of existing scooters
  scooters = scooters.map(scoot => {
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

}, 4500);

// Initialize Express Server
async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route endpoints requested by the user
  app.get('/api/dashboard', (req, res) => {
    res.json({ scooters });
  });

  app.get('/api/detecciones', (req, res) => {
    res.json({ detections });
  });

  app.get('/api/alertas', (req, res) => {
    res.json({ alerts });
  });

  app.get('/api/zonas', (req, res) => {
    res.json({ communeMetrics });
  });

  app.get('/api/camaras', (req, res) => {
    res.json({ cameras });
  });

  // Endpoints to resolve alerts on the backend so state is synchronized nicely
  app.post('/api/alertas/:id/resolver', (req, res) => {
    const { id } = req.params;
    const { action } = req.body;
    
    alerts = alerts.map(a => {
      if (a.id === id) {
        return {
          ...a,
          status: action === 'dispatch' ? 'dispatching' : 'resolved'
        };
      }
      return a;
    });

    if (action === 'dispatch') {
      setTimeout(() => {
        alerts = alerts.map(a => {
          if (a.id === id) {
            return { ...a, status: 'resolved' };
          }
          return a;
        });
      }, 9000);
    }

    res.json({ success: true, alerts });
  });

  // Hot module replacement or static asset serve configuration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Smart monitoring server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
