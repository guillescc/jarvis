# Agente local Jarvis para Windows

Este agente es el runtime de la PC. Ollama y ComfyUI permanecen ligados a localhost; el agente solo inicia conexiones HTTPS salientes a Supabase.

## Requisitos
- Windows 10/11 y Python 3.13 recomendado (el instalador también acepta 3.14 o 3.11).
- Ollama en 127.0.0.1:11434; ComfyUI opcional en 127.0.0.1:8188.
- La RAM determina el tamaño que puedes cargar. La GPU integrada Ryzen no tiene VRAM dedicada. No se debe asumir que DeepSeek R1 32B va a funcionar hasta comprobar memoria disponible y modelo cuantizado instalado.

## Instalación

El instalador de PowerShell detecta Python 3.13, 3.14 o 3.11 (en ese orden) y crea un entorno virtual, instala dependencias y copia la configuración de ejemplo solo si todavía no existe una configuración local:

```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\\install.ps1
```

```powershell
py -3.13 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
New-Item -ItemType Directory -Force "$env:APPDATA\JarvisAI"
Copy-Item config.example.json "$env:APPDATA\JarvisAI\config.json"
```

Revisa el JSON copiado. La publishable key identifica al proyecto y es pública; nunca pongas una service_role key aquí.

## Emparejar
1. Inicia sesión en Jarvis AI y abre Dispositivos.
2. Genera un código temporal de 8 dígitos.
3. Desde la carpeta del agente ejecuta `python jarvis_agent.py pair` e introduce el código.
4. El token del dispositivo se guarda en `%APPDATA%\JarvisAI\config.json`. No compartas ni subas ese archivo.
5. Ejecuta `python jarvis_agent.py run`.

## Alcance actual
Lista permitida: chat con Ollama local, comprobación de salud y consulta de estado de ComfyUI. Todavía no ejecuta comandos arbitrarios, macros de GUI, DaVinci, generación FLUX/Wan ni orquestación larga con Hermes. Esos módulos deben añadirse y probarse por separado antes de habilitarlos.
