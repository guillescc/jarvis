# Pagos: preparados, pero desactivados

No hay checkout, formulario de pago, SDK de proveedor, webhook ni método de pago almacenado.

El producto utiliza un modelo neutral de entitlements por usuario: tier beta/free/pro/business, flags y cuotas gestionados por servidor. El navegador no puede asignarse un plan de pago. Los identificadores de cliente/suscripción de un proveedor nunca autorizan acceso por sí mismos.

Al conectar pagos:
1. Elegir proveedor que admita países de lanzamiento, moneda, suscripciones, impuestos/facturas y cobros/payouts.
2. Guardar claves solo como secretos del servidor.
3. Implementar checkout, portal, cancelación/reactivación y webhooks firmados.
4. Procesar webhooks de forma idempotente y guardar event IDs.
5. Activar entitlements solo al confirmar un evento firmado.
6. Mantener beta del fundador sin pedir tarjeta.

Todavía no se eligió Stripe ni otro proveedor.
