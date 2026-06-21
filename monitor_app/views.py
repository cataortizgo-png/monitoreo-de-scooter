from django.shortcuts import render, redirect
from django.db import connection
from django.http import JsonResponse, StreamingHttpResponse
from django.views.decorators.http import require_http_methods
from django.conf import settings
import json
import random
import math
import time
import cv2
import threading
import numpy as np
from collections import defaultdict
from pathlib import Path
from datetime import datetime, timedelta
from ultralytics import YOLO

# ─── YOLO model (load once) ──────────────────────────

BASE_DIR = Path(__file__).parent.parent
MODEL_PATH = BASE_DIR / "runs/detect/runs/detect/scooter_final-2/weights/best.pt"
FALLBACK_MODEL = BASE_DIR / "runs/detect/runs/detect/dataset-2/weights/best.pt"

model_path = MODEL_PATH if MODEL_PATH.exists() else (FALLBACK_MODEL if FALLBACK_MODEL.exists() else BASE_DIR / "yolo11s.pt")
print(f"[video-feed] Cargando modelo YOLO: {model_path}")
model = YOLO(str(model_path))

SPEED_LIMIT_KMH = 25
PIXELS_TO_METERS = 0.05
CONFIDENCE = 0.35
ZONA_ID = 1
LAT_DEFAULT = -33.4569
LNG_DEFAULT = -70.6483

track_history = defaultdict(lambda: [])
speed_history = defaultdict(lambda: [])
logged_events = set()
camera_lock = threading.Lock()
frame_counter = [0]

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

def guardar_deteccion_yolo(velocidad, excedido):
    try:
        with connection.cursor() as c:
            c.execute(
                "INSERT INTO deteccion (zona_id, latitud, longitud, velocidad_kmh, tipo_patinete, fuente) VALUES (%s, %s, %s, %s, 'electrico', 'camara') RETURNING id",
                [ZONA_ID, LAT_DEFAULT, LNG_DEFAULT, velocidad],
            )
            det_id = c.fetchone()[0]
            if excedido and velocidad > 0:
                c.execute(
                    "INSERT INTO evento_alerta (deteccion_id, tipo, descripcion, estado) VALUES (%s, 'exceso_velocidad', %s, 'activo')",
                    [det_id, f"Patinete a {velocidad:.1f} km/h (limite {SPEED_LIMIT_KMH} km/h)"],
                )
            if frame_counter[0] % 50 == 0:
                c.execute(
                    "INSERT INTO densidad_zona (zona_id, cantidad_patinetes) VALUES (%s, (SELECT COUNT(*) FROM deteccion WHERE detectado_en > NOW() - INTERVAL '5 minutes'))",
                    [ZONA_ID],
                )
    except Exception as e:
        print(f"[video-feed] DB error: {e}")

# ─── helper ───────────────────────────────────────────

def dictfetchall(cursor):
    cols = [col[0] for col in cursor.description]
    return [dict(zip(cols, row)) for row in cursor.fetchall()]

# ─── HTML views ───────────────────────────────────────

def login_view(request):
    if request.method == "POST":
        email = request.POST.get("username")
        pw = request.POST.get("password")
        with connection.cursor() as c:
            c.execute("SELECT id, nombre, mail, rol FROM municipalidad_user WHERE mail=%s AND password=crypt(%s, password)", [email, pw])
            u = c.fetchone()
        if u:
            request.session["user_id"] = u[0]
            request.session["user_name"] = u[1]
            return redirect("dashboard")
        return render(request, "monitor_app/login.html", {"error": "Credenciales inválidas"})
    return render(request, "monitor_app/login.html")


def logout_view(request):
    request.session.flush()
    return redirect("login")


def dashboard(request):
    if "user_id" not in request.session:
        return redirect("login")
    return render(request, "monitor_app/dashboard.html")


def detecciones_list(request):
    if "user_id" not in request.session:
        return redirect("login")
    return render(request, "monitor_app/detecciones.html")


def alertas_list(request):
    if "user_id" not in request.session:
        return redirect("login")
    return render(request, "monitor_app/alertas.html")


def zonas_list(request):
    if "user_id" not in request.session:
        return redirect("login")
    return render(request, "monitor_app/zonas.html")


def super_dashboard(request):
    return render(request, "monitor_app/super_dashboard.html")


def smartcity_spa(request):
    return render(request, "monitor_app/smartcity.html")


# ─── API endpoints (original) ─────────────────────────

@require_http_methods(["POST"])
def api_login(request):
    import json
    data = json.loads(request.body)
    email = data.get("username")
    pw = data.get("password")
    with connection.cursor() as c:
        c.execute("SELECT id, nombre, mail, rol FROM municipalidad_user WHERE mail=%s AND password=crypt(%s, password)", [email, pw])
        u = c.fetchone()
    if u:
        return JsonResponse({"token": f"tok-{u[0]}", "user": {"id": u[0], "nombre": u[1], "mail": u[2], "rol": u[3]}})
    return JsonResponse({"error": "Credenciales invalidas"}, status=401)


def api_dashboard(request):
    with connection.cursor() as c:
        c.execute("SELECT COUNT(*) FROM deteccion")
        total = c.fetchone()[0]
        c.execute("SELECT COUNT(*) FROM evento_alerta WHERE estado != 'resuelta'")
        alertas = c.fetchone()[0]
        c.execute("SELECT COALESCE(AVG(velocidad_kmh),0) FROM deteccion")
        vel_prom = round(c.fetchone()[0], 1)
        c.execute("SELECT COUNT(*) FROM zona")
        zonas = c.fetchone()[0]
        c.execute("SELECT COUNT(*) FROM deteccion WHERE detectado_en >= NOW() - INTERVAL '24 hours'")
        ult24h = c.fetchone()[0]
        c.execute("SELECT EXTRACT(HOUR FROM detectado_en) as hora, COUNT(*) as total FROM deteccion GROUP BY hora ORDER BY hora")
        chart = dictfetchall(c)
        c.execute("""
            SELECT d.id, d.velocidad_kmh as velocidad, d.detectado_en as fecha_deteccion,
                   (SELECT nombre FROM zona WHERE id = d.zona_id) as zona_nombre
            FROM deteccion d ORDER BY d.detectado_en DESC LIMIT 20
        """)
        ultimas = dictfetchall(c)
    return JsonResponse({
        "total_detecciones": total,
        "ultimas_24h": ult24h,
        "velocidad_promedio_kmh": vel_prom,
        "total_alertas": alertas,
        "total_zonas": zonas,
        "chart_7d": chart,
        "ultimas_detecciones": ultimas,
        "alertas_activas": alertas,
        "velocidad_promedio": vel_prom
    })


def api_detecciones(request):
    with connection.cursor() as c:
        c.execute("""
            SELECT d.id, d.velocidad_kmh as velocidad, d.latitud, d.longitud, d.detectado_en as fecha_deteccion,
                   (SELECT nombre FROM zona WHERE id = d.zona_id) as zona_nombre
            FROM deteccion d ORDER BY d.detectado_en DESC LIMIT 50
        """)
        rows = dictfetchall(c)
    return JsonResponse([{
        "id": r["id"], "velocidad": float(r["velocidad"]),
        "zona_nombre": r["zona_nombre"], "latitud": float(r["latitud"]) if r["latitud"] else None,
        "longitud": float(r["longitud"]) if r["longitud"] else None,
        "fecha_deteccion": r["fecha_deteccion"].isoformat() if r["fecha_deteccion"] else None
    } for r in rows], safe=False)


def api_alertas(request):
    with connection.cursor() as c:
        c.execute("""
            SELECT e.id, e.tipo as tipo_evento, e.descripcion as mensaje, e.creado_en as fecha_evento, e.estado,
                   (SELECT nombre FROM zona WHERE id = (SELECT zona_id FROM deteccion WHERE id = e.deteccion_id)) as zona_nombre
            FROM evento_alerta e ORDER BY e.creado_en DESC LIMIT 50
        """)
        rows = dictfetchall(c)
    return JsonResponse([{
        "id": r["id"], "tipo_evento": r["tipo_evento"],
        "mensaje": r["mensaje"], "zona_nombre": r["zona_nombre"],
        "fecha_evento": r["fecha_evento"].isoformat() if r["fecha_evento"] else None,
        "resuelto": r["estado"] == "resuelta"
    } for r in rows], safe=False)


def api_zonas(request):
    with connection.cursor() as c:
        c.execute("SELECT id, nombre, comuna, lat_centro, lng_centro, descripcion FROM zona ORDER BY id")
        rows = c.fetchall()
    return JsonResponse([{"id": r[0], "nombre": r[1], "comuna": r[2], "lat": float(r[3]), "lng": float(r[4]),
                           "descripcion": r[5]} for r in rows], safe=False)


# ─── API endpoints para React SmartCity ───────────────

def smartcity_dashboard(request):
    zonas = _get_zonas()
    operators = ["Lime", "Whoosh", "Cabify", "Grin"]
    statuses = ["active", "active", "active", "active", "inactive", "charging", "reserved"]
    scooters = []
    for i in range(15):
        z = random.choice(zonas)
        scooters.append({
            "id": str(i + 1),
            "code": f"STGO-{random.choice(operators)[:2].upper()}-{random.randint(100,999)}",
            "operator": random.choice(operators),
            "battery": random.randint(10, 100),
            "lat": float(z["lat"]) + (random.random() - 0.5) * 0.02,
            "lng": float(z["lng"]) + (random.random() - 0.5) * 0.02,
            "commune": z["comuna"],
            "status": random.choice(statuses),
            "speed": random.randint(0, 30),
            "lastActive": f"Hace {random.randint(1, 60)} min",
            "riderCount": random.randint(1, 2),
            "helmetDetected": random.random() > 0.3
        })
    return JsonResponse({"scooters": scooters})


def smartcity_detecciones(request):
    with connection.cursor() as c:
        c.execute("SELECT id, velocidad_kmh, detectado_en, latitud, longitud FROM deteccion ORDER BY detectado_en DESC LIMIT 20")
        rows = dictfetchall(c)
    zonas = _get_zonas()
    detections = []
    for r in rows:
        z = random.choice(zonas)
        detections.append({
            "id": f"det-{r['id']}",
            "scooterCode": f"STGO-{random.choice(['LM','WH','CB','GR'])}-{random.randint(100,999)}",
            "operator": random.choice(["Lime", "Whoosh", "Cabify", "Grin"]),
            "timestamp": r["detectado_en"].strftime("%H:%M:%S") if r["detectado_en"] else "00:00:00",
            "location": z["nombre"],
            "commune": z["comuna"],
            "speed": float(r["velocidad_kmh"]),
            "helmetWorn": random.random() > 0.3,
            "status": "approved" if float(r["velocidad_kmh"]) < 25 else ("restricted" if float(r["velocidad_kmh"]) > 28 else "warning")
        })
    return JsonResponse({"detections": detections})


def smartcity_alertas(request):
    with connection.cursor() as c:
        c.execute("SELECT id, tipo, descripcion, creado_en, deteccion_id FROM evento_alerta ORDER BY creado_en DESC LIMIT 20")
        rows = dictfetchall(c)
    zonas = _get_zonas()
    tipos = [("Speeding", "critical"), ("No Helmet", "info"), ("Multiple Riders", "critical"),
             ("Sidewalk Riding", "moderate"), ("Critical Battery", "moderate")]
    alerts = []
    for r in rows:
        t, s = random.choice(tipos)
        z = random.choice(zonas)
        alerts.append({
            "id": f"alt-{r['id']}",
            "scooterCode": f"STGO-{random.choice(['LM','WH','CB','GR'])}-{random.randint(100,999)}",
            "type": t,
            "severity": s,
            "timestamp": r["creado_en"].strftime("%H:%M:%S") if r["creado_en"] else "00:00:00",
            "location": z["nombre"],
            "commune": z["comuna"],
            "status": "resolved" if random.random() > 0.5 else ("dispatching" if random.random() > 0.5 else "unresolved")
        })
    return JsonResponse({"alerts": alerts})


def smartcity_zonas(request):
    with connection.cursor() as c:
        c.execute("SELECT id, nombre, comuna FROM zona")
        rows = dictfetchall(c)
    colores = ["#CFC3FF", "#FBC6BE", "#D7E0AB", "#FEE5CF", "#FADCE4", "#C3E8FF"]
    metrics = []
    for i, r in enumerate(rows):
        metrics.append({
            "name": r["comuna"],
            "activeScooters": random.randint(150, 450),
            "occupancyRate": random.randint(60, 95),
            "infractionsToday": random.randint(5, 50),
            "color": colores[i % len(colores)]
        })
    return JsonResponse({"communeMetrics": metrics})


def smartcity_camaras(request):
    zonas = _get_zonas()
    camaras = []
    for i, z in enumerate(zonas):
        camaras.append({
            "id": f"cam-{i+1}",
            "name": f"Camara {z['nombre']}",
            "commune": z["comuna"],
            "scooterCount": random.randint(4, 20),
            "status": "connected",
            "streamUrl": f"cam_{z['comuna'].lower().replace(' ','_')}",
            "infractionsCount": random.randint(0, 5)
        })
    # First camera always gets the real webcam feed
    camaras.insert(0, {
        "id": "cam-0",
        "name": "Camara Webcam Philips",
        "commune": "Santiago Centro",
        "scooterCount": 0,
        "status": "connected",
        "streamUrl": "/video-feed/",
        "infractionsCount": 0
    })
    return JsonResponse({"cameras": camaras})


def smartcity_resolver_alerta(request, alerta_id):
    return JsonResponse({"success": True})


# ─── Video feed MJPEG con YOLO (shared camera) ──

import io
import threading

_latest_jpeg = None
_camera_thread = None
_camera_running = False
_camera_lock = threading.Lock()

def _ensure_camera():
    """Start camera if not already running. Thread-safe."""
    global _camera_thread, _camera_running
    with _camera_lock:
        if _camera_running and _latest_jpeg is not None:
            return True
        # Try camera 1 (Philips), fall back to 0
        for idx in (1, 0):
            print(f"[cam] Intentando camara {idx}...")
            _camera_running = False
            t = threading.Thread(target=_camera_worker, args=(idx,), daemon=True)
            t.start()
            _camera_thread = t
            for _ in range(20):
                if _latest_jpeg is not None:
                    print(f"[cam] Camara {idx} OK!")
                    return True
                time.sleep(0.5)
            # Stop failed attempt
            _camera_running = False
            print(f"[cam] Camara {idx} no dio frame")
        print("[cam] Ninguna camara funciona")
        return False

def _camera_worker(cam_index):
    global _latest_jpeg, _camera_running
    cap = None
    try:
        cap = cv2.VideoCapture(cam_index, cv2.CAP_DSHOW)
        if not cap.isOpened():
            cap = cv2.VideoCapture(cam_index)
        if not cap.isOpened():
            print(f"[cam] No se puede abrir camara {cam_index}")
            _camera_running = False
            return
        cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
        cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)

        track_history.clear()
        speed_history.clear()
        logged_events.clear()
        frame_counter[0] = 0
        _camera_running = True
        print(f"[cam] Camara {cam_index} conectada")

        while _camera_running:
            ret, frame = cap.read()
            if not ret:
                time.sleep(0.1)
                continue

            frame_counter[0] += 1
            start = time.time()

            try:
                results = model.track(frame, persist=True, conf=CONFIDENCE, iou=0.5, tracker="botsort.yaml", verbose=False)
            except Exception as e:
                print(f"[cam] YOLO error: {e}")
                continue

            infer_time = time.time() - start
            current_fps = 1.0 / infer_time if infer_time > 0 else 30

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
                        avg_speed = float(np.mean(speed_history[tid][-5:])) if speed_history[tid] else 0

                        x1 = int(x - w / 2)
                        y1 = int(y - h / 2)
                        x2 = int(x + w / 2)
                        y2 = int(y + h / 2)

                        exceeded = avg_speed > SPEED_LIMIT_KMH
                        if avg_speed > 0 and tid not in logged_events:
                            logged_events.add(tid)
                            guardar_deteccion_yolo(avg_speed, exceeded)

                        color = (0, 0, 255) if exceeded else (0, 255, 0)
                        label = f"!EXCESO {avg_speed:.1f} km/h" if exceeded else f"Scooter {avg_speed:.1f} km/h"

                        cv2.rectangle(frame, (x1, y1), (x2, y2), color, 2)
                        cv2.putText(frame, label, (x1, y1 - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.6, color, 2)

                        if len(track) > 1:
                            pts = np.array(track, dtype=np.int32).reshape((-1, 1, 2))
                            cv2.polylines(frame, [pts], False, color, 2)

            cv2.putText(frame, f"FPS: {current_fps:.1f}", (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)
            cv2.putText(frame, f"Limite: {SPEED_LIMIT_KMH} km/h", (10, 60), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)

            ret2, jpeg = cv2.imencode(".jpg", frame, [cv2.IMWRITE_JPEG_QUALITY, 70])
            if ret2:
                _latest_jpeg = jpeg.tobytes()
    except Exception as e:
        print(f"[cam] Error fatal: {e}")
        import traceback
        traceback.print_exc()
    finally:
        if cap:
            cap.release()
        _camera_running = False
        print(f"[cam] Camara {cam_index} liberada")

def video_feed(request):
    _ensure_camera()

    def stream():
        while True:
            if _latest_jpeg is not None:
                yield (b"--frame\r\n"
                       b"Content-Type: image/jpeg\r\n\r\n" + _latest_jpeg + b"\r\n")
            time.sleep(0.03)

    return StreamingHttpResponse(stream(),
        content_type="multipart/x-mixed-replace; boundary=frame")

def video_status(request):
    """Debug: returns camera status as JSON"""
    from django.http import JsonResponse
    return JsonResponse({
        "running": _camera_running,
        "has_frame": _latest_jpeg is not None,
        "frame_bytes": len(_latest_jpeg) if _latest_jpeg else 0,
    })


# Start camera in background when Django boots
threading.Thread(target=_ensure_camera, daemon=True).start()

def _get_zonas():
    with connection.cursor() as c:
        c.execute("SELECT id, nombre, comuna, lat_centro as lat, lng_centro as lng, descripcion FROM zona")
        cols = [col[0] for col in c.description]
        return [dict(zip(cols, row)) for row in c.fetchall()]
