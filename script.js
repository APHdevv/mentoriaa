/* =========================================================
   trajeto — script.js
   1. Menu responsivo
   2. Contador animado do hero
   3. Serviço de dados na nuvem (progresso do aluno)
      -> Troque STUDENT_API_ENDPOINT pelo endpoint real
         (Firebase, Supabase, API REST própria etc.)
   ========================================================= */

(function () {
  "use strict";

  /* ---------- Ano no rodapé ---------- */
  var anoEl = document.getElementById("anoAtual");
  if (anoEl) anoEl.textContent = new Date().getFullYear();

  /* ---------- Menu responsivo ---------- */
  var navToggle = document.getElementById("navToggle");
  var navList = document.getElementById("navList");

  if (navToggle && navList) {
    navToggle.addEventListener("click", function () {
      var isOpen = navList.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navList.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        navList.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- Contador animado (número de alunos) ---------- */
  var statEl = document.querySelector(".stat-number");

  function animateCount(el, target, duration) {
    var start = 0;
    var startTime = null;

    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      var progress = Math.min((timestamp - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var value = Math.floor(start + (target - start) * eased);
      el.textContent = value.toLocaleString("pt-BR");
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  if (statEl) {
    var target = parseInt(statEl.getAttribute("data-count-to"), 10) || 0;
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion) {
      statEl.textContent = target.toLocaleString("pt-BR");
    } else {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCount(statEl, target, 1400);
            observer.disconnect();
          }
        });
      }, { threshold: 0.5 });
      observer.observe(statEl);
    }
  }

  /* =========================================================
     Serviço de dados na nuvem — progresso do aluno (Supabase)
     =========================================================
     1. Crie um projeto gratuito em supabase.com
     2. Rode o script em schema.sql (incluído neste pacote) no
        SQL Editor do Supabase para criar as tabelas "students"
        e "student_modules"
     3. Preencha SUPABASE_URL e SUPABASE_ANON_KEY abaixo com os
        valores de Project Settings → API
     4. Troque CURRENT_STUDENT_ID pelo id do aluno autenticado
        (via Supabase Auth, por ex. supabase.auth.getUser())

     Enquanto as credenciais não forem preenchidas, o site
     funciona normalmente em MODO DEMONSTRAÇÃO, usando dados de
     exemplo — nada quebra em produção antes da configuração.
  ========================================================= */

  var SUPABASE_URL = "";       // ex: "https://xxxxxxxx.supabase.co"
  var SUPABASE_ANON_KEY = "";  // ex: "eyJhbGciOi..."
  var CURRENT_STUDENT_ID = "demo-aluno"; // troque pelo id real após login

  var DEMO_DATA = {
    name: "Camila Duarte",
    cohort: "Turma 14 · iniciada em mar/2026",
    overallProgress: 62,
    modules: [
      { name: "Fundamentos de posicionamento", progress: 100, status: "concluído" },
      { name: "Estratégia de carreira", progress: 100, status: "concluído" },
      { name: "Rede e reputação", progress: 45, status: "em andamento" },
      { name: "Negociação e valor percebido", progress: 0, status: "não iniciado" },
      { name: "Consolidação e próximos passos", progress: 0, status: "não iniciado" }
    ]
  };

  function isSupabaseConfigured() {
    return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY && window.supabase);
  }

  function statusFromProgress(progress) {
    if (progress >= 100) return "concluído";
    if (progress > 0) return "em andamento";
    return "não iniciado";
  }

  // Busca real no Supabase: uma linha em "students" + várias em
  // "student_modules" (relacionadas por student_id), na ordem
  // definida pela coluna "sort_order".
  function fetchFromSupabase() {
    var client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

    return client
      .from("students")
      .select("name, cohort, student_modules(name, progress, sort_order)")
      .eq("id", CURRENT_STUDENT_ID)
      .order("sort_order", { foreignTable: "student_modules", ascending: true })
      .single()
      .then(function (result) {
        if (result.error) throw result.error;
        var row = result.data;
        var modules = (row.student_modules || []).map(function (m) {
          return { name: m.name, progress: m.progress, status: statusFromProgress(m.progress) };
        });
        var overall = modules.length
          ? Math.round(modules.reduce(function (sum, m) { return sum + m.progress; }, 0) / modules.length)
          : 0;

        return { name: row.name, cohort: row.cohort, overallProgress: overall, modules: modules };
      });
  }

  function fetchStudentProgress() {
    if (isSupabaseConfigured()) {
      return fetchFromSupabase();
    }

    // Modo demonstração: nenhuma credencial configurada ainda.
    return new Promise(function (resolve) {
      setTimeout(function () { resolve(DEMO_DATA); }, 500);
    });
  }

  function initials(fullName) {
    return fullName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map(function (n) { return n[0]; })
      .join("")
      .toUpperCase();
  }

  function renderProfile(data) {
    var card = document.getElementById("profileCard");
    if (!card) return;

    var demoNotice = isSupabaseConfigured()
      ? ""
      : '<p class="demo-badge">Modo demonstração — conecte o Supabase em js/script.js para exibir dados reais.</p>';

    var rows = data.modules.map(function (m, i) {
      var statusClass = m.status === "concluído" ? "p-status done" : "p-status";
      return (
        '<li class="progress-row">' +
          '<span class="p-index">0' + (i + 1) + '</span>' +
          '<span class="p-name">' + m.name + '</span>' +
          '<span class="' + statusClass + '">' + m.status + '</span>' +
          '<span class="progress-track"><span class="progress-fill" data-fill="' + m.progress + '"></span></span>' +
        '</li>'
      );
    }).join("");

    card.innerHTML =
      demoNotice +
      '<div class="profile-grid">' +
        '<div class="profile-id">' +
          '<div class="avatar" aria-hidden="true">' + initials(data.name) + '</div>' +
          '<div><h3>' + data.name + '</h3><p>' + data.cohort + '</p></div>' +
        '</div>' +
        '<div></div>' +
        '<div class="profile-progress-summary">' +
          '<span class="progress-percent">' + data.overallProgress + '%</span>' +
          '<span class="progress-percent-label">concluído</span>' +
        '</div>' +
      '</div>' +
      '<div class="profile-divider"></div>' +
      '<ul class="progress-list">' + rows + '</ul>' +
      '<div class="profile-actions">' +
        '<a href="#" class="btn btn-primary">Conteúdos exclusivos</a>' +
        '<a href="#" class="btn btn-ghost">Falar com meu mentor</a>' +
      '</div>';

    // Anima as barras de progresso após a inserção no DOM
    requestAnimationFrame(function () {
      card.querySelectorAll(".progress-fill").forEach(function (fill) {
        var value = fill.getAttribute("data-fill");
        requestAnimationFrame(function () {
          fill.style.width = value + "%";
        });
      });
    });
  }

  function renderProfileError() {
    var card = document.getElementById("profileCard");
    if (!card) return;
    card.innerHTML =
      '<p class="profile-error">Não foi possível carregar seus dados agora. ' +
      '<a href="#" class="module-link">Tentar novamente →</a></p>';
  }

  function initProfile() {
    fetchStudentProgress()
      .then(renderProfile)
      .catch(renderProfileError);
  }

  if (document.getElementById("profileCard")) {
    initProfile();
  }

})();
