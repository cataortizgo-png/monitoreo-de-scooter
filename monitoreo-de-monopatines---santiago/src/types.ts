export interface Scooter {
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

export interface CameraFeed {
  id: string;
  name: string;
  commune: string;
  scooterCount: number;
  status: 'connected' | 'offline';
  streamUrl: string; // fallback or placeholder
  infractionsCount: number;
  isInspecting?: boolean;
}

export interface DetectionEvent {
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

export interface AlertEvent {
  id: string;
  scooterCode: string;
  type: 'Sidewalk Riding' | 'Multiple Riders' | 'Speeding' | 'No Helmet' | 'Geofence Violation' | 'Critical Battery';
  severity: 'critical' | 'moderate' | 'info';
  timestamp: string;
  location: string;
  commune: string;
  status: 'unresolved' | 'dispatching' | 'resolved';
}

export interface CommuneMetric {
  name: string;
  activeScooters: number;
  occupancyRate: number;
  infractionsToday: number;
  color: string;
}
