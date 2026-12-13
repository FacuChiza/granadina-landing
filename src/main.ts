{
  type Print = "lisa" | "cebra" | "estrellas" | "lunares";
  type Prod = "abanico" | "bikini" | "llavero";
  interface Cfg { p: Prod; c: string; e: Print; t: boolean }
  interface Color { id: string; name: string; hex: string }

  const $ = <T extends Element = HTMLElement>(s: string): T => {
    const el = document.querySelector<T>(s);
    if (!el) throw new Error(`Falta ${s}`);
    return el;
  };
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const rng = (seed: number): (() => number) => {
    let a = seed;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  const f = (n: number): string => n.toFixed(1);

  const shade = (hex: string, amt: number): string => {
    const n = parseInt(hex.slice(1), 16);
    const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) =>
      Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt),
    );
    return `#${ch.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
  };
  const isDark = (hex: string): boolean => {
    const n = parseInt(hex.slice(1), 16);
    const l = 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
    return l < 90;
  };

  const COLORS: Color[] = [
    { id: "granada", name: "rojo granada", hex: "#B3261E" },
    { id: "terra", name: "terracota", hex: "#C05424" },
    { id: "naranja", name: "naranja", hex: "#E8762C" },
    { id: "durazno", name: "durazno", hex: "#FCB86E" },
    { id: "oro", name: "dorado", hex: "#E3A93A" },
    { id: "rosa", name: "rosa", hex: "#EC8F86" },
    { id: "crema", name: "crema", hex: "#F4E7D6" },
    { id: "negro", name: "negro", hex: "#241A16" },
  ];
  const PRINTS: { id: Print; name: string; msg: string }[] = [
    { id: "lisa", name: "Lisa", msg: "liso" },
    { id: "cebra", name: "Cebra", msg: "con estampa cebra" },
    { id: "estrellas", name: "Estrellitas", msg: "con estrellitas" },
    { id: "lunares", name: "Lunares", msg: "con lunares" },
  ];
  const PRODS: { id: Prod; name: string; one: string; title: string; text: string; img: string; alt: string; def: Omit<Cfg, "p"> }[] = [
    {
      id: "abanico", name: "Abanico", one: "un abanico", title: "Abanicos", img: "abanico-tiedye.jpg", alt: "Abanico Granadina naranja con efecto tie-dye",
      text: "El accesorio del verano. Fresca y divina en la playa, en la previa o en el viaje de egresadas.",
      def: { c: "naranja", e: "lisa", t: true },
    },
    {
      id: "bikini", name: "Bikini", one: "un bikini", title: "Bikinis custom", img: "bikini-tachas.jpg", alt: "Bikini negro intervenido con tachas doradas",
      text: "Intervenidas a mano con tachas doradas y una mezcla boho-western que no pasa desapercibida.",
      def: { c: "negro", e: "lisa", t: true },
    },
    {
      id: "llavero", name: "Llavero", one: "un llavero", title: "Llaveros", img: "llaveros-estrella.jpg", alt: "Llaveros de estrella en cuero estampado",
      text: "Estrellitas de tela estampada para las llaves, la mochila o la cartera. El regalo perfecto.",
      def: { c: "granada", e: "cebra", t: false },
    },
  ];

  const colorOf = (id: string): Color => COLORS.find((c) => c.id === id) ?? (COLORS[0] as Color);

  // ---------- estampas ----------
  const pattern = (id: string, print: Print, base: string): string => {
    if (print === "lisa") return "";
    const ink = isDark(base) ? "#FFF1E2" : "#3A2A22";
    if (print === "cebra")
      return `<pattern id="${id}" width="54" height="54" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)"><g fill="${ink}" opacity=".86">
        <path d="M-4 6C10 0 22 12 38 5S58 2 60 4V11C46 9 36 18 20 14S2 12-4 15Z"/>
        <path d="M-4 27C8 22 18 31 30 25S50 21 60 25V31C50 29 40 37 28 33S6 31-4 35Z"/>
        <path d="M6 44C16 40 26 47 40 43L46 49C34 52 22 50 10 51Z"/></g></pattern>`;
    if (print === "estrellas")
      return `<pattern id="${id}" width="44" height="44" patternUnits="userSpaceOnUse"><g fill="${isDark(base) ? "#FFF1E2" : "#FFF6E8"}">
        <use href="#star" x="4" y="4" width="16" height="16"/><use href="#star" x="27" y="25" width="11" height="11"/></g></pattern>`;
    return `<pattern id="${id}" width="30" height="30" patternUnits="userSpaceOnUse"><g fill="${isDark(base) ? "#FFF1E2" : "#FFF6E8"}">
      <circle cx="7" cy="7" r="4.2"/><circle cx="22" cy="22" r="4.2"/></g></pattern>`;
  };

  const pt = (cx: number, cy: number, deg: number, r: number): [number, number] => {
    const a = (deg * Math.PI) / 180;
    return [cx + r * Math.sin(a), cy - r * Math.cos(a)];
  };
  const sector = (cx: number, cy: number, r0: number, r1: number, half: number): string => {
    const [x1, y1] = pt(cx, cy, -half, r1);
    const [x2, y2] = pt(cx, cy, half, r1);
    if (r0 <= 0) return `M${f(cx)} ${f(cy)}L${f(x1)} ${f(y1)}A${r1} ${r1} 0 0 1 ${f(x2)} ${f(y2)}Z`;
    const [x3, y3] = pt(cx, cy, half, r0);
    const [x4, y4] = pt(cx, cy, -half, r0);
    return `M${f(x4)} ${f(y4)}L${f(x1)} ${f(y1)}A${r1} ${r1} 0 0 1 ${f(x2)} ${f(y2)}L${f(x3)} ${f(y3)}A${r0} ${r0} 0 0 0 ${f(x4)} ${f(y4)}Z`;
  };

  // ---------- abanico ----------
  interface FanOpt { pre: string; cx: number; cy: number; r: number; span: number; n: number; a: string; b: string; print: Print; alt: boolean; rim: string; dots: boolean; anim: boolean }
  const fan = (o: FanOpt): string => {
    const w = (2 * o.span) / o.n;
    const half = w / 2 + 0.7;
    const pid = `${o.pre}-p`;
    let s = `<defs>${pattern(pid, o.print, o.b)}</defs>`;
    for (let i = 0; i < o.n; i++) {
      const ang = -o.span + (i + 0.5) * w;
      const fill = i % 2 ? o.a : o.b;
      const printed = o.print !== "lisa" && (!o.alt || i % 2 === 0);
      const [ex, ey] = pt(o.cx, o.cy, -half, o.r);
      const g = o.anim
        ? `<g class="pleat" style="--a:${f(ang)}deg;--i:${Math.abs(i - (o.n - 1) / 2)}">`
        : `<g transform="rotate(${f(ang)} ${o.cx} ${o.cy})">`;
      s += `${g}<path d="${sector(o.cx, o.cy, 0, o.r, half)}" fill="${fill}"/>
        ${printed ? `<path d="${sector(o.cx, o.cy, 0, o.r, half)}" fill="url(#${pid})"/>` : ""}
        <path d="${sector(o.cx, o.cy, o.r * 0.86, o.r, half)}" fill="${o.rim}"/>
        <path d="${sector(o.cx, o.cy, 0, o.r * 0.3, half)}" fill="${shade(o.a, -0.4)}"/>
        <line x1="${o.cx}" y1="${o.cy}" x2="${f(ex)}" y2="${f(ey)}" stroke="${shade(fill, -0.32)}" stroke-width="1.6" opacity=".7"/>
        ${o.dots ? `<circle cx="${o.cx}" cy="${f(o.cy - o.r * 0.93)}" r="${f(o.r * 0.022)}" fill="#D9A440"/>` : ""}
      </g>`;
    }
    const k = o.r / 270;
    s += `<circle cx="${o.cx}" cy="${o.cy}" r="${f(9 * k)}" fill="#D9A440" stroke="${shade(o.a, -0.4)}" stroke-width="${f(2 * k)}"/>`;
    return s;
  };

  // ---------- granada ----------
  const crown = (cx: number, top: number, w: number, fill: string): string => {
    const h = w * 0.62;
    const pts: string[] = [];
    const n = 6;
    for (let i = 0; i <= n; i++) {
      const x = cx - w / 2 + (w * i) / n;
      pts.push(`${f(x)} ${f(top + (i % 2 ? h * 0.5 : 0))}`);
    }
    return `<path d="M${f(cx - w * 0.36)} ${f(top + h * 1.6)}L${f(cx - w * 0.42)} ${f(top + h * 0.5)}L${pts.join("L")}L${f(cx + w * 0.42)} ${f(top + h * 0.5)}L${f(cx + w * 0.36)} ${f(top + h * 1.6)}Z" fill="${fill}" stroke-linejoin="round" stroke="${fill}" stroke-width="${f(w * 0.08)}"/>
      <path d="M${f(cx - w * 0.3)} ${f(top + h * 0.7)}V${f(top + h * 1.5)}" stroke="#FFFFFF33" stroke-width="${f(w * 0.08)}" stroke-linecap="round"/>`;
  };

  const openPom = (cx: number, cy: number, r: number, seed: number): string => {
    const R = rng(seed);
    const inner = r * 0.85;
    const mem = [0, 1, 2, 3, 4, 5].map((k) => k * 60 + 20 + (R() - 0.5) * 18);
    let s = crown(cx, cy - r - r * 0.24, r * 0.42, "#8A1A16");
    s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#B3261E"/>
      <circle cx="${cx}" cy="${cy}" r="${f(inner)}" fill="#FBEDE0"/>`;
    s += mem.map((a) => {
      const [x, y] = pt(cx, cy, a, inner * 0.98);
      const [qx, qy] = pt(cx, cy, a + 14, inner * 0.5);
      return `<path d="M${cx} ${cy}Q${f(qx)} ${f(qy)} ${f(x)} ${f(y)}" stroke="#F3DCC8" stroke-width="${f(r * 0.05)}" fill="none" stroke-linecap="round"/>`;
    }).join("");
    const N = 160;
    const c = (inner * 0.93) / Math.sqrt(N);
    const sr = r * 0.066;
    let seeds = "";
    for (let k = 3; k < N; k++) {
      const rad = c * Math.sqrt(k + 0.5);
      const th = k * 137.508;
      const deg = ((th % 360) + 360) % 360;
      const near = mem.some((m) => {
        const d = Math.abs(((deg - m + 540) % 360) - 180);
        return (d * Math.PI / 180) * rad < sr * 1.25;
      });
      if (near || rad < r * 0.1) continue;
      const [x, y] = pt(cx, cy, deg + (R() - 0.5) * 6, rad + (R() - 0.5) * 3);
      const rot = deg + (R() - 0.5) * 40;
      const sc = 0.86 + R() * 0.28;
      seeds += `<g class="seed" transform="rotate(${f(rot)} ${f(x)} ${f(y)})"><ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(sr * 0.85 * sc)}" ry="${f(sr * 1.12 * sc)}" fill="url(#gSeed)"/><ellipse cx="${f(x - sr * 0.28)}" cy="${f(y - sr * 0.4)}" rx="${f(sr * 0.22)}" ry="${f(sr * 0.32)}" fill="#FFF1EA" opacity=".85"/></g>`;
    }
    s += seeds;
    s += `<circle cx="${cx}" cy="${cy}" r="${f(r * 0.07)}" fill="#F3DCC8"/>
      <path d="M${f(cx - r * 0.78)} ${f(cy - r * 0.5)}A${r} ${r} 0 0 1 ${f(cx - r * 0.2)} ${f(cy - r * 0.97)}" stroke="#FFFFFF5A" stroke-width="${f(r * 0.05)}" fill="none" stroke-linecap="round"/>
      <path d="M${f(cx + r * 0.72)} ${f(cy + r * 0.66)}A${r} ${r} 0 0 1 ${f(cx - r * 0.1)} ${f(cy + r * 0.99)}" stroke="#5A100C66" stroke-width="${f(r * 0.04)}" fill="none" stroke-linecap="round"/>`;
    return s;
  };

  // ---------- hero ----------
  $<SVGSVGElement>("#heroSvg").innerHTML = `<g class="fruit">${openPom(300, 330, 190, 7)}</g>`;

  const words = ["Hecho a mano", "100% único", "A pedido", "Envíos a todo el país", "Más es más++", "Abanicos", "Bikinis custom", "Llaveros"];
  const one = words.map((w) => `<span>${w}</span>`).join("");
  $("#stripIn").innerHTML = one + one;

  // ---------- productos ----------
  const bikini = (pre: string, col: string, print: Print, gold: boolean): string => {
    const pid = `${pre}-p`;
    const dk = shade(col, -0.35);
    const lt = shade(col, 0.35);
    const cupL = "M150 92C128 130 104 170 84 206C120 214 160 214 194 204C184 164 168 124 150 92Z";
    const cupR = "M250 92C272 130 296 170 316 206C280 214 240 214 206 204C216 164 232 124 250 92Z";
    const bot = "M86 262C160 254 240 254 314 262C306 292 270 312 238 326C222 334 214 350 212 366H188C186 350 178 334 162 326C130 312 94 292 86 262Z";
    const fillP = (d: string): string => `<path d="${d}" fill="${col}"/>${print !== "lisa" ? `<path d="${d}" fill="url(#${pid})"/>` : ""}`;
    const studs = (pts: [number, number][]): string =>
      gold ? pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.4" fill="#D9A440"/><circle cx="${x - 1.6}" cy="${y - 1.8}" r="1.6" fill="#FFF6D8"/>`).join("") : "";
    const along = (x0: number, y0: number, x1: number, y1: number, n: number): [number, number][] =>
      Array.from({ length: n }, (_, i) => [Math.round(x0 + ((x1 - x0) * (i + 0.5)) / n), Math.round(y0 + ((y1 - y0) * (i + 0.5)) / n)]);
    return `<defs>${pattern(pid, print, col)}</defs>
      <path d="M150 92C140 60 160 34 176 18M250 92C260 60 240 34 224 18" stroke="${dk}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M84 206C60 210 36 214 14 222M316 206C340 210 364 214 386 222" stroke="${dk}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M14 222l-6 22M14 222l14 18M386 222l6 22M386 222l-14 18" stroke="${dk}" stroke-width="4" stroke-linecap="round"/>
      ${fillP(cupL)}${fillP(cupR)}
      <path d="M150 92C140 140 130 180 124 211" stroke="${lt}" stroke-width="2" stroke-dasharray="4 5" fill="none" opacity=".7"/>
      <path d="M250 92C260 140 270 180 276 211" stroke="${lt}" stroke-width="2" stroke-dasharray="4 5" fill="none" opacity=".7"/>
      <path d="M194 204C197 198 203 198 206 204" stroke="#D9A440" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M86 262C60 258 40 262 22 274M314 262C340 258 360 262 378 274" stroke="${dk}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M22 274l-4 26M22 274l16 20M378 274l4 26M378 274l-16 20" stroke="${dk}" stroke-width="4" stroke-linecap="round"/>
      ${fillP(bot)}
      <path d="M96 272C160 266 240 266 304 272" stroke="${lt}" stroke-width="2" stroke-dasharray="4 5" fill="none" opacity=".7"/>
      <path d="M162 326C178 334 186 350 188 366H212C214 350 222 334 238 326" fill="${dk}" opacity=".25"/>
      ${studs([...along(98, 196, 186, 196, 6), ...along(214, 196, 302, 196, 6), ...along(108, 280, 292, 280, 9), [150, 120], [250, 120], [140, 150], [260, 150]])}`;
  };

  const starPath = (cx: number, cy: number, ro: number, ri: number): string => {
    let d = "";
    for (let i = 0; i < 10; i++) {
      const [x, y] = pt(cx, cy, i * 36, i % 2 ? ri : ro);
      d += `${i ? "L" : "M"}${f(x)} ${f(y)}`;
    }
    return `${d}Z`;
  };
  const llavero = (pre: string, col: string, print: Print, gold: boolean): string => {
    const pid = `${pre}-p`;
    const d = starPath(200, 240, 132, 64);
    const ring = gold ? "#D9A440" : "#B9B2AA";
    return `<defs>${pattern(pid, print, col)}</defs>
      <circle cx="200" cy="58" r="34" fill="none" stroke="${ring}" stroke-width="10"/>
      <path d="M200 92v24" stroke="${ring}" stroke-width="8" stroke-linecap="round"/>
      <path d="${d}" fill="${col}" stroke="${col}" stroke-width="34" stroke-linejoin="round"/>
      ${print !== "lisa" ? `<path d="${d}" fill="url(#${pid})" stroke="url(#${pid})" stroke-width="34" stroke-linejoin="round"/>` : ""}
      <path d="${starPath(200, 240, 132, 64)}" fill="none" stroke="${shade(col, isDark(col) ? 0.5 : -0.3)}" stroke-width="3" stroke-dasharray="6 7" stroke-linejoin="round" opacity=".75"/>
      <path d="M140 200C150 176 166 164 184 158" stroke="#FFFFFF66" stroke-width="9" fill="none" stroke-linecap="round"/>
      ${gold ? `<circle cx="200" cy="240" r="14" fill="#D9A440"/><circle cx="196" cy="236" r="4" fill="#FFF6D8"/>` : ""}`;
  };

  const productSVG = (cfg: Cfg, pre: string): string => {
    const col = colorOf(cfg.c).hex;
    if (cfg.p === "abanico")
      return fan({ pre, cx: 200, cy: 296, r: 176, span: 72, n: 11, a: shade(col, -0.18), b: col, print: cfg.e, alt: false, rim: cfg.t ? "#E3A93A" : shade(col, 0.45), dots: cfg.t, anim: false });
    if (cfg.p === "bikini") return bikini(pre, col, cfg.e, cfg.t);
    return llavero(pre, col, cfg.e, cfg.t);
  };

  $("#prods").innerHTML = PRODS.map((p) => `
    <article class="prod rv">
      <div class="stage"><img src="fotos/${p.img}" alt="${p.alt}" loading="lazy"></div>
      <h3>${p.title}</h3>
      <p>${p.text}</p>
      <a href="#arma" data-p="${p.id}">Armá el tuyo</a>
    </article>`).join("");

  // ---------- configurador ----------
  const KEY = "granadina-cfg";
  const load = (): Cfg => {
    const d: Cfg = { p: "abanico", ...(PRODS[0] as (typeof PRODS)[number]).def };
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return d;
      const v = JSON.parse(raw) as Partial<Cfg>;
      return {
        p: PRODS.some((p) => p.id === v.p) ? (v.p as Prod) : d.p,
        c: COLORS.some((c) => c.id === v.c) ? (v.c as string) : d.c,
        e: PRINTS.some((e) => e.id === v.e) ? (v.e as Print) : d.e,
        t: typeof v.t === "boolean" ? v.t : d.t,
      };
    } catch {
      return d;
    }
  };
  let cfg = load();
  const cP = $("#cP"), cC = $("#cC"), cE = $("#cE"), cCl = $("#cCl");
  const cT = $<HTMLInputElement>("#cT"), msgt = $<HTMLTextAreaElement>("#msgt"), pvG = $<SVGGElement>("#pvG");
  cP.innerHTML = PRODS.map((p) => `<button type="button" id="p-${p.id}" data-v="${p.id}">${p.name}</button>`).join("");
  cC.innerHTML = COLORS.map((c) => `<button type="button" id="c-${c.id}" data-v="${c.id}" style="--c:${c.hex}" aria-label="${c.name}" title="${c.name}"></button>`).join("");
  cE.innerHTML = PRINTS.map((e) => `<button type="button" id="e-${e.id}" data-v="${e.id}">${e.name}</button>`).join("");

  const message = (c: Cfg): string => {
    const p = PRODS.find((x) => x.id === c.p) ?? (PRODS[0] as (typeof PRODS)[number]);
    const pr = PRINTS.find((x) => x.id === c.e) ?? (PRINTS[0] as (typeof PRINTS)[number]);
    const goldTxt = c.p === "bikini" ? "tachas doradas" : "detalles dorados";
    const base = `${p.one} ${colorOf(c.c).name}`;
    const desc = c.e === "lisa"
      ? `${base} liso${c.t ? `, con ${goldTxt}` : ""}`
      : `${base} ${pr.msg}${c.t ? ` y ${goldTxt}` : ""}`;
    return `¡Hola Martu! Quiero ${desc}. ¿Me pasás precio y tiempos de entrega?`;
  };

  let first = true;
  const render = (): void => {
    for (const b of cP.querySelectorAll<HTMLButtonElement>("button")) b.setAttribute("aria-pressed", String(b.dataset["v"] === cfg.p));
    for (const b of cC.querySelectorAll<HTMLButtonElement>("button")) b.setAttribute("aria-pressed", String(b.dataset["v"] === cfg.c));
    for (const b of cE.querySelectorAll<HTMLButtonElement>("button")) b.setAttribute("aria-pressed", String(b.dataset["v"] === cfg.e));
    cT.checked = cfg.t;
    cT.nextElementSibling!.textContent = cfg.p === "bikini" ? "Con tachas doradas" : "Con detalles dorados";
    cCl.textContent = `Color: ${colorOf(cfg.c).name}`;
    msgt.value = message(cfg);
    const draw = (): void => { pvG.innerHTML = productSVG(cfg, "pv"); };
    if (first || reduce) { draw(); first = false; }
    else {
      pvG.classList.add("swap");
      window.setTimeout(() => { draw(); pvG.classList.remove("swap"); }, 180);
    }
    try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch { /* sin almacenamiento */ }
  };
  const pick = (box: HTMLElement, fn: (v: string) => void): void => {
    box.addEventListener("click", (ev) => {
      const b = (ev.target as Element).closest<HTMLButtonElement>("button[data-v]");
      if (b?.dataset["v"]) { fn(b.dataset["v"]); render(); }
    });
  };
  pick(cP, (v) => { cfg = { ...cfg, p: v as Prod }; });
  pick(cC, (v) => { cfg = { ...cfg, c: v }; });
  pick(cE, (v) => { cfg = { ...cfg, e: v as Print }; });
  cT.addEventListener("change", () => { cfg = { ...cfg, t: cT.checked }; render(); });
  $("#prods").addEventListener("click", (ev) => {
    const a = (ev.target as Element).closest<HTMLAnchorElement>("a[data-p]");
    const p = PRODS.find((x) => x.id === a?.dataset["p"]);
    if (p) { cfg = { p: p.id, ...p.def }; render(); }
  });
  render();

  const copied = $("#copied");
  $("#copy").addEventListener("click", async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(msgt.value); ok = true; }
    catch {
      msgt.focus(); msgt.select();
      try { ok = document.execCommand("copy"); } catch { ok = false; }
    }
    copied.textContent = ok ? "¡Copiado! Pegalo en el chat." : "Seleccioná el texto y copialo.";
    copied.classList.add("on");
    window.setTimeout(() => copied.classList.remove("on"), 2600);
  });

  const ICONS: Record<string, string> = {
    chat: `<path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.7-5.2A8.5 8.5 0 1 1 21 12Z"/><path d="M8 11h.01M12 11h.01M16 11h.01"/>`,
    sw: `<circle cx="8" cy="9" r="4"/><circle cx="16" cy="9" r="4"/><circle cx="12" cy="16" r="4"/>`,
    hand: `<path d="M5 19 19 5"/><circle cx="17.5" cy="6.5" r="1"/><path d="M4 14c3 0 3 6 6 6s3-6 6-6 3 6 6 6"/>`,
    box: `<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5Z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>`,
  };
  const STEPS = [
    { i: "chat", t: "Me mandás un mensajito", d: "Contame qué querés y para cuándo lo necesitás." },
    { i: "sw", t: "Elegimos juntas", d: "Colores, estampa y detalles. Ese toque que la hace tuya." },
    { i: "hand", t: "La hago a mano", d: "Corte, costura y tachas, una por una, en Merlo." },
    { i: "box", t: "Te llega a donde estés", d: "La empaqueto con amor y viaja a cualquier punto del país." },
  ];
  $("#steps").innerHTML = STEPS.map((s) => `<li class="rv"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[s.i] ?? ""}</svg><b>${s.t}</b><span>${s.d}</span></li>`).join("");

  // ---------- cuenta regresiva ----------
  const now0 = new Date();
  const target = new Date(now0.getFullYear(), 11, 21, 0, 0, 0);
  const cdD = $("#cdD"), cdH = $("#cdH"), cdM = $("#cdM"), cdS = $("#cdS");
  const pad = (n: number): string => String(n).padStart(2, "0");
  const tick = (): void => {
    const ms = target.getTime() - Date.now();
    if (ms <= 0) {
      $("#cdn").hidden = true;
      $("#cdNote").textContent = "Ya es verano. Pedí la tuya y disfrutalo con todo.";
      return;
    }
    const s = Math.floor(ms / 1000);
    cdD.textContent = String(Math.floor(s / 86400));
    cdH.textContent = pad(Math.floor((s % 86400) / 3600));
    cdM.textContent = pad(Math.floor((s % 3600) / 60));
    cdS.textContent = pad(s % 60);
  };
  tick();
  const timer = window.setInterval(() => { tick(); if (target.getTime() <= Date.now()) window.clearInterval(timer); }, 1000);

  // ---------- envíos ----------
  const route = "M70 210C150 120 230 260 300 170S430 70 488 96";
  $<SVGSVGElement>("#routeSvg").innerHTML = `
    <path d="${route}" stroke="var(--red)" stroke-width="2" stroke-dasharray="1 10" fill="none" stroke-linecap="round"/>
    <g transform="translate(70 210)"><path d="M0 34C-16 10-20 2-20-8a20 20 0 0 1 40 0c0 10-4 18-20 42Z" fill="var(--red)"/><circle cx="0" cy="-8" r="7" fill="var(--bg)"/></g>
    <text x="70" y="270" text-anchor="middle" fill="currentColor" font-family="Archivo,sans-serif" font-weight="600" font-size="16">Merlo, San Luis</text>
    <g transform="translate(488 96)" fill="none" stroke="var(--red)" stroke-width="2.5" stroke-linejoin="round"><path d="M-28 6 0-20 28 6V38H-28Z"/><path d="M-8 38V20H8V38"/></g>
    <text x="488" y="164" text-anchor="middle" fill="currentColor" font-family="Archivo,sans-serif" font-weight="600" font-size="16">tu casa</text>
    <g id="pkg"><g transform="translate(-15 -13)"><rect width="30" height="26" rx="3" fill="var(--tint)" stroke="var(--red)" stroke-width="2"/><path d="M15 0V26" stroke="var(--red)" stroke-width="2"/></g>
      ${reduce ? "" : `<animateMotion dur="7s" repeatCount="indefinite" path="${route}" calcMode="spline" keyPoints="0;1" keyTimes="0;1" keySplines=".5 0 .5 1"/>`}</g>`;
  if (reduce) $("#pkg").setAttribute("transform", "translate(300 170)");

  const FAQ = [
    { q: "¿Cuánto sale?", a: "Depende de la pieza y de lo que elijas. Mandanos un mensajito con lo que querés y te pasamos el precio." },
    { q: "¿Cuánto tarda mi pedido?", a: "Todo se hace a mano y a pedido, así que depende de la pieza y de cuántos pedidos haya. Te confirmamos los tiempos cuando hablamos." },
    { q: "¿Hacen envíos?", a: "Sí, a todo el país desde Merlo, San Luis." },
    { q: "¿Puedo pedir algo que no está acá?", a: "Obvio. Escribinos con tu idea: cada pieza se hace a medida y ninguna se repite." },
    { q: "¿Hay piezas listas para llevar?", a: "A veces sí. Fijate en las historias destacadas de Stock en nuestro Instagram." },
    { q: "¿Tienen promo para egresadas?", a: "Sí, hay promo para grupos de amigas y egresadas. Consultala por mensajito." },
  ];
  $("#faq").innerHTML = FAQ.map((x, i) => `<details id="faq-${i}"><summary>${x.q}</summary><p>${x.a}</p></details>`).join("");


  // ---------- historias de clientas ----------
  const stories = $("#stories");
  const stPrev = $<HTMLButtonElement>("#stPrev");
  const stNext = $<HTMLButtonElement>("#stNext");
  const step = (): number => {
    const first = stories.querySelector("li");
    return first ? first.getBoundingClientRect().width + 20 : 280;
  };
  const syncArrows = (): void => {
    stPrev.disabled = stories.scrollLeft < 8;
    stNext.disabled = stories.scrollLeft + stories.clientWidth >= stories.scrollWidth - 8;
  };
  stPrev.addEventListener("click", () => stories.scrollBy({ left: -step() * 2 }));
  stNext.addEventListener("click", () => stories.scrollBy({ left: step() * 2 }));
  stories.addEventListener("scroll", syncArrows, { passive: true });
  addEventListener("resize", syncArrows);
  syncArrows();

  // ---------- interacción ----------
  const nav = $("#nav");
  let ticking = false;
  const onScroll = (): void => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      nav.classList.toggle("on", scrollY > 30);
      ticking = false;
    });
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}
