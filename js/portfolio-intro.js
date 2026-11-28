/* Wejście do portfolio – zanim pokażą się zdjęcia, jest ilustracja; kliknięcie → animacja, błysk flesza, galeria.
   Dwa warianty do wyboru (propozycja z 2026-11-28):
     "klisza"   – puszka z kliszą, taśma z negatywami; po kliknięciu taśma się rozwija i negatywy „wywołują się”
     "polaroid" – polaroidy na sznurku przypięte klamerkami; po kliknięciu klamerki puszczają i zdjęcia spadają
     "album"    – zamknięty album ze zdjęciem w okienku okładki; po kliknięciu okładka się otwiera
     "fotografka" – ilustrowana fotografka od tyłu, z aparatem przy oku, przed nią rozmyty kadr; kliknięcie = zdjęcie
   Który wariant: SITE_CONFIG.portfolioIntro (js/config.js) – "" = wyłączone (galeria od razu, jak dawniej).
   Podgląd bez zmiany ustawień: adres strony + ?intro=klisza / polaroid / album / fotografka (za każdym razem),
   ?intro=0 = bez.
   Zwykły odwiedzający widzi ilustrację tylko przy pierwszej wizycie (localStorage), potem od razu galerię.
   Przy „ogranicz ruch” w systemie – od razu galeria. */
(function () {
  const WARIANTY = ["klisza", "polaroid", "album", "fotografka"];
  const KLUCZ = "portfolio-intro-widziane";
  const param = new URLSearchParams(location.search).get("intro");
  const wymuszone = WARIANTY.includes(param);
  const wariant = wymuszone ? param : param === "0" ? "" : (window.SITE_CONFIG || {}).portfolioIntro;
  if (!WARIANTY.includes(wariant)) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const czytaj = () => { try { return localStorage.getItem(KLUCZ) === "1"; } catch (e) { return false; } };
  const zapisz = () => { try { localStorage.setItem(KLUCZ, "1"); } catch (e) {} };
  if (!wymuszone && czytaj()) return;

  const sekcja = document.getElementById("portfolio");
  const filtry = document.getElementById("filters");
  const zdjecia = (window.PORTFOLIO || []).filter(p => p.thumbW || p.thumb || p.src);
  if (!sekcja || !filtry || zdjecia.length < 3) return;

  const el = (tag, klasa, rodzic) => {
    const e = document.createElement(tag);
    if (klasa) e.className = klasa;
    if (rodzic) rodzic.appendChild(e);
    return e;
  };
  const obrazek = (p, rodzic) => {
    const img = el("img", "", rodzic);
    img.alt = "";
    img.decoding = "async";
    const jpg = p.thumb || p.src;
    img.onerror = () => { img.onerror = null; img.src = jpg; };
    img.src = p.thumbW || jpg;
    return img;
  };
  // różne zdjęcia, z różnych kategorii na zmianę – żeby od razu było widać przekrój
  const wybierz = n => {
    const grupy = {};
    zdjecia.forEach(p => (grupy[p.category] = grupy[p.category] || []).push(p));
    const kolejki = Object.values(grupy);
    const wynik = [];
    for (let i = 0; wynik.length < Math.min(n, zdjecia.length); i++) {
      const k = kolejki[i % kolejki.length];
      const p = k[Math.floor(i / kolejki.length)];
      if (p) wynik.push(p);
      if (i > n * kolejki.length + n) break;
    }
    return wynik;
  };

  const intro = el("div", `pintro pintro--${wariant}`);
  const scena = el("button", "pintro__scena", intro);
  scena.type = "button";
  const napis = el("span", "pintro__napis script");
  sekcja.classList.add("portfolio--intro");
  filtry.before(intro);

  /* ---------- wariant A: klisza ---------- */
  if (wariant === "klisza") {
    scena.setAttribute("aria-label", "Wywołaj kliszę – pokaż portfolio");
    const klisza = el("span", "klisza", scena);
    const puszka = el("span", "klisza__puszka", klisza);
    el("span", "klisza__szpula", puszka);
    const etykieta = el("span", "klisza__etykieta", puszka);
    etykieta.innerHTML = "<b>EK</b><i>400</i>";
    el("span", "klisza__wylot", puszka);
    const okno = el("span", "klisza__okno", klisza);
    const tasma = el("span", "klisza__tasma", okno);
    wybierz(9).forEach((p, i) => {
      const k = el("span", "klisza__klatka");
      tasma.prepend(k);                            // klatka 1A tuż przy początku taśmy
      obrazek(p, k);
      el("span", "klisza__numer", k).textContent = `${i + 1}A ▸`;
    });
    el("span", "klisza__jezyk", tasma);            // ścięty początek taśmy
    napis.textContent = "kliknij, żeby wywołać kliszę";
  }

  /* ---------- wariant B: polaroidy na sznurku ---------- */
  if (wariant === "polaroid") {
    scena.setAttribute("aria-label", "Zdejmij zdjęcia ze sznurka – pokaż portfolio");
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "sznurek");
    svg.setAttribute("viewBox", "0 0 1000 100");
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("aria-hidden", "true");
    const linia = document.createElementNS(NS, "path");
    linia.setAttribute("d", "M-10 14 Q500 120 1010 14");
    svg.appendChild(linia);
    scena.appendChild(svg);
    // punkt na łuku sznurka (ta sama krzywa co w SVG; wysokość SVG = 100 px, więc jednostki = piksele)
    const y = t => (1 - t) ** 2 * 14 + 2 * (1 - t) * t * 120 + t ** 2 * 14;
    const kategorie = window.CATEGORIES || {};
    const wybrane = wybierz(5);
    const rozwies = () => {
      scena.querySelectorAll(".polaroid").forEach(x => x.remove());
      const szer = scena.clientWidth || 1000;
      const ile = szer < 520 ? 3 : szer < 820 ? 4 : 5;
      wybrane.slice(0, ile).forEach((p, i) => {
        const t = (i + 0.5) / ile;
        const kat = [-5, 3, -2, 5, -4][i];
        const pol = el("span", "polaroid", scena);
        pol.style.left = `${t * 100}%`;
        pol.style.top = `${y(t) - 6}px`;
        pol.style.setProperty("--kat", `${kat}deg`);
        pol.style.setProperty("--opozn", `${(i % 3) * -1.3}s`);
        pol.style.setProperty("--spad", `${[60, 0, 140, 30, 100][i]}ms`);
        pol.style.setProperty("--obrot", `${[-28, 22, -14, 30, -20][i]}deg`);
        el("span", "polaroid__klamerka", pol);
        const kartka = el("span", "polaroid__kartka", pol);
        const fot = el("span", "polaroid__foto", kartka);
        obrazek(p, fot);
        el("span", "polaroid__podpis", kartka).textContent = p.caption || kategorie[p.category] || "";
      });
    };
    rozwies();
    let szerPrzed = scena.clientWidth;
    window.addEventListener("resize", () => {
      if (scena.disabled || Math.abs(scena.clientWidth - szerPrzed) < 40) return;
      szerPrzed = scena.clientWidth;
      rozwies();
    });
    napis.textContent = "kliknij, żeby zdjąć zdjęcia ze sznurka";
  }
  /* ---------- wariant C: album ---------- */
  if (wariant === "album") {
    scena.setAttribute("aria-label", "Otwórz album – pokaż portfolio");
    const [okladkowe, ...srodek] = wybierz(3);
    const album = el("span", "album", scena);
    const strona = el("span", "album__strona", album);
    srodek.forEach(p => obrazek(p, el("span", "album__foto", strona)));
    const okladka = el("span", "album__okladka", album);
    const przod = el("span", "album__przod", okladka);
    obrazek(okladkowe, el("span", "album__okienko", przod));
    el("span", "album__tytul", przod).textContent = "Portfolio";
    el("span", "album__autor", przod).textContent = "Ewelina Kucharczyk";
    const tyl = el("span", "album__tyl", okladka);
    el("span", "album__dedykacja script", tyl).textContent = "zapraszam do środka";
    napis.textContent = "kliknij, żeby otworzyć album";
  }

  /* ---------- wariant D: fotografka od tyłu ---------- */
  if (wariant === "fotografka") {
    scena.setAttribute("aria-label", "Zrób zdjęcie – pokaż portfolio");
    const kadr = zdjecia.find(p => p.w > p.h * 1.15) || zdjecia[0];
    const f = el("span", "fotografka", scena);
    obrazek(kadr, el("span", "fotografka__tlo", f));
    el("span", "fotografka__af", f);
    const postac = el("span", "fotografka__postac", f);
    postac.innerHTML = fotografkaSvg();
    napis.textContent = "kliknij, żeby zrobić zdjęcie";
  }
  scena.appendChild(napis);

  /* ---------- kliknięcie: animacja → błysk → galeria ---------- */
  const CZAS = { klisza: 1250, polaroid: 900, album: 1350, fotografka: 420 };
  scena.addEventListener("click", e => {
    if (scena.disabled) return;
    const zKlawiatury = e.detail === 0;
    scena.disabled = true;
    zapisz();
    intro.classList.add("is-start");
    setTimeout(() => {
      const blysk = el("div", "pintro-blysk", document.body);
      blysk.setAttribute("aria-hidden", "true");
      // w szczycie błysku podmieniamy ilustrację na galerię
      setTimeout(() => {
        intro.remove();
        sekcja.classList.remove("portfolio--intro");
        if (zKlawiatury) filtry.querySelector("button")?.focus({ preventScroll: true });
      }, 140);
      blysk.addEventListener("animationend", () => blysk.remove());
    }, CZAS[wariant]);
  });
  // ilustracja: kobieta od tyłu (warkocz, sweter), łokcie w górze, aparat przy oku
  function fotografkaSvg() { return `<svg viewBox="0 0 400 400" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="fkSweter" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d7a58"/><stop offset="1" stop-color="#55603f"/></linearGradient>
      <linearGradient id="fkWlosy" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a3b27"/><stop offset="1" stop-color="#3e281b"/></linearGradient>
    </defs>
    <!-- aparat -->
    <rect x="108" y="136" width="184" height="56" rx="9" fill="#2a2420"/>
    <rect x="108" y="130" width="184" height="13" rx="6" fill="#5b534c"/>
    <rect x="124" y="121" width="22" height="11" rx="3" fill="#8a837a"/>
    <rect x="256" y="122" width="16" height="9" rx="3" fill="#a39b90"/>
    <rect x="108" y="150" width="184" height="3" fill="#3b332d"/>
    <!-- przedramiona -->
    <path d="M90 238 L128 186" stroke="#5f6b4c" stroke-width="38" stroke-linecap="round"/>
    <path d="M310 238 L272 186" stroke="#5f6b4c" stroke-width="38" stroke-linecap="round"/>
    <path d="M118 200 L134 178" stroke="#7d8966" stroke-width="30" stroke-linecap="round"/>
    <path d="M282 200 L266 178" stroke="#7d8966" stroke-width="30" stroke-linecap="round"/>
    <!-- dłonie -->
    <ellipse cx="128" cy="166" rx="17" ry="21" fill="#e3b796"/>
    <path d="M116 176 h22 M116 168 h22" stroke="#c99a7a" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>
    <path d="M118 152 q10 -8 20 0" stroke="#c99a7a" stroke-width="2" fill="none" stroke-linecap="round"/>
    <ellipse cx="272" cy="166" rx="17" ry="21" fill="#e3b796"/>
    <path d="M262 176 h22 M262 168 h22" stroke="#c99a7a" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>
    <rect x="258" y="124" width="10" height="28" rx="5" fill="#e3b796"/>
    <path d="M262 152 q10 -8 20 0" stroke="#c99a7a" stroke-width="2" fill="none" stroke-linecap="round"/>
    <!-- ramiona -->
    <path d="M150 272 L90 238" stroke="#66724f" stroke-width="48" stroke-linecap="round"/>
    <path d="M250 272 L310 238" stroke="#66724f" stroke-width="48" stroke-linecap="round"/>
    <!-- plecy -->
    <path d="M58 400 C62 318 96 266 152 252 L248 252 C304 266 338 318 342 400 Z" fill="url(#fkSweter)"/>
    <path d="M118 400 C122 356 126 322 140 290 M282 400 C278 356 274 322 260 290" stroke="#4d5739" stroke-width="2" fill="none" opacity=".5"/>
    <path d="M150 400 V306 M175 400 V298 M225 400 V298 M250 400 V306" stroke="#4d5739" stroke-width="1.5" opacity=".25"/>
    <!-- szyja i kołnierz -->
    <rect x="183" y="196" width="34" height="64" rx="12" fill="#d9a988"/>
    <path d="M166 255 Q200 270 234 255" stroke="#7d8966" stroke-width="11" fill="none" stroke-linecap="round"/>
    <!-- pasek aparatu -->
    <path d="M114 180 Q126 232 170 256 M286 180 Q274 232 230 256" stroke="#3a2f28" stroke-width="5" fill="none" stroke-linecap="round"/>
    <!-- uszy -->
    <ellipse cx="150" cy="166" rx="7" ry="12" fill="#dcae8d"/>
    <ellipse cx="250" cy="166" rx="7" ry="12" fill="#dcae8d"/>
    <!-- głowa (włosy) -->
    <ellipse cx="200" cy="158" rx="51" ry="59" fill="url(#fkWlosy)"/>
    <path d="M162 124 Q176 186 200 212 M238 124 Q224 186 200 212 M200 100 L200 212 M181 106 Q186 170 200 212 M219 106 Q214 170 200 212" stroke="#2f1f15" stroke-width="2" fill="none" opacity=".45"/>
    <path d="M176 112 Q200 102 224 112" stroke="#7a5236" stroke-width="5" fill="none" stroke-linecap="round" opacity=".55"/>
    <path d="M158 140 q-6 22 2 40" stroke="#6e4a31" stroke-width="2" fill="none" opacity=".7"/>
    <!-- warkocz -->
    <g fill="#4a3021" stroke="#2f1f15" stroke-width="1.5">
      <ellipse cx="194" cy="226" rx="15" ry="14" transform="rotate(-25 194 226)"/>
      <ellipse cx="206" cy="246" rx="15" ry="14" transform="rotate(25 206 246)"/>
      <ellipse cx="195" cy="266" rx="14" ry="13" transform="rotate(-25 195 266)"/>
      <ellipse cx="206" cy="285" rx="14" ry="13" transform="rotate(25 206 285)"/>
      <ellipse cx="197" cy="304" rx="13" ry="12" transform="rotate(-25 197 304)"/>
      <ellipse cx="206" cy="321" rx="12" ry="11" transform="rotate(25 206 321)"/>
      <ellipse cx="199" cy="337" rx="11" ry="10" transform="rotate(-25 199 337)"/>
    </g>
    <rect x="194" y="345" width="14" height="7" rx="3" fill="#a8743f"/>
    <path d="M195 352 Q190 368 194 378 Q201 370 201 360 Q203 372 210 376 Q212 364 207 352 Z" fill="#4a3021"/>
  </svg>`; }
})();
