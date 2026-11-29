// Entrada suave: libera as animações do topo depois que a página carrega
requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add("loaded")));

// Conteúdo aparecendo ao rolar
(function () {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-in"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
  );
  // na galeria, escalona os itens por coluna para entrarem em cascata
  document.querySelectorAll(".gallery .tile").forEach((el, i) => el.style.setProperty("--d", `${(i % 4) * 0.08}s`));
  items.forEach((el) => io.observe(el));
})();

// Visualizador de fotos e vídeos da galeria
(function () {
  const dlg = document.getElementById("viewer");
  if (!dlg || !dlg.showModal) return;
  const body = dlg.querySelector(".viewer__body");
  const close = () => dlg.close();

  document.querySelectorAll(".gallery .tile").forEach((tile) => {
    tile.addEventListener("click", () => {
      body.innerHTML = "";
      if (tile.dataset.video) {
        const v = document.createElement("video");
        v.src = tile.dataset.video;
        v.controls = true;
        v.autoplay = true;
        v.playsInline = true;
        body.appendChild(v);
      } else {
        const img = document.createElement("img");
        img.src = tile.dataset.img;
        img.alt = tile.querySelector("img").alt;
        body.appendChild(img);
      }
      dlg.showModal();
    });
  });

  dlg.querySelector(".viewer__close").addEventListener("click", close);
  dlg.addEventListener("click", (e) => { if (e.target === dlg) close(); });
  dlg.addEventListener("close", () => { body.innerHTML = ""; });
})();

// Destaca o dia de hoje e mostra se está aberto agora (horário de Campina Grande, UTC-3)
(function () {
  const now = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Fortaleza" }));
  const day = now.getDay();
  const mins = now.getHours() * 60 + now.getMinutes();
  const t = (h, m) => h * 60 + m;

  const shifts = {
    0: [[t(8, 20), t(12, 20)]],
    1: [],
    2: [[t(8, 20), t(12, 20)], [t(14, 20), t(19, 40)]],
  };
  [3, 4, 5, 6].forEach((d) => (shifts[d] = shifts[2]));

  const row = document.querySelector(`.hours tr[data-day="${day}"]`);
  if (row) row.classList.add("today");

  const el = document.getElementById("status");
  if (!el) return;
  const open = shifts[day].find(([a, b]) => mins >= a && mins < b);
  const fmt = (m) => `${Math.floor(m / 60)}h${String(m % 60).padStart(2, "0")}`;

  if (open) {
    el.textContent = `Aberto agora · fecha às ${fmt(open[1])}`;
    el.classList.add("is-open");
  } else {
    const later = shifts[day].find(([a]) => mins < a);
    const names = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
    let msg = "Fechado agora";
    if (later) msg += ` · abre hoje às ${fmt(later[0])}`;
    else {
      for (let i = 1; i <= 7; i++) {
        const d = (day + i) % 7;
        if (shifts[d].length) {
          msg += ` · abre ${i === 1 ? "amanhã" : names[d]} às ${fmt(shifts[d][0][0])}`;
          break;
        }
      }
    }
    el.textContent = msg;
    el.classList.add("is-closed");
  }
})();
