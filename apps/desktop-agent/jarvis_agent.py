from __future__ import annotations
import argparse
import ctypes
import json
import os
import platform
import sys
import time
from pathlib import Path
from typing import Any

import requests

APP_DIR = Path(os.environ.get("APPDATA", str(Path.home()))) / "JarvisAI"
CONFIG_PATH = APP_DIR / "config.json"
ALLOWED_TASKS = {"ollama.chat", "health.check", "comfy.status"}

def load_config() -> dict[str, Any]:
    if not CONFIG_PATH.exists():
        raise SystemExit(f"Falta configuración: {CONFIG_PATH}. Copia config.example.json.")
    config = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
    if not config.get("publishable_key"):
        raise SystemExit("Configura publishable_key antes de emparejar el dispositivo.")
    return config

def save_config(config: dict[str, Any]) -> None:
    APP_DIR.mkdir(parents=True, exist_ok=True)
    CONFIG_PATH.write_text(json.dumps(config, indent=2), encoding="utf-8")
    if os.name == "nt":
        import subprocess
        subprocess.run(
            ["icacls", str(CONFIG_PATH), "/inheritance:r", "/grant:r",
             f"{os.environ.get('USERNAME', '')}:(F)"],
            capture_output=True, check=False,
        )

def function_url(config: dict[str, Any], name: str) -> str:
    return str(config["functions_url"]).rstrip("/") + "/" + name

def headers(config: dict[str, Any], device: bool = False) -> dict[str, str]:
    key = str(config["publishable_key"])
    result = {"apikey": key, "Authorization": f"Bearer {key}", "Content-Type": "application/json"}
    if device and config.get("device_token"):
        result["x-device-token"] = str(config["device_token"])
    return result

def pair(config: dict[str, Any]) -> None:
    code = input("Código de emparejamiento (8 dígitos): ").strip()
    if len(code) != 8 or not code.isdigit():
        raise SystemExit("Código no válido.")
    response = requests.post(
        function_url(config, "pair-device"),
        headers=headers(config),
        json={"code": code, "name": platform.node(), "platform": f"Windows {platform.release()}"},
        timeout=30,
    )
    response.raise_for_status()
    data = response.json()
    config["device_id"] = data["device_id"]
    config["device_token"] = data["device_token"]
    save_config(config)
    print(f"Equipo emparejado: {data['device_id']}")

def physical_memory() -> dict[str, Any]:
    if os.name != "nt":
        return {}
    class MEMORYSTATUSEX(ctypes.Structure):
        _fields_ = [
            ("dwLength", ctypes.c_ulong), ("dwMemoryLoad", ctypes.c_ulong),
            ("ullTotalPhys", ctypes.c_ulonglong), ("ullAvailPhys", ctypes.c_ulonglong),
            ("ullTotalPageFile", ctypes.c_ulonglong), ("ullAvailPageFile", ctypes.c_ulonglong),
            ("ullTotalVirtual", ctypes.c_ulonglong), ("ullAvailVirtual", ctypes.c_ulonglong),
            ("ullAvailExtendedVirtual", ctypes.c_ulonglong),
        ]
    state = MEMORYSTATUSEX()
    state.dwLength = ctypes.sizeof(MEMORYSTATUSEX)
    if not ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(state)):
        return {}
    gib = 1024 ** 3
    return {
        "total_ram_gb": round(state.ullTotalPhys / gib, 1),
        "available_ram_gb": round(state.ullAvailPhys / gib, 1),
        "memory_load_percent": int(state.dwMemoryLoad),
    }

def local_health(config: dict[str, Any]) -> dict[str, Any]:
    report: dict[str, Any] = {
        "platform": platform.platform(),
        "processor": platform.processor(),
        "python": sys.version.split()[0],
        **physical_memory(),
    }
    try:
        response = requests.get(config["ollama_url"].rstrip("/") + "/api/tags", timeout=5)
        response.raise_for_status()
        report["ollama_models"] = [item.get("name") for item in response.json().get("models", [])]
        report["ollama"] = "online"
    except requests.RequestException as exc:
        report["ollama"] = f"offline: {exc}"
        report["ollama_models"] = []
    try:
        response = requests.get(config["comfyui_url"].rstrip("/") + "/system_stats", timeout=3)
        response.raise_for_status()
        report["comfyui"] = "online"
    except requests.RequestException:
        report["comfyui"] = "offline"
    return report

def execute_task(task: dict[str, Any], config: dict[str, Any]) -> dict[str, Any]:
    kind = task.get("kind")
    payload = task.get("payload") or {}
    if kind not in ALLOWED_TASKS:
        return {"ok": False, "error": f"Tipo de tarea no permitido: {kind}"}
    if kind == "health.check":
        return {"ok": True, "result": local_health(config)}
    if kind == "comfy.status":
        state = local_health(config).get("comfyui")
        return {"ok": state == "online", "result": {"comfyui": state}}

    prompt = str(payload.get("content", "")).strip()
    if not prompt or len(prompt) > 12000:
        return {"ok": False, "error": "El mensaje está vacío o supera el límite."}
    health = local_health(config)
    installed = set(health.get("ollama_models", []))
    preferred = str(config.get("director_model", ""))
    fallback = str(config.get("fast_model", ""))
    model = preferred if preferred in installed else fallback
    if not model or model not in installed:
        expected = [item for item in (preferred, fallback) if item]
        return {
            "ok": False,
            "error": "No se encontró el modelo Director ni el Qwen configurado. "
                     f"Esperados: {expected}. Instalados: {sorted(installed)}",
        }
    response = requests.post(
        config["ollama_url"].rstrip("/") + "/api/chat",
        json={"model": model, "messages": [{"role": "user", "content": prompt}], "stream": False},
        timeout=900,
    )
    response.raise_for_status()
    answer = response.json().get("message", {}).get("content", "")
    return {"ok": True, "result": {"content": answer, "model": model, "runtime": "ollama-local"}}

def call_agent(config: dict[str, Any], payload: dict[str, Any]) -> dict[str, Any]:
    response = requests.post(
        function_url(config, "device-poll"),
        headers=headers(config, device=True),
        json={"device_id": config["device_id"], **payload},
        timeout=60,
    )
    response.raise_for_status()
    return response.json()

def run_agent(config: dict[str, Any]) -> None:
    if not config.get("device_id") or not config.get("device_token"):
        raise SystemExit("El dispositivo no está emparejado. Ejecuta: python jarvis_agent.py pair")
    delay = max(2, int(config.get("poll_seconds", 3)))
    print("Agente local Jarvis activo. Ctrl+C para salir.")
    while True:
        try:
            health = local_health(config)
            result = call_agent(config, {"op": "poll", "health": health})
            task = result.get("task")
            if task:
                print(f"Tarea: {task.get('kind')} [{task.get('id')}]")
                try:
                    completion = execute_task(task, config)
                except Exception as exc:
                    completion = {"ok": False, "error": str(exc)}
                call_agent(config, {"op": "complete", "task_id": task["id"], **completion})
        except requests.HTTPError as exc:
            if exc.response is not None and exc.response.status_code == 401:
                raise SystemExit("El token del dispositivo fue rechazado o revocado. Vuelve a emparejar el equipo.") from exc
            print(f"Conexión Jarvis: {exc}")
        except requests.RequestException as exc:
            print(f"Conexión Jarvis: {exc}")
        time.sleep(delay)

def main() -> None:
    parser = argparse.ArgumentParser(description="Jarvis AI Windows local agent")
    parser.add_argument("command", choices=["pair", "run", "health"])
    args = parser.parse_args()
    config = load_config()
    if args.command == "pair":
        pair(config)
    elif args.command == "run":
        run_agent(config)
    else:
        print(json.dumps(local_health(config), indent=2, ensure_ascii=False))

if __name__ == "__main__":
    main()
