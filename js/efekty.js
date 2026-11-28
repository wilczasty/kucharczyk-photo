/* Dodatkowe efekty strony – propozycje z 2026-11-28, każdy włączany osobno:
     "koperta"       – bon podarunkowy schowany w kopercie z pieczęcią; kliknięcie → koperta się otwiera, bon wysuwa się
     "podziekowanie" – po wysłaniu formularza kontaktowego z aparatu wysuwa się polaroid „Dziękuję, <imię>!” i się wywołuje
     "opinie"        – sekcja opinii jako polaroidy przyklejone taśmą (na razie PRZYKŁADOWE teksty – do podmiany)
     "migawka"       – przy otwarciu strony przysłona otwiera się na zdjęciu w hero (raz na wizytę)
     "celownik"      – nad galerią kursor zmienia się w ramkę z wizjera aparatu (tylko komputer z myszą)
   Włączanie na stałe: SITE_CONFIG.efekty w js/config.js, np. ["koperta", "opinie"].
   Podgląd bez zmiany ustawień: adres strony + ?efekty=koperta,opinie  (albo ?efekty=wszystkie). */
(function () {
  const WSZYSTKIE = ["koperta", "podziekowanie", "opinie", "migawka", "celownik"];
  const param = new URLSearchParams(location.search).get("efekty");
  const podglad = param !== null;
  const lista = !podglad ? ((window.SITE_CONFIG || {}).efekty || [])
    : param === "wszystkie" ? WSZYSTKIE : param.split(",").map(s => s.trim());
  const wlaczone = new Set(lista.filter(x => WSZYSTKIE.includes(x)));
  if (!wlaczone.size) return;
  const malyRuch = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const czesc = (nazwa, fn) => { if (wlaczone.has(nazwa)) try { fn(); } catch (e) { console.error(`[efekty: ${nazwa}]`, e); } };
  const el = (tag, klasa, rodzic, tekst) => {
    const e = document.createElement(tag);
    if (klasa) e.className = klasa;
    if (tekst != null) e.textContent = tekst;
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
  const zdjecia = (window.PORTFOLIO || []).filter(p => p.thumbW || p.thumb || p.src);

  /* ---------- migawka: przysłona otwiera się na hero ---------- */
  czesc("migawka", () => {
    const KLUCZ = "efekty-migawka";
    let bylo = false;
    try { bylo = sessionStorage.getItem(KLUCZ) === "1"; sessionStorage.setItem(KLUCZ, "1"); } catch (e) {}
    if (malyRuch || (bylo && !podglad) || window.scrollY > 50) return;
    const NS = "http://www.w3.org/2000/svg";
    const nakladka = el("div", "migawka");
    nakladka.setAttribute("aria-hidden", "true");
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "-100 -100 200 200");
    svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
    const listki = Array.from({ length: 6 }, () => {
      const p = document.createElementNS(NS, "polygon");
      svg.appendChild(p);
      return p;
    });
    nakladka.appendChild(svg);
    document.body.appendChild(nakladka);
    // 6 listków przysłony: każdy to pas na zewnątrz jednego boku sześciokąta (otworu)
    const L = 600;
    const rysuj = (R, kat) => {
      const V = Array.from({ length: 6 }, (_, k) => {
        const a = (kat + k * 60) * Math.PI / 180;
        return [R * Math.cos(a), R * Math.sin(a)];
      });
      listki.forEach((p, k) => {
        const A = V[k];
        const B = V[(k + 1) % 6];
        const srodekKata = (kat + k * 60 + 30) * Math.PI / 180;   // na zewnątrz boku AB
        const n = [Math.cos(srodekKata), Math.sin(srodekKata)];
        const a = (kat + k * 60 + 120) * Math.PI / 180;            // wzdłuż boku AB
        const u = [Math.cos(a), Math.sin(a)];
        if (R > 0) { const d = Math.hypot(B[0] - A[0], B[1] - A[1]); u[0] = (B[0] - A[0]) / d; u[1] = (B[1] - A[1]) / d; }
        const pkt = [A, [A[0] + u[0] * L, A[1] + u[1] * L], [A[0] + (u[0] + n[0]) * L, A[1] + (u[1] + n[1]) * L], [A[0] + n[0] * L, A[1] + n[1] * L]];
        p.setAttribute("points", pkt.map(x => x.map(v => v.toFixed(2)).join(",")).join(" "));
      });
    };
    rysuj(0, 0);
    const CZEKAJ = 380, CZAS = 1100;
    const start = performance.now() + CZEKAJ;
    const klatka = t => {
      const x = Math.min(1, Math.max(0, (t - start) / CZAS));
      const e = 1 - (1 - x) ** 3;
      rysuj(e * 175, e * 55);
      if (x < 1) requestAnimationFrame(klatka);
      else { nakladka.classList.add("is-koniec"); setTimeout(() => nakladka.remove(), 400); }
    };
    requestAnimationFrame(klatka);
    setTimeout(() => nakladka.classList.add("is-klik"), CZEKAJ - 90);
  });

  /* ---------- koperta z bonem ---------- */
  czesc("koperta", () => {
    const wrap = document.querySelector(".bon__karta-wrap");
    if (!wrap || malyRuch) return;
    wrap.classList.add("koperta");
    const tyl = el("span", "koperta__tyl", null);
    wrap.prepend(tyl);
    const przod = el("span", "koperta__przod", wrap);
    przod.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 L50 52 L100 100" /></svg>';
    el("span", "koperta__adres script", przod, "dla Ciebie ♡");
    const klapa = el("span", "koperta__klapa", wrap);
    el("span", "koperta__klapa-papier", klapa);
    el("span", "koperta__pieczec", klapa, "EK");
    const btn = el("button", "koperta__btn", wrap);
    btn.type = "button";
    btn.setAttribute("aria-label", "Otwórz kopertę z bonem podarunkowym");
    el("span", "koperta__napis script", btn, "kliknij, żeby otworzyć");
    btn.addEventListener("click", () => {
      btn.remove();
      wrap.classList.add("is-otwarta");
      setTimeout(() => {
        [tyl, przod, klapa].forEach(x => x.remove());
        wrap.classList.remove("koperta", "is-otwarta");
      }, 2700);
    });
  });

  /* ---------- podziękowanie po wysłaniu formularza ---------- */
  czesc("podziekowanie", () => {
    const form = document.getElementById("contact-form");
    if (!form) return;
    const zdjecieOMnie = document.querySelector(".about__photo img");
    const pokaz = imie => {
      form.querySelector(".dzieki")?.remove();
      const d = el("div", "dzieki", form);
      d.setAttribute("role", "status");
      const scena = el("div", "dzieki__scena", d);
      const aparat = el("div", "dzieki__aparat", scena);
      el("span", "dzieki__flesz", aparat);
      el("span", "dzieki__wizjer", aparat);
      el("span", "dzieki__obiektyw", aparat);
      el("span", "dzieki__spust", aparat);
      el("span", "dzieki__szczelina", aparat);
      const wylot = el("div", "dzieki__wylot", scena);
      const zdj = el("div", "dzieki__zdjecie", wylot);
      const foto = el("span", "dzieki__foto", zdj);
      const src = zdjecieOMnie?.currentSrc || zdjecieOMnie?.src || (zdjecia[0] && (zdjecia[0].thumb || zdjecia[0].src));
      if (src) { const img = el("img", "", foto); img.src = src; img.alt = ""; }
      const imieOk = String(imie || "").trim().split(/\s+/)[0].slice(0, 20);
      el("span", "dzieki__podpis script", zdj, imieOk ? `Dziękuję, ${imieOk}!` : "Dziękuję!");
      el("p", "dzieki__tekst", d, "Wiadomość dotarła – odezwę się najszybciej, jak to możliwe. Potwierdzenie przyszło na Twojego maila.");
      const zamknij = el("button", "btn btn--outline dzieki__zamknij", d, "Napisz kolejną wiadomość");
      zamknij.type = "button";
      zamknij.addEventListener("click", () => {
        d.remove();
        form.querySelector("input:not([type=hidden]):not(.hidden)")?.focus();
      });
      if (form.getBoundingClientRect().top < 0) form.scrollIntoView({ behavior: malyRuch ? "auto" : "smooth", block: "start" });
    };
    form.addEventListener("ek:wyslano", e => pokaz(e.detail && e.detail.imie));
    if (podglad) {
      const b = el("button", "dzieki__podglad", form, "▶ podgląd: pokaż podziękowanie (nic nie wysyła)");
      b.type = "button";
      b.addEventListener("click", () => pokaz(form.elements.name.value || "Ania"));
    }
  });

  /* ---------- opinie jako polaroidy ---------- */
  czesc("opinie", () => {
    const przed = document.getElementById("rezerwacja");
    if (!przed) return;
    // PRZYKŁADOWE teksty – do podmiany na prawdziwe opinie klientek (np. z Facebooka / Google, za ich zgodą)
    const OPINIE = [
      { tekst: "Bałam się, że dzieci nie wytrzymają ani minuty – a wyszły najpiękniejsze zdjęcia, jakie mamy.", kto: "Kasia", sesja: "sesja rodzinna", kat: "rodzinne" },
      { tekst: "Pierwszy raz czułam się swobodnie przed obiektywem. Oglądam te zdjęcia z uśmiechem.", kto: "Marta", sesja: "portret", kat: "portrety" },
      { tekst: "Szybko, sprawnie i z wyczuciem. Zdjęcia z zawodów dostaliśmy jeszcze w tym samym tygodniu.", kto: "Tomek", sesja: "reportaż", kat: "reportaze" },
    ];
    const s = el("section", "section opinie");
    s.id = "opinie";
    const c = el("div", "container", s);
    const head = el("header", "section__head", c);
    el("p", "eyebrow", head, "Opinie");
    el("h2", "", head, "Co zostaje po sesji");
    el("p", "section__sub", head, "Przykładowe teksty – podmienimy je na prawdziwe opinie klientek.");
    const lista = el("div", "opinie__lista", c);
    const uzyte = new Set();
    OPINIE.forEach((o, i) => {
      const p = zdjecia.find(z => z.category === o.kat && !uzyte.has(z)) || zdjecia.find(z => !uzyte.has(z));
      const fig = el("figure", "opinia", lista);
      fig.style.setProperty("--kat", `${[-3, 2.2, -1.4][i]}deg`);
      fig.style.setProperty("--i", i);
      el("span", "opinia__tasma", fig);
      if (p) { uzyte.add(p); obrazek(p, el("span", "opinia__foto", fig)); }
      const q = el("blockquote", "opinia__tekst script", fig, `„${o.tekst}”`);
      q.lang = "pl";
      el("figcaption", "opinia__kto", fig, `${o.kto} · ${o.sesja}`);
      el("span", "opinia__przyklad", fig, "przykład");
    });
    przed.before(s);
    if (malyRuch || !("IntersectionObserver" in window)) { s.classList.add("is-widoczne"); return; }
    const io = new IntersectionObserver(w => {
      if (w.some(x => x.isIntersecting)) { s.classList.add("is-widoczne"); io.disconnect(); }
    }, { threshold: .25 });
    io.observe(lista);
  });

  /* ---------- celownik nad galerią ---------- */
  czesc("celownik", () => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const galeria = document.getElementById("gallery");
    if (!galeria) return;
    const c = el("div", "celownik", document.body);
    c.setAttribute("aria-hidden", "true");
    ["lg", "pg", "ld", "pd"].forEach(r => el("span", `celownik__rog celownik__rog--${r}`, c));
    el("span", "celownik__punkt", c);
    document.documentElement.classList.add("z-celownikiem");
    let ostrzenie;
    let nad = null;
    document.addEventListener("pointermove", e => {
      const item = e.target.closest && e.target.closest(".gallery__item");
      c.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      if (item !== nad) {
        nad = item;
        clearTimeout(ostrzenie);
        c.classList.toggle("is-widoczny", !!item);
        c.classList.remove("is-ostro");
        if (item) ostrzenie = setTimeout(() => c.classList.add("is-ostro"), 260);
      }
    }, { passive: true });
    document.addEventListener("pointerdown", e => {
      if (!nad) return;
      c.classList.remove("is-pstryk");
      void c.offsetWidth;
      c.classList.add("is-pstryk");
    });
    document.addEventListener("scroll", () => { nad = null; c.classList.remove("is-widoczny", "is-ostro"); }, { passive: true });
  });
})();
