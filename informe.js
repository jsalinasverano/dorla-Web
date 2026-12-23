/* Informe gratis: una pregunta por pantalla y una hoja que se va escribiendo. Solo enseña
   cuentas hechas con lo que contesta la persona; el resto va por correo. */
(function () {
  "use strict";
  var DESTINO = "https://n8n.srv1738995.hstgr.cloud/webhook/dorla-informe";
  window.DORLA_DESTINO = DESTINO;
  var f = document.getElementById("informe"); if (!f) return;
  var el = function (id) { return document.getElementById(id); };
  var pasos = [].slice.call(f.querySelectorAll("fieldset")), puntos = [].slice.call(document.querySelectorAll(".inf-pasos li"));
  var aviso = el("inf-aviso"), sig = el("inf-sig"), atras = el("inf-atras"), paso = 0, cambio = 0, inicio = Date.now();
  var num = function (n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, "."); };
  var uno = function (n) { var c = f.querySelector('[name="' + n + '"]:checked'); return c ? c.value : ""; };
  var LO = { nombres: "Nombres y listas", citas: "Citas y cambios de hora", correos: "Correos y dudas de los alumnos", retoques: "Peticiones de retoque", maqueta: "Montar la orla", pedidos: "Pedidos de copias" };
  var marca = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4 10.5 4 4 8-9"/></svg>';
  var tareas = function () { return [].map.call(f.querySelectorAll('[name="tareas"]:checked'), function (c) { return c.value; }); };
  var LC = { universidades: "universidades", institutos: "institutos", colegios: "colegios", otros: "otros centros" };
  var centros = function () { return [].map.call(f.querySelectorAll('[name="centros"]:checked'), function (c) { return c.value; }); };
  var junta = function (a) { return a.length > 1 ? a.slice(0, -1).join(", ") + " y " + a[a.length - 1] : a[0] || ""; };
  // Horas que cuenta cada tramo; se ven en la propia tarjeta. «No lo sé» no lleva cifra en la web.
  var TRAMO = { tarde: 4, dia: 8, dos: 16, semana: 40 }, ajeno = function () { return !!uno("monta") && uno("monta") !== "yo"; };
  var txt = function (id) { return el(id).value.trim(); };
  var CUANTAS = 2, MONTA = 3, HORAS = 4, TAREAS = 5;
  function pinta() {
    var al = +el("inf-alumnos").value, or = +el("inf-orlas").value, h = TRAMO[uno("tramo")] || 0;
    el("o-alumnos").textContent = num(al) + (al >= 4000 ? " o más" : ""); el("o-orlas").textContent = num(or) + (or >= 100 ? " o más" : "");
    [].forEach.call(f.querySelectorAll("[data-suma]"), function (b) { var c = el(b.dataset.de); b.setAttribute("aria-disabled", c.value === (+b.dataset.suma > 0 ? c.max : c.min)); });
    el("ay-pocos").hidden = al / or >= 5;
    el("ay-horas").textContent = ajeno() ? "Sumando ratos: correos, listas, retoques e imprenta. No cuentes el montaje ni la sesión de fotos." : "Sumando ratos: correos, listas, retoques, montaje e imprenta. No cuentes la sesión de fotos.";
    // Si no monta él, montar no le quita tiempo.
    var mo = f.querySelector('[name="tareas"][value="maqueta"]'); mo.closest("label").hidden = ajeno(); if (ajeno()) mo.checked = false;
    el("c-otra").hidden = uno("quien") !== "otra"; el("c-otros").hidden = centros().indexOf("otros") < 0;
    el("l-coment").textContent = uno("quien") === "otra" && !txt("inf-otra") ? "Cuéntanos a qué te dedicas" : "¿Quieres contarnos algo más?";
    el("inf-alumnos").setAttribute("aria-valuetext", num(al) + " alumnos");
    el("inf-orlas").setAttribute("aria-valuetext", or + (or === 1 ? " orla" : " orlas"));
    var total = or * h, jor = Math.round(total / 8);
    el("h-quien").textContent = "Para " + (el("inf-estudio").value.trim() || el("inf-nombre").value.trim() || (uno("quien") === "estudio" ? "tu estudio" : "ti"));
    var conHoras = paso >= HORAS && h > 0, mas = uno("tramo") === "semana", sitio = junta(centros().map(function (c) { return LC[c]; }));
    el("h-vacia").hidden = paso >= CUANTAS || !!sitio; el("h-grande").hidden = el("h-laminas").hidden = paso < CUANTAS; 
    el("h-sitio").textContent = sitio ? "Orlas para " + sitio : ""; el("h-sitio").hidden = !sitio;
    if (el("h-laminas").childElementCount !== or) el("h-laminas").innerHTML = new Array(or + 1).join("<i></i>");
    el("h-horas").textContent = conHoras ? num(total) + " h" : num(al);
    el("h-texto").textContent = conHoras ? (mas ? "o más te lleva hoy, cada año" : "al año es, más o menos, lo que te lleva hoy") + (jor > 1 ? ": unas " + num(jor) + " jornadas de 8 horas." : ".") : "alumnos al año, en " + num(or) + (or === 1 ? " orla." : " orlas.");
    var paga = ajeno() && uno("paga") === "si"; el("inf-paga").hidden = !ajeno(); el("c-coste").hidden = !paga;
    var li = [], gasto = "", coste = parseFloat(el("inf-coste").value);
    if (paga && coste > 0 && coste <= 5000) gasto = " Y pagas " + num(or * coste) + " € por montarlas.";
    if (paso >= TAREAS && tareas().length) li = li.concat(tareas().map(function (t) { return LO[t]; }));
    if (paso >= MONTA) el("h-texto").textContent += gasto;
    
    if (paso >= HORAS && uno("tramo") === "ns") el("h-texto").textContent += " Las horas las calculamos nosotros.";
    el("h-tit").hidden = !li.length;
    el("inf-legal").hidden = paso < pasos.length - 1;
    el("h-lista").innerHTML = li.map(function (t) { return "<li>" + marca + "<span>" + t + "</span></li>"; }).join("");
    el("h-lista").hidden = !li.length;
  }
  function ir(n, foco) {
    if (foco) cambio = Date.now();
    paso = n;
    pasos.forEach(function (p, i) { p.hidden = i !== n; });
    puntos.forEach(function (p, i) { p.classList.toggle("hecho", i <= n); });
    atras.hidden = n === 0; sig.textContent = n === pasos.length - 1 ? "Quiero mi informe" : "Siguiente";
    el("inf-num").textContent = (n + 1) + " de " + pasos.length; aviso.textContent = ""; pinta();
    document.querySelector(".inf-intro").classList.toggle("ya", n > 0);
    if (foco) { var l = pasos[n].querySelector("legend"); l.focus({ preventScroll: true }); var y = el("inf-cab").getBoundingClientRect().top; if (y < 80 || y > innerHeight * .25) scrollTo({ top: scrollY + y - 100, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
  }
  var correoOk = function () { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el("inf-correo").value.trim()); };
  function falta() {
    if (paso === 0 && !uno("quien")) { senala("[name=quien]"); return "Elige la que más se parezca a ti."; }
    if (paso === 1 && !centros().length) { senala("[name=centros]"); return "Marca al menos uno."; }
    if (paso === MONTA && !uno("monta")) { senala("[name=monta]"); return "Elige una de las cuatro."; }
    if (paso === MONTA && ajeno() && !uno("paga")) { senala("[name=paga]"); return "Dinos si lo pagas tú."; }
    if (paso === HORAS && !uno("tramo")) { senala("[name=tramo]"); return "Elige la que más se parezca. Si dudas, «No lo sé» también vale."; }
    if (paso === MONTA && ajeno() && uno("paga") === "si" && !el("inf-coste").checkValidity()) { el("inf-coste").setAttribute("aria-invalid", "true"); el("inf-coste").focus(); return "Revisa el precio: tiene que ser un número entre 0 y 5.000."; }
    if (paso === pasos.length - 1) {
      var n = el("inf-nombre"), c = el("inf-correo"), a = n.value.trim().length > 1, b = correoOk();
      n.setAttribute("aria-invalid", !a); c.setAttribute("aria-invalid", !b);
      if (!a) { n.focus(); return "Escribe tu nombre."; } if (!b) { c.focus(); return "Revisa el correo: ahí te mandamos el informe."; }
      var t = el("inf-telefono"), d = t.value.replace(/\D/g, ""); if (t.value.trim() && d.length < 9) { t.setAttribute("aria-invalid", "true"); t.focus(); return "Revisa el teléfono: nos hacen falta al menos 9 cifras. También puedes dejarlo vacío."; }
    }
    return "";
  }
  f.addEventListener("input", function (e) { if (e.target.getAttribute("aria-invalid") === "true") e.target.setAttribute("aria-invalid", "false"); aviso.textContent = ""; pinta(); });
  var senala = function (s) { var c = f.querySelector(s); if (c) c.focus(); };
  // Un toque en una respuesta única pasa a la siguiente. Con el teclado no, para poder recorrerlas.
  // Tras cambiar de pregunta, un segundo toque despistado no marca nada.
  f.addEventListener("click", function (e) { if (e.detail > 0 && Date.now() - cambio < 400 && e.target.matches(".tarj input")) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  f.addEventListener("click", function (e) {
    var b = e.target.closest("[data-suma]");
    if (b) { var c = el(b.dataset.de); if (b.getAttribute("aria-disabled") === "true") return; if (+b.dataset.suma > 0) c.stepUp(); else c.stepDown(); c.dispatchEvent(new Event("input", { bubbles: true })); return; }
    var i = e.target, p = paso;
    if (e.detail > 0 && i.type === "radio" && !(i.name === "monta" && i.value !== "yo") && i.value !== "otra" && i.value !== "si") setTimeout(function () { if (paso === p && i.checked) ir(p + 1, true); }, 260);
    // Lo que abre un cuadro no avanza: lleva a escribir ahí mismo.
    if (i.checked && e.detail > 0) { var c2 = { otra: "inf-otra", otros: "inf-otros", si: "inf-coste" }[i.value]; pinta(); if (c2) el(c2).focus(); else if (i.name === "monta" && i.value !== "yo") el("inf-paga").scrollIntoView({ block: "nearest" }); }
  });
  atras.addEventListener("click", function () { ir(paso - 1, true); });
  f.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var m = falta(); if (m) { aviso.textContent = m; return; }
    if (paso < pasos.length - 1) { ir(paso + 1, true); return; }
    sig.disabled = true; sig.textContent = "Enviando…";
    var d = { tipo: "informe", quien: uno("quien"), centros: centros(), comentario: el("inf-coment").value.trim(), alumnos: +el("inf-alumnos").value, orlas: +el("inf-orlas").value, horas: TRAMO[uno("tramo")] || null, tramo: uno("tramo"), monta: uno("monta"), paga: ajeno() ? uno("paga") : "", coste: ajeno() && uno("paga") === "si" ? +el("inf-coste").value || 0 : 0, quien_otra: uno("quien") === "otra" ? txt("inf-otra") : "", centros_otros: centros().indexOf("otros") >= 0 ? txt("inf-otros") : "", tareas: tareas(), nombre: el("inf-nombre").value.trim(), estudio: el("inf-estudio").value.trim(), correo: el("inf-correo").value.trim(), telefono: el("inf-telefono").value.trim(), web_alt: el("inf-web").value, seg: Math.round((Date.now() - inicio) / 1000) };
    fetch(DESTINO, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) })
      .then(function (r) { if (!r.ok) throw 0; f.hidden = true; el("inf-cab").hidden = true; el("inf-fin").hidden = false; el("fin-nombre").textContent = "Gracias, " + d.nombre.split(" ")[0] + "."; el("fin-correo").textContent = d.correo; el("fin-nombre").focus(); })
      .catch(function () { sig.disabled = false; sig.textContent = "Quiero mi informe"; sig.focus(); aviso.textContent = "No se ha podido enviar. Tus respuestas siguen aquí: vuelve a probar en un momento."; });
  });
  ir(0);
})();
