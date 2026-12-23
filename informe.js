/* Informe gratis: una pregunta por pantalla y una hoja que se va escribiendo. Solo enseña
   cuentas hechas con lo que contesta la persona; el resto va por correo. */
(function () {
  "use strict";
  var DESTINO = "https://n8n.srv1738995.hstgr.cloud/webhook/dorla-informe";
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
  var CUANTAS = 3, MONTA = 4, HORAS = 5, TAREAS = 6, enviado = "";
  // Une el contacto que deja al empezar con las respuestas que da después.
  var visita = Array.from(crypto.getRandomValues(new Uint8Array(16)), function (x) { return x.toString(16).padStart(2, "0"); }).join("");
  var contacto = function () { return { nombre: txt("inf-nombre"), estudio: txt("inf-estudio"), correo: txt("inf-correo"), telefono: txt("inf-telefono"), web_alt: el("inf-web").value, visita: visita }; };
  var manda = function (d) { return fetch(DESTINO, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.assign({ seg: Math.round((Date.now() - inicio) / 1000) }, contacto(), d)) }).then(function (r) { if (!r.ok) throw 0; }); };
  var rotulo = function () { return paso === 0 ? "Quiero que hablemos" : paso === pasos.length - 1 ? "Recibir mi informe" : "Siguiente"; };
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
    el("inf-legal").hidden = el("inf-luego").hidden = paso > 0;
    el("regalo").hidden = paso > 0; el("hoja").classList.toggle("envuelta", paso === 0);
    el("h-lista").innerHTML = li.map(function (t) { return "<li>" + marca + "<span>" + t + "</span></li>"; }).join("");
    el("h-lista").hidden = !li.length;
  }
  function ir(n, foco) {
    if (foco) cambio = Date.now();
    paso = n;
    pasos.forEach(function (p, i) { p.hidden = i !== n; });
    puntos.forEach(function (p, i) { p.classList.toggle("hecho", i < n); });
    atras.hidden = n === 0; sig.textContent = rotulo(); el("inf-cab").hidden = n === 0;
    el("inf-recibido").hidden = n !== 1;
    el("inf-num").textContent = n + " de " + (pasos.length - 1); aviso.textContent = ""; pinta();
    document.querySelector(".inf-intro").classList.toggle("ya", n > 0);
    if (foco) { var l = pasos[n].querySelector("legend"); l.focus({ preventScroll: true }); var y = el("inf-cab").getBoundingClientRect().top; if (y < 80 || y > innerHeight * .25) scrollTo({ top: scrollY + y - 100, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
  }
  var correoOk = function () { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el("inf-correo").value.trim()); };
  function falta() {
    if (paso === 1 && !uno("quien")) { senala("[name=quien]"); return "Elige la que más se parezca a ti."; }
    if (paso === 2 && !centros().length) { senala("[name=centros]"); return "Marca al menos uno."; }
    if (paso === MONTA && !uno("monta")) { senala("[name=monta]"); return "Elige una de las cuatro."; }
    if (paso === MONTA && ajeno() && !uno("paga")) { senala("[name=paga]"); return "Dinos si lo pagas tú."; }
    if (paso === HORAS && !uno("tramo")) { senala("[name=tramo]"); return "Elige la que más se parezca. Si dudas, «No lo sé» también vale."; }
    if (paso === MONTA && ajeno() && uno("paga") === "si" && !el("inf-coste").checkValidity()) { el("inf-coste").setAttribute("aria-invalid", "true"); el("inf-coste").focus(); return "Revisa el precio: tiene que ser un número entre 0 y 5.000."; }
    if (paso === 0) {
      var n = el("inf-nombre"), c = el("inf-correo"), a = n.value.trim().length > 1, b = correoOk();
      var t = el("inf-telefono"), k = t.value.replace(/\D/g, "").length >= 9;
      n.setAttribute("aria-invalid", !a); t.setAttribute("aria-invalid", !k); c.setAttribute("aria-invalid", !b);
      if (!a) { n.focus(); return "Escribe tu nombre."; } if (!k) { t.focus(); return "Revisa el teléfono: nos hacen falta al menos 9 cifras."; } if (!b) { c.focus(); return "Revisa el correo: ahí te mandamos el informe."; }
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
    if (paso === 0) {
      // El contacto se guarda ya: si luego no contesta las preguntas, le llamamos igual.
      var firma = [txt("inf-nombre"), txt("inf-estudio"), txt("inf-telefono"), txt("inf-correo")].join("|");
      if (firma === enviado) { ir(1, true); return; }
      sig.disabled = true; sig.textContent = "Enviando…";
      setTimeout(function () {
        manda({ tipo: "datos" }).then(function () {
          enviado = firma; sig.disabled = false;
          el("inf-recibido").innerHTML = "<b></b> Contesta seis preguntas rápidas y preparamos tu regalo.";
          el("inf-recibido").firstChild.textContent = "Recibido, " + txt("inf-nombre").split(" ")[0] + ". Te llamamos.";
          ir(1, true);
        }).catch(function () { sig.disabled = false; sig.textContent = rotulo(); aviso.textContent = "No se ha podido enviar. Tus datos siguen aquí: vuelve a probar en un momento."; });
      }, Math.max(0, 4600 - (Date.now() - inicio)));
      return;
    }
    if (paso < pasos.length - 1) { ir(paso + 1, true); return; }
    sig.disabled = true; sig.textContent = "Enviando…";
    var nombre = txt("inf-nombre"), correo = txt("inf-correo"), tel = txt("inf-telefono");
    manda({ tipo: "informe", quien: uno("quien"), centros: centros(), comentario: txt("inf-coment"), alumnos: +el("inf-alumnos").value, orlas: +el("inf-orlas").value, horas: TRAMO[uno("tramo")] || null, tramo: uno("tramo"), monta: uno("monta"), paga: ajeno() ? uno("paga") : "", coste: ajeno() && uno("paga") === "si" ? +el("inf-coste").value || 0 : 0, quien_otra: uno("quien") === "otra" ? txt("inf-otra") : "", centros_otros: centros().indexOf("otros") >= 0 ? txt("inf-otros") : "", tareas: tareas() })
      .then(function () { f.hidden = true; el("inf-cab").hidden = true; el("inf-fin").hidden = false; el("fin-nombre").textContent = "Gracias, " + nombre.split(" ")[0] + "."; el("fin-correo").textContent = correo; el("fin-tel").textContent = tel; el("fin-nombre").focus(); })
      .catch(function () { sig.disabled = false; sig.textContent = rotulo(); sig.focus(); aviso.textContent = "No se ha podido enviar. Tus respuestas siguen aquí: vuelve a probar en un momento."; });
  });
  ir(0);
})();
