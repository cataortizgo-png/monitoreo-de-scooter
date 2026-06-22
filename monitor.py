import cv2, time, math, numpy as np, psycopg2
from collections import defaultdict
from pathlib import Path
from datetime import datetime
from ultralytics import YOLO

MODEL_PATH = "runs/detect/runs/detect/scooter_final-2/weights/best.pt"
FALLBACK_MODEL = "runs/detect/runs/detect/dataset-2/weights/best.pt"
CONFIDENCE = 0.35
SPEED_LIMIT_KMH = 25
PIXELS_TO_METERS = 0.05

DB = {"host": "localhost", "port": 5432, "dbname": "scooter_db", "user": "scooter_admin", "password": "scooter_pass_2026"}
ZONA_ID = 1
LAT_DEFAULT = -33.4569
LNG_DEFAULT = -70.6483
SAVE_SNAPSHOT_EVERY = 30
SNAPSHOTS_DIR = Path(__file__).parent / "snapshots"
SNAPSHOTS_DIR.mkdir(exist_ok=True)

BASE = Path(__file__).parent
model_path = BASE / MODEL_PATH
if not model_path.exists():
    model_path = BASE / FALLBACK_MODEL
    if not model_path.exists():
        model_path = BASE / "yolo11s.pt"

print(f"Cargando modelo: {model_path}")
model = YOLO(str(model_path))

track_history = defaultdict(lambda: [])
speed_history = defaultdict(lambda: [])
logged_events = set()
frame_count = 0

def get_db():
    return psycopg2.connect(**DB)

def estimate_speed(track, fps, ppm=PIXELS_TO_METERS):
    if len(track) < 8:
        return 0.0
    recent = track[-8:]
    dx = recent[-1][0] - recent[0][0]
    dy = recent[-1][1] - recent[0][1]
    pixels = math.hypot(dx, dy)
    dt = (len(recent) - 1) / fps
    if dt <= 0:
        return 0.0
    meters = pixels * ppm
    return (meters / dt) * 3.6

def guardar_deteccion(velocidad, excedido, snapshot_path=None):
    try:
        conn = get_db()
        cur = conn.cursor()
        cur.execute(
            "INSERT INTO deteccion (zona_id, latitud, longitud, velocidad_kmh, tipo_patinete, fuente) VALUES (%s, %s, %s, %s, 'electrico', 'camara') RETURNING id",
            (ZONA_ID, LAT_DEFAULT, LNG_DEFAULT, velocidad),
        )
        det_id = cur.fetchone()[0]
        if excedido and velocidad > 0:
            cur.execute(
                "INSERT INTO evento_alerta (deteccion_id, tipo, descripcion, estado) VALUES (%s, 'exceso_velocidad', %s, 'activo')",
                (det_id, f"Patinete a {velocidad:.1f} km/h (limite {SPEED_LIMIT_KMH} km/h)"),
            )
        if frame_count % 50 == 0:
            cur.execute(
                "INSERT INTO densidad_zona (zona_id, cantidad_patinetes) VALUES (%s, (SELECT COUNT(*) FROM deteccion WHERE detectado_en > NOW() - INTERVAL '5 minutes'))",
                (ZONA_ID,),
            )
        conn.commit()
        cur.close()
        conn.close()
    except Exception as e:
        print(f"DB error: {e}")

cap = cv2.VideoCapture(0)
if not cap.isOpened():
    cap = cv2.VideoCapture(0, cv2.CAP_DSHOW)

fps = cap.get(cv2.CAP_PROP_FPS) or 30
print(f"Monitor iniciado (zona {ZONA_ID}). Presiona 'q' para salir.")
print(f"Limite de velocidad: {SPEED_LIMIT_KMH} km/h")

while True:
    ret, frame = cap.read()
    if not ret:
        break

    frame_count += 1
    start = time.time()
    results = model.track(frame, persist=True, conf=CONFIDENCE, iou=0.5, tracker="botsort.yaml", verbose=False)
    end = time.time()
    current_fps = 1.0 / (end - start) if (end - start) > 0 else 30

    if results[0].boxes is not None:
        boxes = results[0].boxes.xywh.cpu()
        track_ids = results[0].boxes.id
        clss = results[0].boxes.cls.cpu()

        if track_ids is not None:
            track_ids = track_ids.cpu().tolist()
            for box, tid, cls in zip(boxes, track_ids, clss):
                if int(cls) != 0:
                    continue
                x, y, w, h = box.tolist()
                cx, cy = x, y

                track = track_history[tid]
                track.append((float(cx), float(cy)))
                if len(track) > 30:
                    track.pop(0)

                speed = estimate_speed(track, current_fps)
                speed_history[tid].append(speed)
                avg_speed = np.mean(speed_history[tid][-5:]) if speed_history[tid] else 0

                x1 = int(x - w / 2)
                y1 = int(y - h / 2)
                x2 = int(x + w / 2)
                y2 = int(y + h / 2)

                exceeded = avg_speed > SPEED_LIMIT_KMH
                if avg_speed > 0 and tid not in logged_events:
                    logged_events.add(tid)
                    snapshot = None
                    if frame_count % SAVE_SNAPSHOT_EVERY == 0 or exceeded:
                        ts = datetime.now().strftime("%Y%m%d_%H%M%S")
                        fname = f"scooter_{ts}_tid{tid}.jpg"
                        cv2.imwrite(str(SNAPSHOTS_DIR / fname), frame)
                        snapshot = f"snapshots/{fname}"
                    guardar_deteccion(avg_speed, exceeded, snapshot)

                color = (0, 0, 255) if exceeded else (0, 255, 0)
                label = f"!EXCESO {avg_speed:.1f} km/h" if exceeded else f"Scooter {avg_speed:.1f} km/h"

                cv2.rectangle(frame, (x1, y1), (x2, y2), color, 2)
                cv2.putText(frame, label, (x1, y1 - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.6, color, 2)

                if len(track) > 1:
                    pts = np.array(track, dtype=np.int32).reshape((-1, 1, 2))
                    cv2.polylines(frame, [pts], False, color, 2)

    cv2.putText(frame, f"FPS: {current_fps:.1f}", (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)
    cv2.putText(frame, f"Limite: {SPEED_LIMIT_KMH} km/h", (10, 60), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)

    cv2.imshow("Monitor de Monopatines", frame)
    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

cap.release()
cv2.destroyAllWindows()
