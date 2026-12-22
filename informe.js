/* Informe gratis: una pregunta por pantalla y una hoja que se va escribiendo. Solo enseña
   cuentas hechas con lo que contesta la persona; el resto va por correo. */
(function () {
  "use strict";
  var DESTINO = "https://n8n.srv1738995.hstgr.cloud/webhook/dorla-informe";
  window.DORLA_DESTINO = DESTINO;
  var f = document.getElementById("informe"); if (!f) return;
  var el = function (id) { return document.getElementById(id); };
  var pasos = [].slice.call(f.querySelectorAll("fieldset")), puntos = [].slice.call(document.querySelectorAll(".inf-pasos li"));
  var aviso = el("inf-aviso"), sig = el("inf-sig"), atras = el("inf-atras"), paso = 0, cambio = 0, tocado = false, inicio = Date.now();
  var num = function (n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, "."); };
  var uno = function (n) { var c = f.querySelector('[name="' + n + '"]:checked'); return c ? c.value : ""; };
  var LO = { nombres: "Nombres y listas", citas: "Citas y cambios de hora", correos: "Correos y dudas de los alumnos", retoques: "Peticiones de retoque", maqueta: "Montar la orla", pedidos: "Pedidos de copias" };
  var marca = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4 10.5 4 4 8-9"/></svg>';
  var tareas = function () { return [].map.call(f.querySelectorAll('[name="tareas"]:checked'), function (c) { return c.value; }); };
  var LC = { universidades: "universidades", institutos: "institutos", colegios: "colegios", otros: "otros centros" };
  var centros = function () { return [].map.call(f.querySelectorAll('[name="centros"]:checked'), function (c) { return c.value; }); };
  var junta = function (a) { return a.length > 1 ? a.slice(0, -1).join(", ") + " y " + a[a.length - 1] : a[0] || ""; };
  var CUANTAS = 2, MONTA = 3, HORAS = 4, TAREAS = 5;
  function pinta() {
    var al = +el("inf-alumnos").value, or = +el("inf-orlas").value, h = +el("inf-horas").value;
    el("o-alumnos").textContent = num(al) + (al >= 4000 ? " o más" : ""); el("o-orlas").textContent = num(or) + (or >= 100 ? " o más" : "");
    [].forEach.call(f.querySelectorAll("[data-suma]"), function (b) { var c = el(b.dataset.de); b.setAttribute("aria-disabled", c.value === (+b.dataset.suma > 0 ? c.max : c.min)); });
    el("ay-pocos").hidden = al / or >= 5;
    el("ay-horas").textContent = uno("monta") === "yo" ? "Cuenta correos, listas, retoques y montaje. La sesión de fotos, no." : "Cuenta solo tu tiempo: correos, listas y retoques. El montaje y la sesión de fotos, no.";
    el("l-coment").textContent = uno("quien") === "otra" ? "Cuéntanos a qué te dedicas" : "¿Quieres contarnos algo más?"; el("o-horas").textContent = String(h).replace(".", ",") + " h";
    el("inf-alumnos").setAttribute("aria-valuetext", num(al) + " alumnos");
    el("inf-orlas").setAttribute("aria-valuetext", or + (or === 1 ? " orla" : " orlas"));
    el("inf-horas").setAttribute("aria-valuetext", h + " horas por orla");
    var total = or * h, jor = Math.round(total / 8);
    el("h-quien").textContent = "Para " + (el("inf-estudio").value.trim() || el("inf-nombre").value.trim() || (uno("quien") === "estudio" ? "tu estudio" : "ti"));
    var conHoras = paso >= HORAS, sitio = junta(centros().map(function (c) { return LC[c]; }));
    el("h-vacia").hidden = paso >= CUANTAS || !!sitio; el("h-grande").hidden = el("h-laminas").hidden = paso < CUANTAS; document.querySelector(".tira").hidden = paso < CUANTAS;
    el("h-sitio").textContent = sitio ? "Orlas para " + sitio : ""; el("h-sitio").hidden = !sitio;
    if (el("h-laminas").childElementCount !== or) el("h-laminas").innerHTML = new Array(or + 1).join("<i></i>");
    el("h-horas").textContent = conHoras ? num(total) + " h" : num(al);
    el("h-texto").textContent = conHoras ? (tocado ? "es lo que te lleva hoy una campaña" : "sería tu campaña con " + String(h).replace(".", ",") + " h por orla") + (jor > 1 ? ": unas " + num(jor) + " jornadas de 8 horas." : ".") : "alumnos al año, en " + num(or) + (or === 1 ? " orla." : " orlas.");
    var paga = uno("monta") === "pago"; el("inf-paga").hidden = !paga;
    var li = [], gasto = "", coste = parseFloat(el("inf-coste").value);
    if (paga && coste > 0 && coste <= 5000) gasto = " Y pagas " + num(or * coste) + " € por montarlas.";
    if (paso >= TAREAS && tareas().length) li = li.concat(tareas().map(function (t) { return LO[t]; }));
    if (paso >= MONTA) el("h-texto").textContent += gasto;
    el("t-n").textContent = el("h-horas").textContent; el("t-t").textContent = conHoras ? (jor > 1 ? "Unas " + num(jor) + " jornadas de trabajo al año" : "de trabajo al año") : "alumnos, en " + num(or) + (or === 1 ? " orla" : " orlas");
    el("h-tit").hidden = !li.length;
    el("inf-legal").hidden = paso < pasos.length - 1;
    el("h-lista").innerHTML = li.map(function (t) { return "<li>" + marca + "<span>" + t + "</span></li>"; }).join("");
    el("h-lista").hidden = !li.length;
  }
  function ir(n, foco) {
    cambio = Date.now();
    paso = n;
    pasos.forEach(function (p, i) { p.hidden = i !== n; });
    puntos.forEach(function (p, i) { p.classList.toggle("hecho", i <= n); });
    atras.hidden = n === 0; sig.textContent = n === pasos.length - 1 ? "Quiero mi informe" : "Siguiente";
    el("inf-num").textContent = (n + 1) + " de " + pasos.length; aviso.textContent = ""; pinta();
    if (foco) { var l = pasos[n].querySelector("legend"); l.focus({ preventScroll: true }); var y = el("inf-cab").getBoundingClientRect().top; if (y < 80 || y > innerHeight * .4) scrollTo({ top: scrollY + y - 100, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
  }
  var correoOk = function () { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el("inf-correo").value.trim()); };
  function falta() {
    if (paso === 0 && !uno("quien")) { senala("[name=quien]"); return "Elige la que más se parezca a ti."; }
    if (paso === 1 && !centros().length) { senala("[name=centros]"); return "Marca al menos uno."; }
    if (paso === MONTA && !uno("monta")) { senala("[name=monta]"); return "Elige una de las tres."; }
    if (paso === MONTA && uno("monta") === "pago" && !el("inf-coste").checkValidity()) { el("inf-coste").setAttribute("aria-invalid", "true"); el("inf-coste").focus(); return "Revisa el precio: tiene que ser un número entre 0 y 5.000."; }
    if (paso === pasos.length - 1) {
      var n = el("inf-nombre"), c = el("inf-correo"), a = n.value.trim().length > 1, b = correoOk();
      n.setAttribute("aria-invalid", !a); c.setAttribute("aria-invalid", !b);
      if (!a) { n.focus(); return "Escribe tu nombre."; } if (!b) { c.focus(); return "Revisa el correo: ahí te mandamos el informe."; }
      var t = el("inf-telefono"), d = t.value.replace(/\D/g, ""); if (t.value.trim() && d.length < 9) { t.setAttribute("aria-invalid", "true"); t.focus(); return "Revisa el teléfono: nos hacen falta al menos 9 cifras. También puedes dejarlo vacío."; }
    }
    return "";
  }
  f.addEventListener("input", function (e) { if (e.target.id === "inf-horas") tocado = true; if (e.target.getAttribute("aria-invalid") === "true") e.target.setAttribute("aria-invalid", "false"); aviso.textContent = ""; pinta(); });
  var senala = function (s) { var c = f.querySelector(s); if (c) c.focus(); };
  // Un toque en una respuesta única pasa a la siguiente. Con el teclado no, para poder recorrerlas.
  // Tras cambiar de pregunta, un segundo toque despistado no marca nada.
  f.addEventListener("click", function (e) { if (e.detail > 0 && Date.now() - cambio < 400 && e.target.matches(".tarj input")) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  f.addEventListener("click", function (e) {
    var b = e.target.closest("[data-suma]");
    if (b) { var c = el(b.dataset.de); if (b.getAttribute("aria-disabled") === "true") return; if (+b.dataset.suma > 0) c.stepUp(); else c.stepDown(); c.dispatchEvent(new Event("input", { bubbles: true })); return; }
    var i = e.target, p = paso;
    if (e.detail > 0 && i.type === "radio" && !(i.name === "monta" && i.value === "pago")) setTimeout(function () { if (paso === p && i.checked) ir(p + 1, true); }, 260);
    if (i.type === "radio" && i.value === "pago" && e.detail > 0) setTimeout(function () { el("inf-paga").scrollIntoView({ block: "nearest" }); }, 60);
  });
  atras.addEventListener("click", function () { ir(paso - 1, true); });
  f.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var m = falta(); if (m) { aviso.textContent = m; return; }
    if (paso === HORAS) tocado = true;
    if (paso < pasos.length - 1) { ir(paso + 1, true); return; }
    sig.disabled = true; sig.textContent = "Enviando…";
    var d = { tipo: "informe", quien: uno("quien"), centros: centros(), comentario: el("inf-coment").value.trim(), alumnos: +el("inf-alumnos").value, orlas: +el("inf-orlas").value, horas: +el("inf-horas").value, monta: uno("monta"), coste: uno("monta") === "pago" ? +el("inf-coste").value || 0 : 0, tareas: tareas(), nombre: el("inf-nombre").value.trim(), estudio: el("inf-estudio").value.trim(), correo: el("inf-correo").value.trim(), telefono: el("inf-telefono").value.trim(), web_alt: el("inf-web").value, seg: Math.round((Date.now() - inicio) / 1000) };
    fetch(DESTINO, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) })
      .then(function (r) { if (!r.ok) throw 0; f.hidden = true; el("inf-cab").hidden = true; el("inf-fin").hidden = false; el("fin-nombre").textContent = "Gracias, " + d.nombre.split(" ")[0] + "."; el("fin-correo").textContent = d.correo; el("fin-nombre").focus(); })
      .catch(function () { sig.disabled = false; sig.textContent = "Quiero mi informe"; sig.focus(); aviso.textContent = "No se ha podido enviar. Tus respuestas siguen aquí: vuelve a probar en un momento."; });
  });
  ir(0);
})();
