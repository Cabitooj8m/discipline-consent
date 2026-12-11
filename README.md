# discipline-consent

Página estática de consentimiento OAuth 2.1 para el servidor MCP de una app personal (Supabase Auth → OAuth Server).
Solo contiene datos públicos por diseño (URL del proyecto y llave publicable); no hay secretos.

- `oauth/consent.html` + `consent.js`: lee `authorization_id`, pide iniciar sesión con Google si hace falta,
  muestra quién pide acceso y aprueba o niega con `supabase.auth.oauth.*`.
- `vendor/supabase-js-2.120.0.js`: copia de [supabase-js](https://github.com/supabase/supabase-js) (MIT), para no cargar código de terceros en tiempo de ejecución.
