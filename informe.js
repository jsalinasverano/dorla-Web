/* Informe gratis: cuatro pasos y una hoja que se va escribiendo. Solo enseña
   cuentas hechas con lo que contesta la persona; el resto va por correo. */
(function () {
  "use strict";
  var DESTINO = "https://n8n.srv1738995.hstgr.cloud/webhook/dorla-informe";
  window.DORLA_DESTINO = DESTINO;
  var f = document.getElementById("informe"); if (!f) return;
  var el = function (id) { return document.getElementById(id); };
  var pasos = [].slice.call(f.querySelectorAll("fieldset")), puntos = [].slice.call(document.querySelectorAll(".inf-pasos li"));
  var aviso = el("inf-aviso"), sig = el("inf-sig"), atras = el("inf-atras"), paso = 0, tocado = false, inicio = Date.now();
  var num = function (n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, "."); };
  var uno = function (n) { var c = f.querySelector('[name="' + n + '"]:checked'); return c ? c.value : ""; };
  var LO = { nombres: "Nombres y listas", citas: "Citas y cambios de hora", correos: "Correos y dudas de los alumnos", retoques: "Peticiones de retoque", maqueta: "Montar la orla", pedidos: "Pedidos de copias" };
  var marca = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4 10.5 4 4 8-9"/></svg>';
  var tareas = function () { return [].map.call(f.querySelectorAll('[name="tareas"]:checked'), function (c) { return c.value; }); };
  function pinta() {
    var al = +el("inf-alumnos").value, or = +el("inf-orlas").value, h = +el("inf-horas").value;
    el("o-alumnos").textContent = num(al); el("o-orlas").textContent = num(or); el("o-horas").textContent = String(h).replace(".", ",") + " h";
    el("inf-alumnos").setAttribute("aria-valuetext", num(al) + " alumnos");
    el("inf-orlas").setAttribute("aria-valuetext", or + (or === 1 ? " orla" : " orlas"));
    el("inf-horas").setAttribute("aria-valuetext", h + " horas por orla");
    var total = or * h, jor = Math.round(total / 8);
    el("h-quien").textContent = "Para " + (el("inf-estudio").value.trim() || el("inf-nombre").value.trim() || "tu estudio");
    el("h-horas").textContent = paso > 0 ? num(total) + " h" : num(al);
    el("h-texto").textContent = paso > 0 ? (tocado ? "es lo que te lleva hoy una campaña" : "sería tu campaña con " + String(h).replace(".", ",") + " h por orla") + (jor > 1 ? ": unas " + num(jor) + " jornadas de 8 horas." : ".") : "alumnos al año, en " + num(or) + (or === 1 ? " orla." : " orlas.");
    var paga = uno("monta") === "pago"; el("inf-paga").hidden = !paga;
    var li = [], gasto = "", coste = parseFloat(el("inf-coste").value);
    if (paga && coste > 0 && coste <= 5000) gasto = " Y pagas " + num(or * coste) + " € por montarlas.";
    if (paso > 1 && tareas().length) li = li.concat(tareas().map(function (t) { return LO[t]; }));
    if (paso > 0) el("h-texto").textContent += gasto;
    el("t-n").textContent = el("h-horas").textContent; el("t-t").textContent = paso > 0 ? (jor > 1 ? "Unas " + num(jor) + " jornadas de trabajo al año" : "de trabajo al año") : "alumnos, en " + num(or) + (or === 1 ? " orla" : " orlas");
    el("h-tit").hidden = !li.length;
    el("inf-legal").hidden = paso < pasos.length - 1;
    el("h-lista").innerHTML = li.map(function (t) { return "<li>" + marca + "<span>" + t + "</span></li>"; }).join("");
    el("h-lista").hidden = !li.length;
  }
  function ir(n, foco) {
    paso = n;
    pasos.forEach(function (p, i) { p.hidden = i !== n; });
    puntos.forEach(function (p, i) { p.classList.toggle("hecho", i <= n); });
    atras.hidden = n === 0; sig.textContent = n === pasos.length - 1 ? "Quiero mi informe" : "Siguiente";
    aviso.textContent = ""; pinta();
    if (foco) { var l = pasos[n].querySelector("legend"); l.focus({ preventScroll: true }); var y = f.getBoundingClientRect().top; if (y < 70 || y > innerHeight * .6) scrollTo({ top: scrollY + y - 100, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
  }
  var correoOk = function () { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el("inf-correo").value.trim()); };
  function falta() {
    if (paso === 1 && !uno("monta")) { senala("[name=monta]"); return "Dinos quién monta la orla."; }
    if (paso === 1 && uno("monta") === "pago" && el("inf-coste").value && !(+el("inf-coste").value >= 0 && +el("inf-coste").value <= 5000)) { el("inf-coste").focus(); return "Revisa lo que pagas por orla."; }
    if (paso === 2 && !uno("extras")) { senala("[name=extras]"); return "Dinos si hoy vendes copias o algún extra."; }
    if (paso === 3) {
      var n = el("inf-nombre"), c = el("inf-correo"), a = n.value.trim().length > 1, b = correoOk();
      n.setAttribute("aria-invalid", !a); c.setAttribute("aria-invalid", !b);
      if (!a) { n.focus(); return "Escribe tu nombre."; } if (!b) { c.focus(); return "Revisa el correo: ahí te mandamos el informe."; }
      var t = el("inf-telefono"), d = t.value.replace(/\D/g, ""); if (t.value.trim() && d.length < 9) { t.setAttribute("aria-invalid", "true"); t.focus(); return "Revisa el teléfono: nos hacen falta al menos 9 cifras. También puedes dejarlo vacío."; }
    }
    return "";
  }
  f.addEventListener("input", function (e) { if (e.target.id === "inf-horas") tocado = true; if (e.target.getAttribute("aria-invalid") === "true") e.target.setAttribute("aria-invalid", "false"); aviso.textContent = ""; pinta(); });
  var senala = function (s) { var c = f.querySelector(s); if (c) c.focus(); };
  atras.addEventListener("click", function () { ir(paso - 1, true); });
  f.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var m = falta(); if (m) { aviso.textContent = m; return; }
    if (paso === 1) tocado = true;
    if (paso < pasos.length - 1) { ir(paso + 1, true); return; }
    sig.disabled = true; sig.textContent = "Enviando…";
    var d = { tipo: "informe", alumnos: +el("inf-alumnos").value, orlas: +el("inf-orlas").value, horas: +el("inf-horas").value, monta: uno("monta"), coste: uno("monta") === "pago" ? +el("inf-coste").value || 0 : 0, tareas: tareas(), extras: uno("extras"), nombre: el("inf-nombre").value.trim(), estudio: el("inf-estudio").value.trim(), correo: el("inf-correo").value.trim(), telefono: el("inf-telefono").value.trim(), web_alt: el("inf-web").value, seg: Math.round((Date.now() - inicio) / 1000) };
    fetch(DESTINO, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) })
      .then(function (r) { if (!r.ok) throw 0; f.hidden = true; el("inf-cab").hidden = true; el("inf-fin").hidden = false; el("fin-nombre").textContent = "Gracias, " + d.nombre.split(" ")[0] + "."; el("fin-correo").textContent = d.correo; el("fin-nombre").focus(); })
      .catch(function () { sig.disabled = false; sig.textContent = "Quiero mi informe"; sig.focus(); aviso.textContent = "No se ha podido enviar. Tus respuestas siguen aquí: vuelve a probar en un momento."; });
  });
  ir(0);
})();
