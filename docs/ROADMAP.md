# Roadmap y pruebas de aceptación

## Implementado en repositorio / Supabase
- [x] Estructura inicial Next.js y Supabase.
- [x] Signup/login y rutas privadas.
- [x] Esquema multiusuario con RLS.
- [x] Tablas de perfiles, entitlements, proyectos, dispositivos, conversaciones, mensajes, tareas, aprobaciones y eventos.
- [x] Entitlements neutrales al proveedor; pagos apagados.
- [x] Edge Functions activas para emparejamiento temporal y polling de tareas.
- [x] Agente Windows inicial para chat Ollama allowlist y health checks.

## Pendiente antes de v1 completa
- [ ] Añadir archivos de migración SQL al repositorio y alinear versiones con historial remoto.
- [ ] Configurar URL del sitio y redirects de confirmación de correo Supabase.
- [ ] Instalar dependencias y ejecutar lint, typecheck y build.
- [ ] Verificar RLS con dos cuentas separadas.
- [ ] Desplegar la app web con HTTPS y dominio.
- [ ] Emparejar PC real y probar chat Ollama extremo a extremo.
- [ ] Confirmar RAM total/modelos instalados; validar viabilidad de DeepSeek R1 32B.
- [ ] Implementar revocación de dispositivos, caducidad/limpieza y recuperación de tareas.
- [ ] Completar Director, orquestación y memoria persistente.
- [ ] Implementar Operador GUI con captura/verificación y parada de emergencia.
- [ ] Integrar FLUX, Wan, DaVinci y OpenPage mediante workflows probados.
- [ ] Añadir backups, logs, observabilidad, control anti abuso e instalador firmado.

## Criterios producción
1. Dos cuentas no pueden leer ni modificar datos entre sí.
2. Signup, confirmación, login y logout funcionan en el dominio.
3. Pairing de un solo uso; token local y revocable.
4. Mensaje crea tarea, modelo local la completa y la respuesta aparece en la conversación.
5. El agente nunca ejecuta comandos arbitrarios enviados por chat.
6. Cada acción GUI verifica captura nueva; operaciones sensibles esperan aprobación.
7. Las tareas retoman tras reinicio sin duplicar acciones completadas.
8. Pasan npm checks, asesores Supabase y pruebas manuales end-to-end.
9. No se cobra hasta activar un proveedor, fiscalidad y webhooks explícitamente.

Las casillas marcadas acreditan implementación de archivos/servicios, no pruebas de runtime salvo que se indique.
