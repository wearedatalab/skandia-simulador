/* Simulador de perfil inversionista · Prototipo DataLab para Skandia (dic-2026)
   Sin dependencias. Mide cada paso en window.dataLayer (listo para Google Tag Manager)
   y arma el lead con perfil, respuestas, simulación y origen de la campaña.
   Modo presentación: añade ?demo=1 a la URL para ver el panel «Lo que recibe Skandia». */
(function () {
  "use strict";

  var D = window.SK_DATOS;
  var params = new URLSearchParams(location.search);
  var DEMO = params.has("demo");
  var PAGINA = document.body.getAttribute("data-pagina") || "simulador";
  var sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- Utilidades ---------------- */
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var nf = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0 });
  function pesos(n) { return "$" + nf.format(Math.round(n)); }
  function pesosCorto(n) {
    var neg = n < 0, a = Math.abs(n), s;
    if (a >= 1e6) {
      var v = a / 1e6;
      var num = v.toLocaleString("es-CO", { maximumFractionDigits: v >= 100 ? 0 : 1 });
      s = "$" + num + (num === "1" ? " millón" : " millones");
    } else {
      s = pesos(a);
    }
    return (neg ? "−" : "") + s;
  }
  function pesosEje(n) {
    if (n >= 1e6) return "$" + (n / 1e6).toLocaleString("es-CO", { maximumFractionDigits: n >= 1e7 ? 0 : 1 }) + " M";
    if (n >= 1e3) return "$" + Math.round(n / 1e3) + " mil";
    return "$" + Math.round(n);
  }
  function soloDigitos(s) { return String(s || "").replace(/\D+/g, ""); }
  function pct(v) { return (v * 100).toLocaleString("es-CO", { maximumFractionDigits: 1 }) + " %"; }
  function despues(ms, fn) { return window.setTimeout(fn, sinMovimiento ? 0 : ms); }

  var store = {
    get: function (k, d) { try { var v = sessionStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* modo privado */ } },
    del: function (k) { try { sessionStorage.removeItem(k); } catch (e) { /* nada */ } }
  };

  /* ---------------- Íconos ---------------- */
  var I = {
    escudo: '<path d="M12 3l7.5 3v5.6c0 4.4-3.1 8.1-7.5 9.4-4.4-1.3-7.5-5-7.5-9.4V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
    bandera: '<path d="M5.5 21V4"/><path d="M5.5 4.5h11.5l-2.2 4.2 2.2 4.3H5.5"/>',
    sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/>',
    grafica: '<path d="M3.5 17.5l5.5-5.5 4 4 7.5-7.5"/><path d="M15 8.5h5.5V14"/>',
    moneda: '<circle cx="12" cy="12" r="9"/><path d="M14.6 9.4c-.5-.9-1.5-1.4-2.6-1.4-1.5 0-2.6.8-2.6 2s1.1 1.7 2.6 2 2.6.8 2.6 2-1.1 2-2.6 2c-1.1 0-2.1-.5-2.6-1.4M12 6.3V8M12 16v1.7"/>',
    reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7.2V12l3.2 2"/>',
    usuario: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1.4-3.6 4.3-5.5 7.5-5.5s6.1 1.9 7.5 5.5"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    atras: '<path d="M15 5l-7 7 7 7"/>',
    flecha: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    chevron: '<path d="M9 5l7 7-7 7"/>',
    abajo: '<path d="M6 9l6 6 6-6"/>',
    estrella: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
    externo: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    telefono: '<path d="M5.5 3.5h3l2 5-2.5 1.6a11.5 11.5 0 0 0 6 6l1.5-2.6 5 2v3a2 2 0 0 1-2.1 2A16.5 16.5 0 0 1 3.5 5.6a2 2 0 0 1 2-2.1z"/>',
    celular: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.6"/><path d="M10.8 18.3h2.4"/>',
    calendario: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    cerrar: '<path d="M6 6l12 12M18 6L6 18"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.2M12 7.8h.01"/>',
    candado: '<rect x="5" y="10.5" width="14" height="10.5" rx="2.2"/><path d="M8.2 10.5V7.8a3.8 3.8 0 0 1 7.6 0v2.7"/>',
    libro: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20"/>',
    medidor: '<path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17l3.5-5"/>',
    chat: '<path d="M20.5 12a8.5 8.5 0 0 1-12.4 7.5L3.5 20.5l1.1-4.3A8.5 8.5 0 1 1 20.5 12z"/>'
  };
  var WA = '<path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.91-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.42-.08-.12-.28-.2-.57-.34M12.05 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.9a11.82 11.82 0 0 0-3.48-8.41z"/>';
  function ico(n, extra) { return '<svg class="ico' + (extra ? " " + extra : "") + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (I[n] || "") + "</svg>"; }
  function icoWA() { return '<svg class="ico ico--lleno" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + WA + "</svg>"; }

  /* ---------------- Origen de la visita (UTM e identificadores de clic) ---------------- */
  var CLAVES_ORIGEN = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "gbraid", "wbraid", "fbclid", "li_fat_id", "ttclid"];
  function capturarOrigen() {
    var actual = {};
    CLAVES_ORIGEN.forEach(function (k) { var v = params.get(k); if (v) actual[k] = v.slice(0, 200); });
    var primero = store.get("skSimOrigen", null);
    if (!primero && PAGINA === "simulador") {
      primero = { landing: location.origin + location.pathname, referrer: document.referrer || "(directo)", fecha: new Date().toISOString() };
      Object.keys(actual).forEach(function (k) { primero[k] = actual[k]; });
      store.set("skSimOrigen", primero);
    }
    return primero || {};
  }
  var ORIGEN = capturarOrigen();

  function claveVariante() {
    var k = params.get("m") || params.get("utm_content") || ORIGEN.utm_content;
    return k && Object.prototype.hasOwnProperty.call(D.variantes, k) ? k : "base";
  }
  var VARIANTE = claveVariante();

  /* ---------------- Medición ---------------- */
  window.dataLayer = window.dataLayer || [];
  var registro = store.get("skSimEventos", []);
  function medir(evento, datos) {
    datos = datos || {};
    var e = { event: evento };
    Object.keys(datos).forEach(function (k) { e[k] = datos[k]; });
    window.dataLayer.push(e);
    var fila = { t: new Date().toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }), evento: evento, datos: datos };
    registro.push(fila);
    if (registro.length > 60) registro.shift();
    store.set("skSimEventos", registro);
    Panel.evento(fila);
  }

  /* ---------------- Panel de medición (modo presentación) ---------------- */
  var Panel = {
    listo: false,
    init: function () {
      if (!DEMO) return;
      document.body.classList.add("demo");
      var p = $("#panel");
      if (!p) return;
      this.el = p;
      this.lista = $("#panelEventos", p);
      this.n = $("#panelN", p);
      this.nFlot = $("#abrePanelN");
      this.leadEl = $("#panelLead", p);
      this.estado = $("#panelEstado", p);
      this.listo = true;
      var self = this;
      $$(".panel__tabs button", p).forEach(function (b) {
        b.addEventListener("click", function () { self.tab(b.getAttribute("data-tab")); });
      });
      var abre = $("#abrePanel");
      if (abre) abre.addEventListener("click", function () { p.classList.add("abierto"); });
      var cierra = $("#panelCerrar", p);
      if (cierra) cierra.addEventListener("click", function () { p.classList.remove("abierto"); });
      var reinicia = $("#panelReiniciar", p);
      if (reinicia) reinicia.addEventListener("click", reiniciarDemo);
      this.variantes();
      registro.forEach(function (f) { self.evento(f, true); });
      if (this.lista && !registro.length) this.lista.innerHTML = '<li class="panel__vacio">Aún no hay eventos.</li>';
    },
    tab: function (nombre) {
      $$(".panel__tabs button", this.el).forEach(function (b) { b.setAttribute("aria-selected", String(b.getAttribute("data-tab") === nombre)); });
      $$("[data-tab-panel]", this.el).forEach(function (c) { c.hidden = c.getAttribute("data-tab-panel") !== nombre; });
    },
    evento: function (f, inicial) {
      if (!this.listo) return;
      var vacio = $(".panel__vacio", this.lista);
      if (vacio) vacio.remove();
      var datos = Object.keys(f.datos || {}).map(function (k) {
        var v = f.datos[k];
        if (Array.isArray(v)) v = v.join(", ");
        return "<span>" + esc(k) + ":</span> " + esc(v);
      }).join("<br>");
      var li = document.createElement("li");
      if (inicial) li.style.animation = "none";
      li.innerHTML = '<div class="ev__cab"><span class="ev__nombre">' + esc(f.evento) + '</span><span class="ev__hora">' + esc(f.t) + "</span></div>" + (datos ? '<div class="ev__datos">' + datos + "</div>" : "");
      this.lista.insertBefore(li, this.lista.firstChild);
      var total = this.lista.children.length;
      if (this.n) this.n.textContent = total;
      if (this.nFlot) this.nFlot.textContent = total;
    },
    lead: function (obj, enviado) {
      if (!this.listo || !this.leadEl) return;
      this.estado.textContent = enviado ? "Lead enviado al CRM" : "Lead en construcción";
      this.estado.classList.toggle("enviado", !!enviado);
      this.leadEl.innerHTML = jsonColor(obj);
    },
    variantes: function () {
      var ul = $("#panelVariantes", this.el);
      if (!ul) return;
      var UTM = {
        base: "utm_source=google&utm_medium=cpc&utm_campaign=aon_search_generico&utm_term=como%20invertir&gclid=demo-gclid-001",
        enero: "utm_source=google&utm_medium=cpc&utm_campaign=tactico_enero&utm_content=enero&gclid=demo-gclid-002",
        retiro: "utm_source=google&utm_medium=cpc&utm_campaign=aon_search_pension_voluntaria&utm_content=retiro&gclid=demo-gclid-003",
        prima: "utm_source=facebook&utm_medium=paid_social&utm_campaign=tactico_prima&utm_content=prima&fbclid=demo-fbclid-004",
        cdt: "utm_source=facebook&utm_medium=paid_social&utm_campaign=aon_meta_ahorradores_cdt&utm_content=cdt&fbclid=demo-fbclid-005",
        experto: "utm_source=google&utm_medium=cpc&utm_campaign=aon_search_asesoria&utm_content=experto&gclid=demo-gclid-006",
        enlinea: "utm_source=youtube&utm_medium=video&utm_campaign=aon_demandgen_autogestion&utm_content=enlinea"
      };
      ul.innerHTML = Object.keys(D.variantes).map(function (k) {
        var v = D.variantes[k];
        var href = location.pathname + "?demo=1&m=" + k + "&" + UTM[k];
        var titulo = v.titulo.replace(/<[^>]+>/g, "");
        return '<li><a href="' + esc(href) + '" data-variante="' + k + '"' + (k === VARIANTE ? ' aria-current="true"' : "") + "><code>" + esc(v.anuncio) + "</code><strong>" + esc(titulo) + "</strong></a></li>";
      }).join("");
      $$("a", ul).forEach(function (a) {
        a.addEventListener("click", function () { limpiarSesion(); });
      });
    }
  };

  function jsonColor(obj) {
    var txt = JSON.stringify(obj, null, 2);
    return esc(txt)
      .replace(/(&quot;[^&]*?&quot;)(\s*:)/g, '<span class="k">$1</span>$2')
      .replace(/(:\s*)(&quot;.*?&quot;)/g, '$1<span class="s">$2</span>')
      .replace(/(:\s*)(-?\d+(?:\.\d+)?|true|false|null)/g, '$1<span class="n">$2</span>');
  }

  function limpiarSesion() {
    ["skSimEstado", "skSimOrigen", "skSimEventos", "skSimLead"].forEach(store.del);
  }
  function reiniciarDemo() {
    limpiarSesion();
    var destino = PAGINA === "gracias" ? "../" : location.pathname;
    location.href = destino + location.search;
  }

  /* ---------------- Aviso breve ---------------- */
  var avisoTimer;
  function aviso(texto) {
    var a = $("#aviso");
    if (!a) return;
    a.textContent = texto;
    a.classList.add("ver");
    clearTimeout(avisoTimer);
    avisoTimer = setTimeout(function () { a.classList.remove("ver"); }, 3800);
  }

  /* ================================================================
     Simulador
     ================================================================ */
  var PREG = D.preguntas;
  var est = store.get("skSimEstado", null) || { r: {}, interes: [], sim: null, iniciado: false };
  if (!est.r) est.r = {};
  if (!est.interes) est.interes = [];
  var navInterna = false;
  var bloqueo = false;
  var pasoActual = null;
  var timerCalc = null;

  function guardar() { store.set("skSimEstado", est); }
  function opcion(idPreg, v) {
    var p = PREG.filter(function (q) { return q.id === idPreg; })[0];
    return p ? p.opciones.filter(function (o) { return o.v === v; })[0] : null;
  }
  function completas() { return PREG.every(function (p) { return est.r[p.id] != null; }); }

  /* ---- Perfil: suma de plazo, situación, reacción y experiencia (4 a 13) con topes prudentes ---- */
  function calcularPerfil() {
    var r = est.r;
    var puntaje = r.horizonte + r.situacion + r.reaccion + r.experiencia;
    var nivel = puntaje <= 7 ? 1 : puntaje <= 10 ? 2 : 3;
    var topes = [];
    if (r.horizonte === 1 && nivel > 1) { nivel = 1; topes.push("Necesita el dinero en menos de 1 año"); }
    if (r.horizonte === 2 && nivel > 2) { nivel = 2; topes.push("Plazo de 1 a 3 años"); }
    if (r.situacion === 1 && nivel > 2) { nivel = 2; topes.push("Es su ahorro principal"); }
    if (r.reaccion === 1 && nivel > 2) { nivel = 2; topes.push("Retiraría ante una baja"); }
    var clave = ["prudente", "observador", "arriesgado"][nivel - 1];
    return { nivel: nivel, clave: clave, puntaje: puntaje, topes: topes };
  }

  /* ---- 3 portafolios del catálogo real, según perfil, plazo, meta y monto ---- */
  function recomendar(perfil) {
    var r = est.r, h = r.horizonte, o = r.objetivo, m = r.monto;
    if (perfil === "prudente") {
      if (h === 1) return o === "respaldo" ? ["especial-vista", "liquidez-colombia", "skandia-pro"] : ["cat-6", "especial-vista", "liquidez-colombia"];
      return o === "respaldo" ? ["strategist-conservador", "especial-vista", "skandia-pro"] : ["strategist-conservador", "skandia-pro", "cat-12"];
    }
    if (perfil === "observador") {
      if (h <= 2) return ["bonos-colombia-plus", "strategist-conservador", "skandia-pro"];
      if (h === 3 || o === "respaldo") return ["strategist-moderado", "bonos-colombia-plus", "skandia-pro"];
      return ["strategist-moderado", "bonos-colombia-plus", m === "m1" ? "especial-reit" : "comprar-para-arrendar"];
    }
    if (h === 3) return ["sostenible", "strategist-moderado", "acciones-usa"];
    if (o === "retiro") return ["sostenible", "acciones-usa", "oportuno"];
    if (o === "patrimonio") return ["acciones-usa", "sostenible", "nuevas-tecnologia"];
    return ["sostenible", "acciones-usa", "acciones-colombia"];
  }

  /* ---- Enrutamiento: montos altos o sin experiencia van a asesor; montos bajos, a autogestión ---- */
  function rutaSugerida() {
    var r = est.r;
    if (r.monto === "m1") return "en_linea";
    if (r.monto === "m2" && r.experiencia >= 2) return "en_linea";
    return "asesor";
  }
  function prioridad() {
    var m = est.r.monto;
    return m === "m4" || m === "m3" ? "alta" : m === "m2" ? "media" : "baja";
  }

  var FRASE_MONTO = { m1: "menos de $1 millón", m2: "entre $1 y $10 millones", m3: "entre $10 y $50 millones", m4: "más de $50 millones" };
  var FRASE_PLAZO = { 1: "en menos de 1 año", 2: "en 1 a 3 años", 3: "en 3 a 5 años", 4: "en más de 5 años" };

  /* ---- Proyección mensual con aporte a fin de mes ---- */
  function proyectar(monto, aporte, anios, tasa) {
    var r = Math.pow(1 + tasa, 1 / 12) - 1, n = Math.max(1, Math.round(anios * 12)), v = monto, serie = [monto];
    for (var i = 1; i <= n; i++) { v = v * (1 + r) + aporte; serie.push(v); }
    return serie;
  }
  function simDefecto() {
    var mo = opcion("monto", est.r.monto) || {}, ho = opcion("horizonte", est.r.horizonte) || {};
    return { monto: mo.base || 5000000, aporte: mo.aporte || 200000, anios: ho.anios || 5, ajustada: false };
  }

  /* ---------------- Navegación ---------------- */
  var ORDEN = ["inicio"].concat(PREG.map(function (_, i) { return "p" + (i + 1); }), ["resultado", "agenda"]);
  function pasoDeHash() { var h = location.hash.replace("#", ""); return ORDEN.indexOf(h) >= 0 ? h : "inicio"; }
  function ir(paso, opc) {
    opc = opc || {};
    if (opc.reemplazar) history.replaceState({ paso: paso }, "", "#" + paso);
    else { history.pushState({ paso: paso }, "", "#" + paso); navInterna = true; }
    mostrar(paso);
  }
  function volver() {
    if (navInterna) { history.back(); return; }
    var i = ORDEN.indexOf(pasoActual);
    var previo = pasoActual === "agenda" ? "resultado" : ORDEN[Math.max(0, i - 1)];
    ir(previo, { reemplazar: true });
  }

  function mostrar(paso) {
    clearTimeout(timerCalc);
    bloqueo = false;
    // Reglas: no se salta preguntas y el resultado exige todas las respuestas.
    if (/^p\d+$/.test(paso)) {
      var idx = parseInt(paso.slice(1), 10) - 1;
      for (var k = 0; k < idx; k++) {
        if (est.r[PREG[k].id] == null) { paso = "p" + (k + 1); history.replaceState({ paso: paso }, "", "#" + paso); break; }
      }
    }
    if ((paso === "resultado" || paso === "agenda") && !completas()) {
      paso = "inicio";
      history.replaceState({ paso: paso }, "", location.pathname + location.search);
    }
    var adelante = ORDEN.indexOf(paso) >= ORDEN.indexOf(pasoActual || "inicio");
    pasoActual = paso;
    $$(".paso").forEach(function (s) { s.hidden = true; s.classList.remove("entra", "entra-atras"); });

    var seccion;
    if (paso === "inicio") seccion = $("#pasoInicio");
    else if (paso === "resultado") { seccion = $("#pasoResultado"); pintarResultado(); }
    else if (paso === "agenda") { seccion = $("#pasoAgenda"); pintarAgenda(); }
    else { seccion = $("#pasoPregunta"); pintarPregunta(parseInt(paso.slice(1), 10) - 1); }

    seccion.hidden = false;
    if (!sinMovimiento) {
      void seccion.offsetWidth;
      seccion.classList.add(adelante ? "entra" : "entra-atras");
    }
    cabecera(paso);
    $("#barra").hidden = paso !== "resultado";
    $("#pie").hidden = paso !== "inicio" && paso !== "resultado";
    window.scrollTo({ top: 0, behavior: "instant" });
    var foco = $("[data-foco]", seccion);
    if (foco) foco.focus({ preventScroll: true });
    document.title = tituloDe(paso);
  }

  function tituloDe(paso) {
    if (paso === "resultado") return "Tu perfil de inversionista · Skandia";
    if (paso === "agenda") return "Agenda tu asesoría · Skandia";
    if (/^p\d+$/.test(paso)) return "Pregunta " + paso.slice(1) + " de " + PREG.length + " · Simulador Skandia";
    return "Descubre tu perfil de inversionista · Skandia";
  }

  function cabecera(paso) {
    var enPregunta = /^p\d+$/.test(paso);
    $("#btnAtras").hidden = !(enPregunta || paso === "agenda");
    $("#cabSeccion").hidden = enPregunta;
    $("#cabSep").hidden = enPregunta;
    var cp = $("#cabPaso"), pr = $("#progreso");
    if (enPregunta) {
      var n = parseInt(paso.slice(1), 10);
      cp.hidden = false;
      cp.textContent = n + " de " + PREG.length;
      pr.hidden = false;
      $("#progresoBarra").style.width = ((n - 1) / PREG.length * 100 + 100 / PREG.length / 2) + "%";
    } else {
      cp.hidden = true;
      pr.hidden = paso !== "resultado" && paso !== "agenda";
      $("#progresoBarra").style.width = "100%";
    }
  }

  /* ---------------- Pregunta ---------------- */
  function textoPregunta(p) {
    if (p.id !== "reaccion") return p.titulo;
    var base = (opcion("monto", est.r.monto) || { base: 5000000 }).base;
    return p.titulo.replace("{monto}", pesos(base)).replace("{baja}", pesos(base * 0.85));
  }

  function visualCaida() {
    var base = (opcion("monto", est.r.monto) || { base: 5000000 }).base;
    return '<div class="caida" aria-hidden="true"><svg viewBox="0 0 300 86" preserveAspectRatio="none">' +
      '<defs><linearGradient id="gCaida" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#00c83c" stop-opacity=".22"/><stop offset="1" stop-color="#00c83c" stop-opacity="0"/></linearGradient></defs>' +
      '<path d="M0 64 L30 58 L55 61 L85 50 L110 53 L140 42 L165 45 L195 34 L215 30 L230 31 L232 31 L300 66 L300 86 L0 86 Z" fill="url(#gCaida)"/>' +
      '<path d="M0 64 L30 58 L55 61 L85 50 L110 53 L140 42 L165 45 L195 34 L215 30 L230 31" fill="none" stroke="#00a030" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>' +
      '<path d="M230 31 L262 48 L300 66" fill="none" stroke="#b3261e" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>' +
      '<circle cx="230" cy="31" r="5" fill="#fff" stroke="#00a030" stroke-width="3"/><circle cx="296" cy="64" r="5" fill="#fff" stroke="#b3261e" stroke-width="3"/>' +
      "</svg>" +
      '<div class="caida__datos"><div>Hoy<strong>' + pesos(base) + '</strong></div><div class="baja">En un mes (−15 %)<strong>' + pesos(base * 0.85) + "</strong></div></div></div>";
  }

  function pintarPregunta(i) {
    var p = PREG[i];
    $("#preguntaNum").textContent = "Pregunta " + (i + 1) + " de " + PREG.length;
    $("#preguntaTitulo").textContent = textoPregunta(p);
    $("#preguntaAyuda").textContent = p.ayuda || "";
    $("#preguntaVisual").innerHTML = p.visual === "caida" ? visualCaida() : "";
    // Avance por temas (visible en escritorio, al lado de la pregunta)
    $("#pasosPreg").innerHTML = PREG.map(function (q, k) {
      var hecho = k !== i && est.r[q.id] != null;
      return '<li class="' + (k === i ? "actual" : hecho ? "hecho" : "") + '"' + (k === i ? ' aria-current="step"' : "") + "><b>" + (hecho ? ico("check") : k + 1) + "</b>" + esc(q.corta) + "</li>";
    }).join("");
    var cont = $("#opciones");
    var conFoto = p.opciones.some(function (o) { return o.foto; });
    cont.className = "opciones" + (conFoto ? " opciones--fotos" : "");
    cont.innerHTML = p.opciones.map(function (o) {
      var elegida = est.r[p.id] === o.v;
      if (conFoto) {
        return '<button type="button" class="opcion opcion--foto" aria-pressed="' + elegida + '" data-v="' + esc(o.v) + '">' +
          '<span class="opcion__foto"><img src="' + esc(o.foto) + '" alt="" width="640" height="480" decoding="async"></span>' +
          '<span class="opcion__texto">' + esc(o.t) + "</span>" +
          '<span class="opcion__check" aria-hidden="true">' + ico("check") + "</span></button>";
      }
      return '<button type="button" class="opcion' + (o.icono ? "" : " opcion--sin-icono") + '" aria-pressed="' + elegida + '" data-v="' + esc(o.v) + '">' +
        (o.icono ? '<span class="opcion__icono">' + ico(o.icono) + "</span>" : "") +
        '<span class="opcion__texto">' + esc(o.t) + "</span>" +
        '<span class="opcion__check" aria-hidden="true">' + ico("check") + "</span></button>";
    }).join("");
    $$(".opcion", cont).forEach(function (b, k) {
      b.addEventListener("click", function () { responder(i, p.opciones[k], b); });
    });
  }

  function responder(i, o, boton) {
    if (bloqueo) return;
    bloqueo = true;
    var p = PREG[i];
    var cambio = est.r[p.id] !== o.v;
    est.r[p.id] = o.v;
    if (cambio && est.sim && !est.sim.ajustada && (p.id === "monto" || p.id === "horizonte")) est.sim = null;
    guardar();
    $$(".opcion", $("#opciones")).forEach(function (b) { b.setAttribute("aria-pressed", String(b === boton)); });
    medir("sim_respuesta", { paso: i + 1, pregunta: p.id, respuesta: o.t });
    Panel.lead(construirLead(null), false);
    despues(260, function () {
      if (est.editando && completas()) { est.editando = false; guardar(); calcularYMostrar(true); return; }
      if (i < PREG.length - 1) ir("p" + (i + 2));
      else calcularYMostrar(false);
    });
  }

  function calcularYMostrar(rapido) {
    var perf = calcularPerfil();
    est.perfil = perf.clave;
    est.sugeridos = recomendar(perf.clave);
    est.interes = est.interes.filter(function (id) { return est.sugeridos.indexOf(id) >= 0; });
    if (!est.sim) est.sim = simDefecto();
    guardar();
    medir("sim_perfil", { perfil: D.perfiles[perf.clave].nombre, puntaje: perf.puntaje, monto_rango: (opcion("monto", est.r.monto) || {}).t, horizonte: (opcion("horizonte", est.r.horizonte) || {}).t, ruta_sugerida: rutaSugerida(), prioridad: prioridad() });
    if (rapido) { ir("resultado"); return; }
    $$(".paso").forEach(function (s) { s.hidden = true; });
    var c = $("#pasoCalculando");
    c.hidden = false;
    $("#btnAtras").hidden = true;
    $("#progresoBarra").style.width = "100%";
    $("#cabPaso").textContent = "Analizando…";
    timerCalc = despues(1150, function () { ir("resultado"); });
  }

  /* ---------------- Resultado ---------------- */
  function arco(cx, cy, r, a1, a2) {
    function p(a) { var t = a * Math.PI / 180; return (cx + r * Math.cos(t)).toFixed(2) + " " + (cy - r * Math.sin(t)).toFixed(2); }
    return "M" + p(a1) + "A" + r + " " + r + " 0 0 1 " + p(a2);
  }
  function medidorSVG(perf) {
    var colores = ["#a1dd70", "#00c83c", "#f29f05"];
    var segs = colores.map(function (c, k) {
      var a1 = 180 - k * 60 - 1.5, a2 = 180 - (k + 1) * 60 + 1.5;
      var op = k + 1 === perf.nivel ? 1 : 0.35;
      return '<path d="' + arco(150, 150, 118, a1, a2) + '" stroke="' + c + '" stroke-width="24" fill="none" opacity="' + op + '"/>';
    }).join("");
    var rangos = { 1: [4, 7], 2: [8, 10], 3: [11, 13] }, rg = rangos[perf.nivel];
    var t = perf.topes.length ? 0.82 : Math.min(0.85, Math.max(0.15, (perf.puntaje - rg[0]) / (rg[1] - rg[0] || 1)));
    var ang = 180 - (perf.nivel - 1) * 60 - 60 * t;
    return '<svg viewBox="0 0 300 168" role="img" aria-label="Medidor de perfil: ' + esc(D.perfiles[perf.clave].nombre) + '">' + segs +
      '<g class="aguja" data-giro="' + (90 - ang).toFixed(1) + '" style="transform: rotate(-90deg)">' +
      '<path d="M150 150 L146 148 L150 52 L154 148 Z" fill="#363636"/></g>' +
      '<circle cx="150" cy="150" r="13" fill="#363636"/><circle cx="150" cy="150" r="4.5" fill="#fff"/></svg>';
  }

  function tarjetaPortafolio(id, k) {
    var p = D.portafolios[id];
    var interesa = est.interes.indexOf(id) >= 0;
    var datos = ["Desde " + pesos(p.minimo), p.plazo, p.activo];
    return '<li class="porta' + (interesa ? " interesa" : "") + '" data-id="' + id + '">' +
      '<div class="porta__cab"><div><p class="porta__tipo">' + esc(p.tipo) + '</p><h3 class="porta__nombre">' + esc(p.nombre) + '</h3></div><span class="tag tag--' + p.perfil + '">' + esc(D.perfiles[p.perfil].nombre) + "</span></div>" +
      '<p class="porta__desc">' + esc(p.desc) + "</p>" +
      '<ul class="porta__datos">' + datos.map(function (d) { return "<li>" + esc(d) + "</li>"; }).join("") + "</ul>" +
      '<p class="porta__porque">' + ico("check") + "<span><strong>Por qué para ti:</strong> " + esc(p.motivo) + "</span></p>" +
      '<div class="porta__acciones"><button type="button" class="interes" aria-pressed="' + interesa + '" data-interes="' + id + '">' + ico("estrella") + "<span>" + (interesa ? "Te interesa" : "Me interesa") + "</span></button>" +
      '<a class="enlace porta__ficha" href="' + esc(p.url) + '" target="_blank" rel="noopener" data-ficha="' + id + '">Ficha en skandia.co ' + ico("externo") + "</a></div></li>";
  }

  function pintarResultado() {
    if (!est.perfil || !est.sugeridos) {
      var perf0 = calcularPerfil();
      est.perfil = perf0.clave; est.sugeridos = recomendar(perf0.clave);
    }
    if (!est.sim) est.sim = simDefecto();
    guardar();
    var perf = calcularPerfil();
    var P = D.perfiles[perf.clave];
    var ruta = rutaSugerida();
    var s = est.sim;
    var cont = $("#pasoResultado");

    var respuestas = PREG.map(function (p, i) {
      var o = opcion(p.id, est.r[p.id]);
      return '<li><div><span>' + esc(p.corta) + "</span><strong>" + esc(o ? o.t : "—") + '</strong></div><button type="button" class="enlace" data-cambiar="' + i + '">Cambiar</button></li>';
    }).join("");

    var rutas = [
      { id: "asesor", icono: ico("usuario"), titulo: "Agenda con un experto", texto: "Una llamada o un WhatsApp con un experto financiero, en el horario que elijas." },
      { id: "en_linea", icono: ico("celular"), titulo: "Invierte en línea", texto: "Desde la app de Skandia, a tu ritmo y desde $10.000." },
      { id: "whatsapp", icono: icoWA(), titulo: "Escríbenos por WhatsApp", texto: "Resolvemos tus dudas por chat, con tu perfil a la mano." }
    ];
    if (ruta === "en_linea") rutas = [rutas[1], rutas[0], rutas[2]];

    var foto = "assets/img/" + P.foto;
    var textoRuta = ruta === "asesor" ? "Agenda con un experto" : "Invierte en línea";
    cont.innerHTML =
      '<div class="res">' +
      '<div class="res-perfil">' +
        '<img class="res-perfil__foto" data-perfil="' + perf.clave + '" src="' + foto + '-800.webp" srcset="' + foto + "-800.webp 800w, " + foto + '-1200.webp 1200w" sizes="(min-width: 1024px) 1136px, (min-width: 720px) 680px, 100vw" width="800" height="400" alt="">' +
        '<div class="res-perfil__cuerpo">' +
          '<div class="res-perfil__id">' +
            '<p class="kicker">Tu perfil de inversionista</p>' +
            '<h1 class="res-perfil__nombre" data-perfil="' + perf.clave + '" tabindex="-1" data-foco>' + esc(P.nombre) + "</h1>" +
            '<p class="res-perfil__lema">' + esc(P.lema) + "</p>" +
            '<p class="res-perfil__desc">' + esc(P.descripcion) + "</p>" +
          "</div>" +
          '<div class="res-perfil__medida">' +
            '<div class="medidor">' + medidorSVG(perf) +
              '<div class="medidor__etiquetas" aria-hidden="true">' + ["prudente", "observador", "arriesgado"].map(function (k) { return '<span class="' + (k === perf.clave ? "activa" : "") + '">' + D.perfiles[k].nombre + "</span>"; }).join("") + "</div></div>" +
            '<dl class="rasgos">' + P.rasgos.map(function (r) { return "<div><dt>" + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd></div>"; }).join("") + "</dl>" +
          "</div>" +
          '<div class="res-perfil__accion">' +
            '<div class="res-cta">' +
              '<p class="res-cta__titulo">Tu siguiente paso</p>' +
              '<button type="button" class="btn btn--primario btn--bloque" data-ruta="' + ruta + '">' + textoRuta + ico("flecha") + "</button>" +
              '<button type="button" class="btn btn--secundario btn--bloque res-cta__wa" data-ruta="whatsapp">' + icoWA() + "Escríbenos por WhatsApp</button>" +
            "</div>" +
            '<details class="respuestas"><summary>Ver mis respuestas ' + ico("abajo") + "</summary><ul>" + respuestas + "</ul></details>" +
            '<p class="nota">Resultado orientativo: no reemplaza el perfilamiento ni la asesoría que Skandia hace al vincularte.</p>' +
          "</div>" +
        "</div>" +
      "</div>" +
      '<div class="res-contenido">' +

      '<section class="bloque bloque--primero" aria-labelledby="tituloPortafolios">' +
        '<h2 class="bloque__titulo" id="tituloPortafolios">3 portafolios para tu perfil</h2>' +
        '<p class="bloque__bajada">Elegidos según tu perfil, tu plazo y tu meta. Marca los que te interesen: se los contamos al experto.</p>' +
        '<ol class="portafolios">' + est.sugeridos.map(tarjetaPortafolio).join("") + "</ol>" +
        '<p class="ver-todos"><a class="enlace" href="' + esc(D.catalogo) + '" target="_blank" rel="noopener">Ver los 26 portafolios de Skandia ' + ico("externo") + "</a></p>" +
      "</section>" +

      '<section class="bloque" aria-labelledby="tituloSim">' +
        '<h2 class="bloque__titulo" id="tituloSim">¿Cuánto podría crecer tu dinero?</h2>' +
        '<p class="bloque__bajada">Mueve los valores y mira un rango posible para tu perfil ' + esc(P.nombre) + ".</p>" +
        '<div class="sim">' +
          '<div class="sim__ctrls">' +
          '<div class="ctrl"><div class="ctrl__fila"><label for="inMonto">Monto inicial</label><input class="ctrl__valor" id="inMontoTxt" inputmode="numeric" autocomplete="off" aria-label="Monto inicial en pesos"></div>' +
            '<input type="range" id="inMonto" min="0" max="1000" step="1" aria-describedby="inMontoTxt"></div>' +
          '<div class="ctrl"><div class="ctrl__fila"><label for="inAporte">Aporte mensual</label><input class="ctrl__valor" id="inAporteTxt" inputmode="numeric" autocomplete="off" aria-label="Aporte mensual en pesos"></div>' +
            '<input type="range" id="inAporte" min="0" max="3000000" step="50000"></div>' +
          '<div class="ctrl"><div class="ctrl__fila"><label for="inAnios">Plazo</label><output class="ctrl__valor ctrl__valor--fijo" id="outAnios" for="inAnios"></output></div>' +
            '<input type="range" id="inAnios" min="1" max="20" step="1"></div>' +
          "</div>" +
          '<div class="sim__res">' +
          '<div class="proy" aria-live="polite">' +
            '<p class="proy__titular" id="proyTitular"></p>' +
            '<p class="proy__rango" id="proyRango"></p>' +
            '<div class="proy__grafica" id="proyGrafica"></div>' +
            '<ul class="leyenda" id="proyLeyenda"></ul>' +
          "</div>" +
          '<p class="nota supuestos" id="supuestos"></p>' +
          "</div>" +
        "</div>" +
      "</section>" +

      '<section class="bloque" aria-labelledby="tituloRutas">' +
        '<h2 class="bloque__titulo" id="tituloRutas">¿Cómo quieres seguir?</h2>' +
        '<p class="bloque__bajada">' + (ruta === "asesor" ? "Por tu monto y tu meta, te sugerimos armar tu plan con un experto." : "Puedes empezar en línea con poco; si prefieres, un experto te acompaña.") + "</p>" +
        '<div class="rutas">' + rutas.map(function (r) {
          var sug = r.id === ruta;
          return '<button type="button" class="ruta' + (sug ? " ruta--sugerida" : "") + (r.id === "whatsapp" ? " ruta--wa" : "") + '" data-ruta="' + r.id + '">' +
            (sug ? '<span class="ruta__badge">Sugerido para ti</span>' : "") +
            '<span class="ruta__icono">' + r.icono + '</span><span class="ruta__texto"><strong>' + esc(r.titulo) + "</strong><span>" + esc(r.texto) + "</span></span>" + ico("chevron") + "</button>";
        }).join("") + "</div>" +
        '<div class="asesor">' +
          '<div class="asesor__texto"><p><strong>Expertos financieros de Skandia</strong><span>Arman contigo tu estrategia, con tu perfil ya listo: no repites tus respuestas.</span></p>' +
            '<button type="button" class="btn btn--primario asesor__cta" data-ruta="asesor">Agenda con un experto' + ico("flecha") + "</button></div>" +
          '<img class="asesor__foto" src="assets/img/asesor-480.webp" srcset="assets/img/asesor-480.webp 383w, assets/img/asesor-900.webp 719w" sizes="200px" width="383" height="480" alt="" loading="lazy" decoding="async">' +
        "</div>" +
      "</section>" +

      '<p class="legal">Simulación ilustrativa con tasas efectivas anuales supuestas para cada perfil, antes de comisiones e impuestos. No es una promesa de rentabilidad: las inversiones pueden perder valor y las rentabilidades pasadas no garantizan las futuras. Consulta el reglamento y la ficha técnica de cada portafolio en skandia.co.</p>' +
      "</div></div>";

    // Barra fija según la ruta sugerida
    var bp = $("#barraPrincipal");
    bp.setAttribute("data-ruta", ruta);
    bp.innerHTML = textoRuta + ico("flecha");

    // Eventos
    $$("[data-cambiar]", cont).forEach(function (b) {
      b.addEventListener("click", function () { est.editando = true; guardar(); ir("p" + (parseInt(b.getAttribute("data-cambiar"), 10) + 1)); });
    });
    $$("[data-interes]", cont).forEach(function (b) {
      b.addEventListener("click", function () { alternarInteres(b.getAttribute("data-interes"), b); });
    });
    $$("[data-ficha]", cont).forEach(function (a) {
      a.addEventListener("click", function () { medir("sim_ficha_clic", { portafolio: D.portafolios[a.getAttribute("data-ficha")].nombre }); });
    });
    $$("[data-ruta]", cont).forEach(function (b) {
      b.addEventListener("click", function () { elegirRuta(b.getAttribute("data-ruta")); });
    });
    var det = $(".respuestas", cont);
    if (det) det.addEventListener("toggle", function () { if (det.open) medir("sim_ver_respuestas", {}); });

    // Aguja con movimiento
    var aguja = $(".aguja", cont);
    despues(120, function () { aguja.style.transform = "rotate(" + aguja.getAttribute("data-giro") + "deg)"; });

    iniciarSimulacion(perf.clave);
    Panel.lead(construirLead(null), false);
  }

  function alternarInteres(id, boton) {
    var i = est.interes.indexOf(id), agregar = i < 0;
    if (agregar) est.interes.push(id); else est.interes.splice(i, 1);
    guardar();
    boton.setAttribute("aria-pressed", String(agregar));
    $("span", boton).textContent = agregar ? "Te interesa" : "Me interesa";
    boton.closest(".porta").classList.toggle("interesa", agregar);
    medir("sim_portafolio_interes", { portafolio: D.portafolios[id].nombre, accion: agregar ? "agregar" : "quitar" });
    Panel.lead(construirLead(null), false);
  }

  /* ---- Simulación: monto (escala logarítmica), aporte y plazo ---- */
  var MIN_M = 100000, MAX_M = 500000000;
  function posAMonto(p) {
    var v = MIN_M * Math.pow(MAX_M / MIN_M, p / 1000);
    var paso = v < 1e6 ? 10000 : v < 1e7 ? 100000 : v < 1e8 ? 500000 : 1000000;
    return Math.round(v / paso) * paso;
  }
  function montoAPos(v) { return Math.round(1000 * Math.log(Math.max(MIN_M, Math.min(MAX_M, v)) / MIN_M) / Math.log(MAX_M / MIN_M)); }
  var simTimer;

  function iniciarSimulacion(perfil) {
    var s = est.sim;
    var rM = $("#inMonto"), tM = $("#inMontoTxt"), rA = $("#inAporte"), tA = $("#inAporteTxt"), rY = $("#inAnios"), oY = $("#outAnios");
    function relleno(r) { var p = (r.value - r.min) / (r.max - r.min) * 100; r.style.setProperty("--pct", p + "%"); }
    function sincronizar() {
      rM.value = montoAPos(s.monto); tM.value = pesos(s.monto);
      rA.value = Math.min(3000000, s.aporte); tA.value = pesos(s.aporte);
      rY.value = s.anios; oY.textContent = s.anios + (s.anios === 1 ? " año" : " años");
      [rM, rA, rY].forEach(relleno);
    }
    function cambio(origen) {
      s.ajustada = true;
      guardar();
      calcular(perfil, origen === "anios");
      clearTimeout(simTimer);
      simTimer = setTimeout(function () { medir("sim_proyeccion", { monto_inicial: s.monto, aporte_mensual: s.aporte, anios: s.anios }); Panel.lead(construirLead(null), false); }, 900);
    }
    rM.addEventListener("input", function () { s.monto = posAMonto(+rM.value); tM.value = pesos(s.monto); relleno(rM); cambio("monto"); });
    rA.addEventListener("input", function () { s.aporte = +rA.value; tA.value = pesos(s.aporte); relleno(rA); cambio("aporte"); });
    rY.addEventListener("input", function () { s.anios = +rY.value; oY.textContent = s.anios + (s.anios === 1 ? " año" : " años"); relleno(rY); cambio("anios"); });
    function campoTexto(t, clave, min, max) {
      t.addEventListener("focus", function () { t.value = soloDigitos(t.value); t.select(); });
      t.addEventListener("input", function () {
        var v = parseInt(soloDigitos(t.value), 10);
        if (isNaN(v)) return;
        s[clave] = Math.max(min, Math.min(max, v));
        if (clave === "monto") { rM.value = montoAPos(s.monto); relleno(rM); } else { rA.value = Math.min(3000000, s.aporte); relleno(rA); }
        cambio(clave);
      });
      t.addEventListener("blur", function () { t.value = pesos(s[clave]); });
      t.addEventListener("keydown", function (e) { if (e.key === "Enter") t.blur(); });
    }
    campoTexto(tM, "monto", 10000, 5000000000);
    campoTexto(tA, "aporte", 0, 100000000);
    sincronizar();
    calcular(perfil, true);
  }

  function calcular(perfil, redibujar) {
    var s = est.sim, e = D.escenarios[perfil];
    var bajo = proyectar(s.monto, s.aporte, s.anios, e.desfavorable);
    var medio = proyectar(s.monto, s.aporte, s.anios, e.medio);
    var alto = proyectar(s.monto, s.aporte, s.anios, e.favorable);
    var aportes = medio.map(function (_, i) { return s.monto + s.aporte * i; });
    var n = medio.length - 1;
    var plazoTxt = s.anios === 1 ? "1 año" : s.anios + " años";
    $("#proyTitular").textContent = "En " + plazoTxt + " podrías tener entre";
    $("#proyRango").innerHTML = esc(pesosCorto(bajo[n])) + " <span>y</span> " + esc(pesosCorto(alto[n]));
    $("#proyLeyenda").innerHTML =
      '<li class="l-medio"><i></i><div>Escenario medio<strong>' + esc(pesosCorto(medio[n])) + "</strong></div></li>" +
      '<li class="l-aporte"><i></i><div>Total que aportas<strong>' + esc(pesosCorto(aportes[n])) + "</strong></div></li>" +
      '<li class="l-rango"><i></i><div>Rango posible<strong>' + esc(pct(e.desfavorable)) + " a " + esc(pct(e.favorable)) + " anual</strong></div></li>";
    $("#supuestos").textContent = "Supuestos de ejemplo para el perfil " + D.perfiles[perfil].nombre + ": desfavorable " + pct(e.desfavorable) + ", medio " + pct(e.medio) + " y favorable " + pct(e.favorable) + " efectivo anual. Skandia define estas tasas con su área de Cumplimiento.";
    grafica($("#proyGrafica"), { bajo: bajo, medio: medio, alto: alto, aportes: aportes, anios: s.anios }, redibujar);
  }

  function grafica(cont, d, animar) {
    var W = 320, H = 176, iz = 2, de = 2, ar = 10, ab = 24;
    var n = d.medio.length - 1;
    var maxV = Math.max(Math.max.apply(null, d.alto), Math.max.apply(null, d.aportes)) * 1.1;
    var minV = Math.min(0, Math.min.apply(null, d.bajo));
    function x(i) { return iz + (W - iz - de) * (i / n); }
    function y(v) { return ar + (H - ar - ab) * (1 - (v - minV) / (maxV - minV)); }
    function linea(arr) { return arr.map(function (v, i) { return (i ? "L" : "M") + x(i).toFixed(1) + " " + y(v).toFixed(1); }).join(" "); }
    var banda = linea(d.alto) + " " + d.bajo.slice().reverse().map(function (v, k) { return "L" + x(n - k).toFixed(1) + " " + y(v).toFixed(1); }).join(" ") + " Z";
    var rejilla = [1, 2, 3].map(function (k) {
      var v = maxV / 3.3 * k, yy = y(v).toFixed(1);
      return '<line x1="' + iz + '" x2="' + (W - de) + '" y1="' + yy + '" y2="' + yy + '" stroke="#e4e4e4" stroke-width="1"/>' +
        '<text x="' + (iz + 2) + '" y="' + (yy - 4) + '" font-size="10" font-weight="600" fill="#6b6b6b">' + esc(pesosEje(v)) + "</text>";
    }).join("");
    var mitad = Math.round(d.anios / 2);
    var xMitad = d.anios >= 2 ? x(Math.min(n, mitad * 12)) : x(n / 2);
    var etiquetas = '<text x="' + iz + '" y="' + (H - 6) + '" font-size="10.5" font-weight="700" fill="#5f5f5f">Hoy</text>' +
      '<text x="' + xMitad.toFixed(1) + '" y="' + (H - 6) + '" font-size="10.5" font-weight="700" fill="#5f5f5f" text-anchor="middle">' + (d.anios >= 2 ? "Año " + mitad : "6 meses") + "</text>" +
      '<text x="' + (W - de) + '" y="' + (H - 6) + '" font-size="10.5" font-weight="700" fill="#5f5f5f" text-anchor="end">' + (d.anios === 1 ? "1 año" : "Año " + d.anios) + "</text>";
    var fin = '<circle cx="' + x(n) + '" cy="' + y(d.alto[n]).toFixed(1) + '" r="3.5" fill="#00c83c"/>' +
      '<circle cx="' + x(n) + '" cy="' + y(d.bajo[n]).toFixed(1) + '" r="3.5" fill="#00c83c"/>' +
      '<circle cx="' + x(n) + '" cy="' + y(d.medio[n]).toFixed(1) + '" r="5" fill="#fff" stroke="#00a030" stroke-width="3"/>';
    var etiqueta = "Proyección a " + (d.anios === 1 ? "1 año" : d.anios + " años") + ": escenario desfavorable " + pesosCorto(d.bajo[n]) + ", medio " + pesosCorto(d.medio[n]) + " y favorable " + pesosCorto(d.alto[n]) + ". Total aportado " + pesosCorto(d.aportes[n]) + ".";
    cont.innerHTML = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(etiqueta) + '">' + rejilla +
      '<g class="revela' + (animar ? "" : " in") + '">' +
        '<path d="' + banda + '" fill="rgba(0,200,60,.2)"/>' +
        '<path d="' + linea(d.aportes) + '" fill="none" stroke="#7a7a7a" stroke-width="2" stroke-dasharray="5 5"/>' +
        '<path d="' + linea(d.medio) + '" fill="none" stroke="#00a030" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>' +
        fin + "</g>" + etiquetas + "</svg>";
    if (animar) {
      var g = $(".revela", cont);
      requestAnimationFrame(function () { requestAnimationFrame(function () { g.classList.add("in"); }); });
      setTimeout(function () { g.classList.add("in"); }, 60);
    }
  }

  /* ---------------- Rutas ---------------- */
  function elegirRuta(ruta) {
    medir("sim_ruta", { ruta: ruta, sugerida: rutaSugerida(), perfil: D.perfiles[est.perfil].nombre });
    if (ruta === "asesor") ir("agenda");
    else if (ruta === "whatsapp") abrirWhatsApp();
    else abrirEnLinea();
  }

  function codigoSesion() {
    if (!est.codigo) {
      var f = new Date();
      est.codigo = "SKS-" + f.getFullYear() + String(f.getMonth() + 1).padStart(2, "0") + String(f.getDate()).padStart(2, "0") + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
      guardar();
    }
    return est.codigo;
  }

  function abrirWhatsApp() {
    var dlg = $("#hojaWhatsapp");
    var msj = "Hola, hice el simulador de inversión de Skandia. Mi perfil es " + D.perfiles[est.perfil].nombre + ". Quiero invertir " + FRASE_MONTO[est.r.monto] + " y podría necesitar el dinero " + FRASE_PLAZO[est.r.horizonte] + ". ¿Me ayudan a armar mi plan? (Código " + codigoSesion() + ")";
    $("#waMensaje").textContent = msj;
    abrirHoja(dlg);
  }
  function abrirEnLinea() { abrirHoja($("#hojaEnLinea")); }
  function abrirHoja(dlg) {
    if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
  }
  function cerrarHoja(dlg) { if (dlg.open) { if (typeof dlg.close === "function") dlg.close(); else dlg.removeAttribute("open"); } }

  /* ---------------- Agenda (formulario que califica) ---------------- */
  var formIniciado = false;
  function pintarAgenda() {
    var perf = calcularPerfil();
    var chips = [
      "Perfil " + D.perfiles[perf.clave].nombre,
      (opcion("monto", est.r.monto) || {}).t,
      (opcion("horizonte", est.r.horizonte) || {}).t,
      (opcion("objetivo", est.r.objetivo) || {}).t
    ];
    if (est.interes.length) chips.push(est.interes.length === 1 ? "1 portafolio de interés" : est.interes.length + " portafolios de interés");
    $("#contextoChips").innerHTML = chips.filter(Boolean).map(function (c) { return '<span class="chip">' + esc(c) + "</span>"; }).join("");
  }

  function validar(form) {
    var errores = [];
    function marcar(campo, ok) {
      var cont = campo.closest(".campo") || campo.closest(".autoriza");
      if (cont) cont.classList.toggle("invalido", !ok);
      campo.setAttribute("aria-invalid", String(!ok));
      if (!ok) errores.push(campo);
    }
    var nombre = form.nombre, apellidos = form.apellidos, cel = form.celular, correo = form.correo, aut = form.autorizacion;
    marcar(nombre, nombre.value.trim().length >= 2);
    marcar(apellidos, apellidos.value.trim().length >= 2);
    marcar(cel, /^3\d{9}$/.test(soloDigitos(cel.value)));
    marcar(correo, /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo.value.trim()));
    marcar(aut, aut.checked);
    return errores;
  }

  function construirLead(contacto) {
    var perf = completas() ? calcularPerfil() : null;
    var respuestas = {};
    PREG.forEach(function (p) { var o = opcion(p.id, est.r[p.id]); respuestas[p.id] = o ? o.t : null; });
    var lead = {
      lead_id: codigoSesion(),
      estado: contacto ? "enviado" : "en construcción",
      fecha: new Date().toISOString(),
      contacto: contacto || "(se completa al agendar)",
      perfil: perf ? { resultado: D.perfiles[perf.clave].nombre, puntaje: perf.puntaje, ajuste: perf.topes.length ? perf.topes.join("; ") : null } : "(pendiente)",
      respuestas: respuestas,
      portafolios_sugeridos: (est.sugeridos || []).map(function (id) { return D.portafolios[id].nombre; }),
      portafolios_de_interes: est.interes.map(function (id) { return D.portafolios[id].nombre; }),
      simulacion: est.sim ? { monto_inicial: est.sim.monto, aporte_mensual: est.sim.aporte, anios: est.sim.anios, ajustada_por_la_persona: !!est.sim.ajustada } : null,
      ruta_sugerida: perf ? rutaSugerida() : null,
      prioridad_comercial: est.r.monto ? prioridad() : null,
      variante_anuncio: VARIANTE,
      origen: ORIGEN
    };
    return lead;
  }

  function iniciarFormulario() {
    var form = $("#formAgenda");
    if (!form) return;
    form.addEventListener("focusin", function () {
      if (!formIniciado) { formIniciado = true; medir("lead_formulario_inicio", { perfil: D.perfiles[est.perfil || "observador"].nombre }); }
    });
    var cel = form.celular;
    cel.addEventListener("input", function () {
      var d = soloDigitos(cel.value);
      if (d.indexOf("57") === 0 && d.length > 10) d = d.slice(2);
      d = d.slice(0, 10);
      cel.value = d.replace(/^(\d{3})(\d{0,3})(\d{0,4}).*/, function (_, a, b, c) { return [a, b, c].filter(Boolean).join(" "); });
    });
    $$("input", form).forEach(function (inp) {
      inp.addEventListener("blur", function () {
        var cont = inp.closest(".campo");
        if (cont && cont.classList.contains("invalido")) validar(form);
      });
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var errores = validar(form);
      if (errores.length) {
        medir("lead_formulario_error", { campos: errores.map(function (x) { return x.name; }) });
        errores[0].focus();
        return;
      }
      var canal = form.canal.value, horario = form.horario.value;
      var contacto = {
        nombre: form.nombre.value.trim(),
        apellidos: form.apellidos.value.trim(),
        celular: "+57" + soloDigitos(form.celular.value),
        correo: form.correo.value.trim().toLowerCase(),
        canal_preferido: canal,
        horario: horario,
        autorizacion_datos: true,
        autorizacion_fecha: new Date().toISOString()
      };
      var lead = construirLead(contacto);
      medir("generate_lead", { lead_id: lead.lead_id, perfil: lead.perfil.resultado, monto_rango: lead.respuestas.monto, canal: canal, horario: horario, prioridad: lead.prioridad_comercial, variante: VARIANTE, portafolios_de_interes: lead.portafolios_de_interes.length });
      store.set("skSimLead", lead);
      Panel.lead(lead, true);
      var boton = $("button[type=submit]", form);
      boton.disabled = true;
      boton.textContent = "Agendando…";
      despues(DEMO ? 900 : 500, function () { location.href = "gracias/" + (DEMO ? "?demo=1" : ""); });
    });
  }

  /* ---------------- Inicio del simulador ---------------- */
  function initSimulador() {
    Panel.init();
    medir("sim_vista", { variante: VARIANTE, anuncio: D.variantes[VARIANTE].anuncio, origen: ORIGEN.utm_source ? ORIGEN.utm_source + " / " + (ORIGEN.utm_medium || "") : "(directo)" });

    function empezar() {
      if (!est.iniciado) { est.iniciado = true; guardar(); }
      medir("sim_inicio", { variante: VARIANTE });
      var primera = PREG.findIndex(function (p) { return est.r[p.id] == null; });
      ir(completas() ? "resultado" : "p" + ((primera < 0 ? 0 : primera) + 1));
    }
    $$("#btnEmpezar, [data-empezar]").forEach(function (b) { b.addEventListener("click", empezar); });
    $("#btnAtras").addEventListener("click", volver);
    $("#barraPrincipal").addEventListener("click", function () { elegirRuta($("#barraPrincipal").getAttribute("data-ruta")); });
    $("#barraWa").addEventListener("click", function () { elegirRuta("whatsapp"); });
    $(".cab__logo").addEventListener("click", function (e) { e.preventDefault(); ir("inicio"); });

    // Hojas
    $$(".hoja").forEach(function (dlg) {
      dlg.addEventListener("click", function (e) { if (e.target === dlg) cerrarHoja(dlg); });
      $$("[data-cerrar]", dlg).forEach(function (b) { b.addEventListener("click", function () { cerrarHoja(dlg); }); });
    });
    $("#waContinuar").addEventListener("click", function () {
      medir("whatsapp_clic", { lead_id: codigoSesion(), perfil: D.perfiles[est.perfil].nombre, prioridad: prioridad() });
      cerrarHoja($("#hojaWhatsapp"));
      aviso("Demo: aquí se abre el WhatsApp oficial de Skandia con tu mensaje y tu código.");
    });
    $$("[data-tienda]").forEach(function (a) {
      a.addEventListener("click", function () { medir("app_clic", { tienda: a.getAttribute("data-tienda"), perfil: D.perfiles[est.perfil].nombre }); });
    });
    $("#enLineaAsesor").addEventListener("click", function () { cerrarHoja($("#hojaEnLinea")); ir("agenda"); });

    iniciarFormulario();
    window.addEventListener("popstate", function () { mostrar(pasoDeHash()); });

    // Precarga las fotos de la primera pregunta mientras la persona lee el inicio
    function precargar() { PREG.forEach(function (p) { p.opciones.forEach(function (o) { if (o.foto) { var im = new Image(); im.src = o.foto; } }); }); }
    if ("requestIdleCallback" in window) window.requestIdleCallback(precargar, { timeout: 2500 }); else setTimeout(precargar, 1500);

    var inicial = pasoDeHash();
    history.replaceState({ paso: inicial }, "");
    pasoActual = inicial;
    mostrar(inicial);
    Panel.lead(construirLead(null), false);
  }

  /* ================================================================
     Página de gracias
     ================================================================ */
  function initGracias() {
    Panel.init();
    var lead = store.get("skSimLead", null);
    medir("sim_gracias_vista", lead ? { lead_id: lead.lead_id, perfil: lead.perfil.resultado, prioridad: lead.prioridad_comercial } : {});
    if (lead) Panel.lead(lead, true);
    var cont = $("#graciasDetalle");
    if (!lead || !lead.contacto || typeof lead.contacto !== "object") {
      $("#graciasTitulo").textContent = "¡Gracias! Recibimos tu solicitud";
      return;
    }
    var c = lead.contacto;
    var perfilClave = Object.keys(D.perfiles).filter(function (k) { return D.perfiles[k].nombre === lead.perfil.resultado; })[0] || "observador";
    var cel = c.celular.replace(/^\+57(\d{3})(\d{3})(\d{4})$/, "+57 $1 $2 $3");
    $("#graciasTitulo").textContent = "¡Listo, " + c.nombre.split(" ")[0] + "! Agendamos tu asesoría";
    $("#graciasBajada").textContent = "Un experto financiero de Skandia te contactará por " + (c.canal_preferido === "WhatsApp" ? "WhatsApp" : "llamada") + " en el horario que elegiste, con tus respuestas a la mano: no tendrás que repetirlas.";
    $("#citaCanal").textContent = (c.canal_preferido === "WhatsApp" ? "WhatsApp" : "Llamada") + " · " + c.horario;
    $("#citaNumero").textContent = "Al " + cel + " · Código " + lead.lead_id;
    $("#citaIcono").innerHTML = c.canal_preferido === "WhatsApp" ? icoWA() : ico("telefono");
    $("#pasoDos").textContent = "Tu perfil " + lead.perfil.resultado + ", tus 3 portafolios y tu proyección.";
    var s = lead.simulacion || {};
    var filas = [
      ["Perfil", lead.perfil.resultado],
      ["Meta", lead.respuestas.objetivo],
      ["Monto", lead.respuestas.monto],
      ["Plazo", lead.respuestas.horizonte],
      ["Portafolios", lead.portafolios_sugeridos.join(" · ")]
    ];
    if (s.monto_inicial != null) filas.push(["Simulación", pesosCorto(s.monto_inicial) + " + " + pesos(s.aporte_mensual) + " al mes · " + s.anios + (s.anios === 1 ? " año" : " años")]);
    $("#resumen").innerHTML = '<div class="resumen__fila"><strong>Tu plan</strong><span class="tag tag--' + perfilClave + '">' + esc(lead.perfil.resultado) + "</span></div><ul>" +
      filas.map(function (f) { return "<li><span>" + esc(f[0]) + "</span><strong>" + esc(f[1]) + "</strong></li>"; }).join("") + "</ul>";
    $("#lecturas").innerHTML = D.lecturas.map(function (l) {
      var url = l.url.replace("{ideas}", D.perfiles[perfilClave].paginaIdeas);
      return '<li><a href="' + esc(url) + '" target="_blank" rel="noopener" data-lectura="' + esc(l.t) + '"><span class="lect__icono">' + ico(l.icono) + "</span><span><strong>" + esc(l.t) + "</strong><small>" + esc(l.d) + "</small></span>" + ico("externo") + "</a></li>";
    }).join("");
    $$("[data-lectura]").forEach(function (a) { a.addEventListener("click", function () { medir("gracias_contenido_clic", { contenido: a.getAttribute("data-lectura") }); }); });
    cont.hidden = false;
  }

  if (PAGINA === "gracias") initGracias();
  else initSimulador();

  // API de pruebas para verificar desde la consola
  window.SkandiaSimulador = {
    estado: function () { return JSON.parse(JSON.stringify(est)); },
    perfil: function () { return completas() ? calcularPerfil() : null; },
    proyectar: proyectar,
    lead: function () { return construirLead(null); }
  };
})();
