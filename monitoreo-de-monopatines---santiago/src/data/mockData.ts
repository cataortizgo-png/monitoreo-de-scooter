import { Scooter, CameraFeed, DetectionEvent, AlertEvent, CommuneMetric } from '../types';

export const initialScooters: Scooter[] = [
  { id: '1', code: 'STGO-LM-041', operator: 'Lime', battery: 84, lat: -33.421, lng: -70.612, commune: 'Providencia', status: 'active', speed: 18, lastActive: 'Hace 2 min', riderCount: 1, helmetDetected: true },
  { id: '2', code: 'STGO-WH-218', operator: 'Whoosh', battery: 92, lat: -33.411, lng: -70.589, commune: 'Las Condes', status: 'active', speed: 22, lastActive: 'Hace 1 min', riderCount: 1, helmetDetected: true },
  { id: '3', code: 'STGO-CB-704', operator: 'Cabify', battery: 45, lat: -33.428, lng: -70.602, commune: 'Providencia', status: 'active', speed: 27, lastActive: 'Ahora', riderCount: 2, helmetDetected: false },
  { id: '4', code: 'STGO-LM-109', operator: 'Lime', battery: 18, lat: -33.441, lng: -70.651, commune: 'Santiago Centro', status: 'charging', speed: 0, lastActive: 'Hace 45 min', riderCount: 0, helmetDetected: false },
  { id: '5', code: 'STGO-WH-095', operator: 'Whoosh', battery: 71, lat: -33.456, lng: -70.598, commune: 'Ñuñoa', status: 'active', speed: 12, lastActive: 'Hace 5 min', riderCount: 1, helmetDetected: true },
  { id: '6', code: 'STGO-GR-312', operator: 'Grin', battery: 59, lat: -33.402, lng: -70.575, commune: 'Vitacura', status: 'reserved', speed: 0, lastActive: 'Hace 10 min', riderCount: 0, helmetDetected: false },
  { id: '7', code: 'STGO-LM-388', operator: 'Lime', battery: 88, lat: -33.415, lng: -70.592, commune: 'Las Condes', status: 'active', speed: 15, lastActive: 'Hace 3 min', riderCount: 1, helmetDetected: false },
  { id: '8', code: 'STGO-CB-112', operator: 'Cabify', battery: 12, lat: -33.445, lng: -70.628, commune: 'Santiago Centro', status: 'inactive', speed: 0, lastActive: 'Hace 2 horas', riderCount: 0, helmetDetected: false },
  { id: '9', code: 'STGO-WH-440', operator: 'Whoosh', battery: 65, lat: -33.424, lng: -70.618, commune: 'Providencia', status: 'active', speed: 19, lastActive: 'Hace 8 min', riderCount: 1, helmetDetected: true },
  { id: '10', code: 'STGO-LM-005', operator: 'Lime', battery: 96, lat: -33.398, lng: -70.569, commune: 'Vitacura', status: 'active', speed: 25, lastActive: 'Ahora', riderCount: 1, helmetDetected: true },
];

export const initialCameras: CameraFeed[] = [
  { id: 'cam-1', name: 'Av. Providencia / Tobalaba', commune: 'Providencia', scooterCount: 14, status: 'connected', streamUrl: 'prov_toba', infractionsCount: 2 },
  { id: 'cam-2', name: 'Aurelio González / Nueva Costanera', commune: 'Vitacura', scooterCount: 6, status: 'connected', streamUrl: 'vit_costa', infractionsCount: 0 },
  { id: 'cam-3', name: 'Isidora Goyenechea / El Golf', commune: 'Las Condes', scooterCount: 18, status: 'connected', streamUrl: 'lc_isidora', infractionsCount: 4 },
  { id: 'cam-4', name: 'Av. Irarrázaval / Plaza Ñuñoa', commune: 'Ñuñoa', scooterCount: 8, status: 'connected', streamUrl: 'nun_plaza', infractionsCount: 1 },
  { id: 'cam-5', name: 'Plaza Baquedano / Alameda', commune: 'Santiago Centro', scooterCount: 11, status: 'connected', streamUrl: 'stgo_baq', infractionsCount: 3 },
  { id: 'cam-6', name: 'Vitacura / Alonso de Córdova', commune: 'Vitacura', scooterCount: 4, status: 'offline', streamUrl: 'vit_alonso', infractionsCount: 0 }
];

export const initialDetections: DetectionEvent[] = [
  { id: 'det-1', scooterCode: 'STGO-WH-218', operator: 'Whoosh', timestamp: '16:48:10', location: 'Isidora Goyenechea', commune: 'Las Condes', speed: 22, helmetWorn: true, status: 'approved' },
  { id: 'det-2', scooterCode: 'STGO-CB-704', operator: 'Cabify', timestamp: '16:47:32', location: 'Av. Holanda con Providencia', commune: 'Providencia', speed: 27, helmetWorn: false, status: 'warning' },
  { id: 'det-3', scooterCode: 'STGO-LM-388', operator: 'Lime', timestamp: '16:46:15', location: 'Parque Araucano Escalinatas', commune: 'Las Condes', speed: 15, helmetWorn: false, status: 'warning' },
  { id: 'det-4', scooterCode: 'STGO-WH-440', operator: 'Whoosh', timestamp: '16:45:01', location: 'Av. Suecia con 11 de Septiembre', commune: 'Providencia', speed: 19, helmetWorn: true, status: 'approved' },
  { id: 'det-5', scooterCode: 'STGO-LM-041', operator: 'Lime', timestamp: '16:43:50', location: 'Pedro de Valdivia Sur', commune: 'Providencia', speed: 18, helmetWorn: true, status: 'approved' },
  { id: 'det-6', scooterCode: 'STGO-GR-102', operator: 'Grin', timestamp: '16:41:12', location: 'Plaza Italia Norte', commune: 'Santiago Centro', speed: 32, helmetWorn: false, status: 'restricted' }
];

export const initialAlerts: AlertEvent[] = [
  { id: 'alt-1', scooterCode: 'STGO-CB-704', type: 'Multiple Riders', severity: 'critical', timestamp: '16:47:32', location: 'Av. Holanda con Providencia', commune: 'Providencia', status: 'dispatching' },
  { id: 'alt-2', scooterCode: 'STGO-GR-102', type: 'Speeding', severity: 'critical', timestamp: '16:41:12', location: 'Plaza Italia Norte', commune: 'Santiago Centro', status: 'unresolved' },
  { id: 'alt-3', scooterCode: 'STGO-LM-415', type: 'Sidewalk Riding', severity: 'moderate', timestamp: '16:38:40', location: 'Alonso de Córdova fte. 3200', commune: 'Vitacura', status: 'resolved' },
  { id: 'alt-4', scooterCode: 'STGO-WH-119', type: 'No Helmet', severity: 'info', timestamp: '16:32:05', location: 'Av. Irarrázaval 2400', commune: 'Ñuñoa', status: 'resolved' },
  { id: 'alt-5', scooterCode: 'STGO-LM-109', type: 'Critical Battery', severity: 'moderate', timestamp: '16:05:12', location: 'Paseo Ahumada esq. Huérfanos', commune: 'Santiago Centro', status: 'unresolved' }
];

export const communeMetrics: CommuneMetric[] = [
  { name: 'Las Condes', activeScooters: 342, occupancyRate: 78, infractionsToday: 21, color: '#CFC3FF' },
  { name: 'Providencia', activeScooters: 418, occupancyRate: 84, infractionsToday: 34, color: '#FBC6BE' },
  { name: 'Vitacura', activeScooters: 189, occupancyRate: 62, infractionsToday: 8, color: '#D7E0AB' },
  { name: 'Ñuñoa', activeScooters: 231, occupancyRate: 70, infractionsToday: 15, color: '#FEE5CF' },
  { name: 'Santiago Centro', activeScooters: 395, occupancyRate: 89, infractionsToday: 41, color: '#FADCE4' }
];

// Helper to generate dynamic live data simulations
export const generateNewDetection = (): DetectionEvent => {
  const codes = ['STGO-LM-404', 'STGO-WH-992', 'STGO-CB-125', 'STGO-GR-712', 'STGO-LM-088'];
  const operators: ('Lime' | 'Whoosh' | 'Cabify' | 'Grin')[] = ['Lime', 'Whoosh', 'Cabify', 'Grin'];
  const places = [
    { commune: 'Providencia', location: 'Av. Andrés Bello / Nueva de Lyon' },
    { commune: 'Las Condes', location: 'El Golf / Apoquindo' },
    { commune: 'Vitacura', location: 'Bicentenario fte. Municipalidad' },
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

  return {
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
};

export const generateNewAlert = (det: DetectionEvent): AlertEvent | null => {
  if (det.status === 'approved') return null;

  let type: AlertEvent['type'] = 'Sidewalk Riding';
  let severity: AlertEvent['severity'] = 'moderate';

  if (det.speed > 28) {
    type = 'Speeding';
    severity = 'critical';
  } else if (!det.helmetWorn) {
    type = 'No Helmet';
    severity = 'info';
  } else if (Math.random() > 0.7) {
    type = 'Multiple Riders';
    severity = 'critical';
  } else if (Math.random() > 0.8) {
    type = 'Geofence Violation';
    severity = 'critical';
  }

  return {
    id: `alt-live-${Date.now()}`,
    scooterCode: det.scooterCode,
    type,
    severity,
    timestamp: det.timestamp,
    location: det.location,
    commune: det.commune,
    status: 'unresolved'
  };
};
