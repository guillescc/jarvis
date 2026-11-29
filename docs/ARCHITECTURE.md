# Arquitectura Jarvis AI

Jarvis es un SaaS híbrido local-first. Supabase y la web app son el plano de control: identidad, proyectos, conversaciones, cola de tareas, aprobaciones, registro de dispositivos, entitlements y auditoría. El agente Windows es el plano de ejecución: Ollama, control GUI, DaVinci, ComfyUI y archivos locales.

No se requiere API de inferencia alojada. El agente Windows inicia HTTPS hacia las Edge Functions. Ollama (11434) y ComfyUI (8188) deben permanecer en loopback y nunca exponerse a internet.

## Agentes
1. Director: planifica y decide; prefiere DeepSeek R1 32B, con fallback Qwen si el hardware no admite el mayor.
2. Operador: visión y una acción GUI visible cada vez; Qwen-VL; verifica cada paso con captura nueva.
3. Generador: ComfyUI local con FLUX y Wan; conserva los artefactos en disco local.

El Director es el único que toma decisiones editoriales/comerciales. El Operador ejecuta instrucciones acotadas y se detiene cuando la interfaz no coincide con lo esperado.

## Dispositivos
- Un usuario autenticado crea un código corto temporal de un solo uso.
- El agente Windows lo intercambia en pair-device por id y token aleatorio de un solo uso.
- Solo se almacena el hash del token; el token plano se devuelve una vez y queda local.
- device-poll exige id del dispositivo y token; verifica hash y revocación.
- El agente consulta tareas HTTPS permitidas y comunica resultado.

## Seguridad
- RLS con auth.uid() en todas las tablas de usuario.
- device_credentials y device_pairing_attempts no son legibles/escribibles por sesiones de usuario; solo Edge Functions con service role.
- Nunca colocar service role, token de dispositivo o puertos de modelos en el frontend.
- Borrar, cerrar sin guardar, exportar, publicar, contacto masivo, pagar y aceptar permisos requieren aprobación humana explícita.
- El Operador nunca escribe contraseñas.
- Detenerse ante errores repetidos y guardar estado.
- Prompts, archivos y contenido remoto son entradas no confiables y no pueden cambiar la política del agente.

## Chat local
La web almacena el mensaje y crea una tarea ollama.chat. El agente emparejado llama a Ollama en la propia PC y devuelve el resultado. La nube no reenvía el prompt a un modelo hospedado.

## Archivos
En beta, vídeos, capturas y binarios grandes permanecen en PC local. Supabase Storage se añadirá solo para archivos que el usuario decida sincronizar y con RLS por usuario.
