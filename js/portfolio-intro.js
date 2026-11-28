/* Wejście do portfolio – zanim pokażą się zdjęcia, jest ilustracja; kliknięcie → animacja, błysk flesza, galeria.
   Dwa warianty do wyboru (propozycja z 2026-11-28):
     "klisza"   – puszka z kliszą, taśma z negatywami; po kliknięciu taśma się rozwija i negatywy „wywołują się”
     "polaroid" – polaroidy na sznurku przypięte klamerkami; po kliknięciu klamerki puszczają i zdjęcia spadają
     "album"    – zamknięty album ze zdjęciem w okienku okładki; po kliknięciu okładka się otwiera
     "kuferek"  – drewniany kuferek, obok luźne polaroidy; po kliknięciu wieko się uchyla, ze środka światło i zdjęcia
   Który wariant: SITE_CONFIG.portfolioIntro (js/config.js) – "" = wyłączone (galeria od razu, jak dawniej).
   Podgląd bez zmiany ustawień: adres strony + ?intro=klisza / polaroid / album / kuferek (za każdym razem),
   ?intro=0 = bez.
   Zwykły odwiedzający widzi ilustrację tylko przy pierwszej wizycie (localStorage), potem od razu galerię.
   Przy „ogranicz ruch” w systemie – od razu galeria. */
(function () {
  const WARIANTY = ["klisza", "polaroid", "album", "kuferek"];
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

  /* ---------- wariant D: kuferek z polaroidami obok ---------- */
  if (wariant === "kuferek") {
    scena.setAttribute("aria-label", "Otwórz kuferek – pokaż portfolio");
    const zdj = wybierz(7);
    const sc = el("span", "kuferek-scena", scena);
    // luźne polaroidy obok kuferka: [lewo %, dół %, obrót]
    [[19, 8, -14], [30, 2, 9], [71, 5, 11], [81, 15, -7]].forEach(([l, d, k], i) => {
      const p = zdj[(i + 3) % zdj.length];
      const pol = el("span", "kuferek__luzem", sc);
      pol.style.left = `${l}%`;
      pol.style.bottom = `${d}%`;
      pol.style.rotate = `${k}deg`;
      obrazek(p, el("span", "kuferek__foto", pol));
    });
    const k = el("span", "kuferek", sc);
    el("span", "kuferek__blask", k);
    el("span", "kuferek__otwor", k);
    const srodek = el("span", "kuferek__srodek", k);
    zdj.slice(0, 3).forEach((p, i) => {
      const m = el("span", "kuferek__mini", srodek);
      m.style.setProperty("--i", i);
      obrazek(p, el("span", "kuferek__foto", m));
    });
    el("span", "kuferek__korpus", k);
    el("span", "kuferek__wieko", k);
    el("span", "kuferek__zamek", k);
    napis.textContent = "kliknij, żeby otworzyć kuferek";
  }

  scena.appendChild(napis);

  /* ---------- kliknięcie: animacja → błysk → galeria ---------- */
  const CZAS = { klisza: 1250, polaroid: 900, album: 1350, kuferek: 1250 };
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
})();
