# MI Portal Clínico

Proyecto independiente dirigido a profesionales sanitarios. Acceso público gratuito a las herramientas y acceso por invitación al directorio.

© 2026 MI Portal Clínico. Reserva de derechos sobre las aportaciones originales protegidas del titular; véase `LICENSE`. Los componentes de terceros mantienen sus propias licencias. No introducir datos identificativos de pacientes ni publicar exportaciones del directorio.

**Textos legales:** `aviso-legal.html` (aviso legal y condiciones de uso) y `privacidad.html` (privacidad y cookies). Pendiente: nombre del titular. Si cambian los datos que se tratan (Supabase, formularios, almacenamiento local), actualizar `privacidad.html`.

## v74 — ampliación del directorio y acceso
Requiere migraciones de Supabase de centros/área/historial y portal_usernames, además de la Edge Function portal-login. No contiene teléfonos del directorio, exportaciones privadas ni claves de servicio. Validación local en VALIDACION_V74.txt; comprobar con una cuenta de prueba en producción antes de distribuir.
