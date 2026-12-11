// Página de consentimiento OAuth 2.1 de Discipline (Supabase Auth → OAuth Server).
// Datos públicos por diseño: URL del proyecto y llave publicable. Sin secretos.
(function () {
  "use strict";
  var URL_PROYECTO = "https://vqvennegglalqmtdqbhs.supabase.co";
  var LLAVE_PUBLICABLE = "sb_publishable_GLcC4G9YPd84aahU2LwtcA_eCos4GkT";

  var sb = supabase.createClient(URL_PROYECTO, LLAVE_PUBLICABLE, {
    auth: { flowType: "pkce", detectSessionInUrl: true, persistSession: true }
  });
  var $ = function (id) { return document.getElementById(id); };
  var params = new URLSearchParams(location.search);
  var authorizationId = params.get("authorization_id") || sessionStorage.getItem("discipline_authorization_id");

  function estado(texto) { $("estado").textContent = texto; }
  function ir(url) {
    // solo se redirige a URLs https (o http de localhost) que devuelve el servidor de Supabase
    try {
      var u = new URL(url);
      if (u.protocol === "https:" || (u.protocol === "http:" && /^(localhost|127\.0\.0\.1)$/.test(u.hostname))) {
        sessionStorage.removeItem("discipline_authorization_id");
        location.replace(u.href);
        return;
      }
    } catch (e) { /* cae abajo */ }
    estado("La dirección de regreso no es válida. No se continuó.");
  }

  async function decidir(aprobar) {
    $("aprobar").disabled = $("negar").disabled = true;
    estado(aprobar ? "Aprobando…" : "Negando…");
    var r = aprobar ? await sb.auth.oauth.approveAuthorization(authorizationId)
                    : await sb.auth.oauth.denyAuthorization(authorizationId);
    if (r.error || !r.data || !r.data.redirect_url) {
      estado("No se pudo completar: " + (r.error ? r.error.message : "sin dirección de regreso"));
      $("aprobar").disabled = $("negar").disabled = false;
      return;
    }
    ir(r.data.redirect_url);
  }

  async function iniciar() {
    if (!authorizationId) { estado("Falta authorization_id. Inicia la conexión desde Claude."); return; }
    sessionStorage.setItem("discipline_authorization_id", authorizationId);

    var u = await sb.auth.getUser();
    if (u.error || !u.data || !u.data.user) {
      estado("Inicia sesión para continuar.");
      $("entrar").hidden = false;
      $("entrar").onclick = function () {
        var vuelta = location.origin + location.pathname + "?authorization_id=" + encodeURIComponent(authorizationId);
        sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: vuelta } });
      };
      return;
    }

    var d = await sb.auth.oauth.getAuthorizationDetails(authorizationId);
    if (d.error || !d.data) { estado("No se pudo leer la solicitud: " + (d.error ? d.error.message : "vacía")); return; }
    if (d.data.redirect_url && !d.data.authorization_id) { estado("Ya habías autorizado. Regresando…"); ir(d.data.redirect_url); return; }

    $("cliente").textContent = (d.data.client && d.data.client.name) || "Una aplicación";
    $("redirect").textContent = d.data.redirect_uri || "—";
    $("alcance").textContent = d.data.scope || "acceso básico";
    estado("Sesión: " + (u.data.user.email || "iniciada"));
    $("detalle").hidden = false;
    $("aprobar").onclick = function () { decidir(true); };
    $("negar").onclick = function () { decidir(false); };
  }

  iniciar().catch(function (e) { estado("Error: " + e.message); });
})();
