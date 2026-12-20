(() => {
  "use strict";

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  /* ============================================================
     Шапка, мобильное меню, активный пункт, появление секций
     ============================================================ */
  const header = $(".site-header");
  const navToggle = $(".nav-toggle");
  const siteNav = $("#siteNav");

  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const closeNav = () => {
    if (!siteNav) return;
    siteNav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  };

  if (navToggle && siteNav) {
    navToggle.addEventListener("click", () => {
      const open = siteNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
    $$("a", siteNav).forEach((link) => link.addEventListener("click", closeNav));
    document.addEventListener("click", (event) => {
      if (!siteNav.contains(event.target) && !navToggle.contains(event.target)) closeNav();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeNav();
    });
  }

  const navLinks = $$('.site-nav a[href^="#"]:not(.nav-cta)');
  const sections = $$("main section[id]");
  if ("IntersectionObserver" in window && navLinks.length) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = `#${entry.target.id}`;
        navLinks.forEach((link) => link.classList.toggle("is-active", link.getAttribute("href") === id));
      });
    }, { rootMargin: "-30% 0px -60% 0px", threshold: 0 });
    sections.forEach((section) => navObserver.observe(section));
  }

  const reveals = $$(".reveal");
  if (prefersReduced) {
    reveals.forEach((el) => el.classList.add("is-visible"));
  } else if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach((el) => revealObserver.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  /* ============================================================
     ТЕЛО ЛЯПА: четыре состояния, морфинг, ситуации
     ============================================================ */
  const bodyStage = $("#bodyStage");
  const lyapBody = $("#lyapBody");
  const stateTabsEl = $(".state-tabs");
  const stateTabs = $$(".state-tab", stateTabsEl);
  const stateName = $("#stateName");
  const stateAbility = $("#stateAbility");
  const scenarioCount = $("#scenarioCount");
  const scenarioTitle = $("#scenarioTitle");
  const scenarioPrompt = $("#scenarioPrompt");
  const scenarioResult = $("#scenarioResult");
  const grainCounter = $("#grainCounter");
  const grainIcons = $$(".grain-counter-icon", grainCounter);
  const grainCounterText = $("#grainCounterText");
  const nextScenarioBtn = $("#nextScenario");
  const bodyResetBtn = $("#bodyReset");
  const bodySceneTitle = $("#bodySceneTitle");
  const bodySceneDesc = $("#bodySceneDesc");

  const STATE_DATA = {
    dry: {
      name: "Сухая",
      ability: "Лёгкая и звонкая: прыгает выше и дальше всех, проходит узкие карнизы. Боится воды — от влаги трескается."
    },
    sticky: {
      name: "Липкая",
      ability: "Цепляется за мокрые стены, ползёт по выступам и потолку. На гладком полу оставляет следы и тормозит."
    },
    ball: {
      name: "Влажный шар",
      ability: "Проходит узкие жёлоба и тоннели, разгоняется на уклонах. Не умеет хватать и драться."
    },
    fired: {
      name: "Обожжённая",
      ability: "Выдерживает удар и вступает в бой. Тяжёлая: не прыгает высоко и тонет в воде."
    }
  };

  const SCENARIOS = [
    {
      id: "wall",
      title: "Зерно на мокрой стене",
      prompt: "Перед Ляпом мокрая стена, зерно красоты прилипло наверху. Дождь усиливается.",
      correct: "sticky",
      outcomes: {
        dry: "Сухая глина впитала воду и рассыпалась у подножия. Зерно осталось на стене.",
        sticky: "Липкий Ляп прижался к стене, перехватился за выступы и снял зерно. +1 зерно красоты.",
        ball: "Влажный шар скатился обратно в лужу. Жёлоба здесь нет — катиться некуда.",
        fired: "Обожжённая глина скользит по мокрой стене: слишком тяжёлая и гладкая."
      }
    },
    {
      id: "gutter",
      title: "Жёлоб через овраг",
      prompt: "Узкий глиняный жёлоб ведёт через овраг к зерну. Края скользкие, свод низкий.",
      correct: "ball",
      outcomes: {
        dry: "Сухой Ляп застрял на повороте: острые края жёлоба цепляют трещины.",
        sticky: "Липкий приклеился к первому же склону. Жёлоб — не стена, отрываться нечем.",
        ball: "Влажный шар улёгся в жёлоб, разогнался и выкатился прямо к зерну. +1 зерно красоты.",
        fired: "Обожжённый слишком велик для узкого свода. Застрял на входе."
      }
    },
    {
      id: "guard",
      title: "Гончарный страж",
      prompt: "Дорогу к зерну перегородил гончарный страж. Он бьёт тяжёлой рукой, но боится трещин.",
      correct: "fired",
      outcomes: {
        dry: "Сухой Ляп треснул от первого удара. Страж даже не заметил.",
        sticky: "Липкий прилип к руке стража и был стряхнут в глиняную крошку.",
        ball: "Шар откатился от удара, но не может ответить. Страж не пускает.",
        fired: "Обожжённый Ляп выдержал удар, треснул в нужном месте — и страж рассыпался. +1 зерно красоты."
      }
    },
    {
      id: "ledge",
      title: "Карниз над пропастью",
      prompt: "Зерно висит над пропастью. Между карнизами — широкий провал, а внизу вода.",
      correct: "dry",
      outcomes: {
        dry: "Сухой Ляп разбежался, прыгнул дальше всех и снял зерно с карниза. +1 зерно красоты.",
        sticky: "Липкий прыгнул, но прилип к краю и не долетел. Внизу — вода.",
        ball: "Шар не умеет прыгать. Он просто скатился в провал.",
        fired: "Обожжённый слишком тяжёл для такого прыжка. Упал в воду и пошёл ко дну."
      }
    }
  ];

  const SHAPES = {
    dry: [
      [160, 108], [195, 106], [222, 130], [235, 168],
      [242, 195], [238, 225], [228, 255],
      [220, 280], [192, 298], [160, 298],
      [128, 298], [100, 280], [92, 255],
      [82, 225], [78, 195], [85, 168],
      [98, 130], [125, 106]
    ],
    sticky: [
      [160, 96], [210, 88], [250, 120], [262, 170],
      [278, 200], [282, 235], [272, 258],
      [260, 305], [215, 320], [160, 320],
      [105, 320], [60, 305], [48, 258],
      [38, 235], [42, 200], [58, 170],
      [70, 120], [110, 88]
    ],
    ball: [
      [160, 105], [200, 105], [220, 122], [232, 150],
      [240, 180], [242, 215], [240, 240],
      [230, 280], [200, 305], [160, 305],
      [120, 305], [90, 280], [80, 240],
      [78, 215], [80, 180], [88, 150],
      [98, 122], [120, 105]
    ],
    fired: [
      [160, 80], [205, 78], [235, 105], [245, 145],
      [258, 190], [256, 230], [250, 260],
      [235, 300], [200, 320], [160, 320],
      [120, 320], [85, 300], [70, 260],
      [64, 230], [62, 190], [75, 145],
      [85, 105], [115, 78]
    ]
  };

  let currentState = "sticky";
  let currentPoints = SHAPES.sticky.map((point) => point.slice());
  let morphFrame = 0;
  let scenarioIndex = 0;
  const solved = new Set();

  function pathFromPoints(points) {
    let d = `M${points[0][0]},${points[0][1]}`;
    const segments = [
      [points[1], points[2], points[3]],
      [points[4], points[5], points[6]],
      [points[7], points[8], points[9]],
      [points[10], points[11], points[12]],
      [points[13], points[14], points[15]],
      [points[16], points[17], points[0]]
    ];
    segments.forEach(([c1, c2, anchor]) => {
      d += `C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${anchor[0]},${anchor[1]}`;
    });
    return `${d}Z`;
  }

  function setBodyPath(points) {
    if (lyapBody) lyapBody.setAttribute("d", pathFromPoints(points));
  }

  function morphTo(state) {
    const target = SHAPES[state];
    if (!target || !lyapBody) return;
    cancelAnimationFrame(morphFrame);

    if (prefersReduced) {
      currentPoints = target.map((point) => point.slice());
      setBodyPath(currentPoints);
      return;
    }

    const from = currentPoints.map((point) => point.slice());
    const started = performance.now();
    const duration = 520;

    const tick = (now) => {
      const progress = Math.min(1, (now - started) / duration);
      const eased = progress < 0.5
        ? 2 * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 2) / 2;
      currentPoints = from.map((point, index) => [
        point[0] + (target[index][0] - point[0]) * eased,
        point[1] + (target[index][1] - point[1]) * eased
      ]);
      setBodyPath(currentPoints);
      if (progress < 1) {
        morphFrame = requestAnimationFrame(tick);
      } else {
        currentPoints = target.map((point) => point.slice());
        setBodyPath(currentPoints);
      }
    };
    morphFrame = requestAnimationFrame(tick);
  }

  function setResult(label, text, kind) {
    if (!scenarioResult) return;
    scenarioResult.classList.remove("is-success", "is-fail");
    if (kind) scenarioResult.classList.add(`is-${kind}`);
    scenarioResult.innerHTML = `<p class="result-label">${label}</p><p class="result-text">${text}</p>`;
  }

  function updateGrainCounter() {
    grainIcons.forEach((icon, index) => icon.classList.toggle("is-filled", index < solved.size));
    grainCounterText.textContent = `${solved.size} / 4`;
    grainCounter.setAttribute("aria-label", `Собрано зёрен: ${solved.size} из 4`);
  }

  function evaluateState(state) {
    const scenario = SCENARIOS[scenarioIndex];
    const outcome = scenario.outcomes[state];
    const correct = state === scenario.correct;
    const alreadySolved = solved.has(scenario.id);

    bodyStage.classList.remove("is-success", "is-fail");
    void bodyStage.offsetWidth;

    if (correct) {
      solved.add(scenario.id);
      updateGrainCounter();
      bodyStage.classList.add("is-success");
      const suffix = alreadySolved ? " Зерно уже собрано — можно идти дальше." : "";
      setResult("Проверка · получилось", outcome + suffix, "success");
    } else {
      bodyStage.classList.add("is-fail");
      const suffix = alreadySolved ? " Зерно уже собрано, но это тело здесь не подходит." : "";
      setResult("Проверка · не вышло", outcome + suffix, "fail");
    }
  }

  function setBodyState(state, options = {}) {
    const { evaluate = true } = options;
    if (!STATE_DATA[state]) return;
    currentState = state;
    bodyStage.dataset.state = state;
    morphTo(state);

    stateTabs.forEach((tab) => {
      const active = tab.dataset.state === state;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-pressed", String(active));
    });

    stateName.textContent = STATE_DATA[state].name;
    stateAbility.textContent = STATE_DATA[state].ability;

    if (evaluate) evaluateState(state);
  }

  function renderScenario() {
    const scenario = SCENARIOS[scenarioIndex];
    scenarioCount.textContent = `Ситуация ${scenarioIndex + 1} из ${SCENARIOS.length}`;
    scenarioTitle.textContent = scenario.title;
    scenarioPrompt.textContent = scenario.prompt;
    bodyStage.dataset.scenario = scenario.id;
    bodyStage.classList.remove("is-success", "is-fail");
    bodySceneTitle.textContent = `Сцена: ${scenario.title.toLowerCase()}`;
    bodySceneDesc.textContent = scenario.prompt;
    setResult("Проверка", "Выбери тело — и посмотри, чем закончится ситуация.");
  }

  stateTabs.forEach((tab) => {
    tab.addEventListener("click", () => setBodyState(tab.dataset.state));
  });

  if (stateTabsEl) {
    stateTabsEl.addEventListener("keydown", (event) => {
      const keys = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"];
      if (!keys.includes(event.key)) return;
      const index = stateTabs.indexOf(document.activeElement);
      if (index === -1) return;
      event.preventDefault();
      let next = index;
      if (event.key === "Home") next = 0;
      else if (event.key === "End") next = stateTabs.length - 1;
      else if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % stateTabs.length;
      else next = (index - 1 + stateTabs.length) % stateTabs.length;
      stateTabs[next].focus();
      stateTabs[next].click();
    });
  }

  if (nextScenarioBtn) {
    nextScenarioBtn.addEventListener("click", () => {
      scenarioIndex = (scenarioIndex + 1) % SCENARIOS.length;
      renderScenario();
      if (solved.size === SCENARIOS.length) {
        setResult("Все зёрна собраны", "Ляп прошёл все четыре ситуации. Теперь можно перелепить его заново и попробовать другие тела.", "success");
        bodyStage.classList.add("is-success");
      }
    });
  }

  if (bodyResetBtn) {
    bodyResetBtn.addEventListener("click", () => {
      solved.clear();
      updateGrainCounter();
      scenarioIndex = 0;
      renderScenario();
      setBodyState("sticky", { evaluate: false });
      setResult("Сброс", "Начни заново: выбери тело и проверь его в первой ситуации.");
    });
  }

  if (lyapBody && bodyStage) {
    setBodyPath(currentPoints);
    renderScenario();
    updateGrainCounter();
    setBodyState("sticky", { evaluate: false });
  }

  /* ============================================================
     СБОР УЗОРОВ
     ============================================================ */
  const patternGame = $("#patternGame");
  const sampleRow = $("#sampleRow");
  const slotRow = $("#slotRow");
  const beatRow = $("#beatRow");
  const stampButtons = $$(".stamp");
  const patternStatus = $("#patternStatus");
  const patternReset = $("#patternReset");
  const starsEl = $("#stars");
  const lengthButtons = $$(".chip[data-length]");

  const SYMBOLS = ["grass", "drop", "curl"];
  const SYMBOL_LABELS = { grass: "травинка", drop: "капля", curl: "завиток" };

  let patternLength = 5;
  let patternTarget = [];
  let patternCurrent = 0;
  let patternMistakes = 0;
  let patternLocked = false;
  let patternStarted = false;
  let patternStartTime = 0;

  function makePattern(length) {
    const pool = ["grass", "drop", "curl"];
    const result = [];
    while (result.length < length) {
      const options = pool.filter((symbol) => {
        const isTriple = result.length >= 2
          && result[result.length - 1] === symbol
          && result[result.length - 2] === symbol;
        return !isTriple;
      });
      result.push(options[Math.floor(Math.random() * options.length)]);
    }
    pool.forEach((symbol) => {
      if (result.includes(symbol)) return;
      const candidates = result
        .map((value, index) => ({ value, index }))
        .filter(({ index }) => result[index - 1] !== symbol && result[index + 1] !== symbol);
      if (candidates.length) {
        const pick = candidates[Math.floor(Math.random() * candidates.length)];
        result[pick.index] = symbol;
      }
    });
    for (let index = 2; index < result.length; index += 1) {
      if (result[index] === result[index - 1] && result[index] === result[index - 2]) {
        const alternative = pool.find((symbol) => symbol !== result[index]);
        result[index] = alternative;
      }
    }
    return result;
  }

  function sampleIcon(symbol) {
    return `<span class="sample-icon" data-symbol="${symbol}"><svg aria-hidden="true"><use href="#icon-${symbol}"/></svg></span>`;
  }

  function slotIcon(symbol) {
    return `<span class="slot-icon" data-symbol="${symbol}"><svg aria-hidden="true"><use href="#icon-${symbol}"/></svg></span>`;
  }

  function updateStars(count) {
    if (!starsEl) return;
    Array.from(starsEl.children).forEach((star, index) => {
      star.classList.toggle("is-filled", index < count);
    });
    starsEl.setAttribute("aria-label", `Звёзды: ${count} из 3`);
  }

  function updateActiveSlot() {
    if (!slotRow || !beatRow) return;
    Array.from(slotRow.children).forEach((slot, index) => {
      slot.classList.toggle("is-active", !patternLocked && index === patternCurrent);
    });
    Array.from(beatRow.children).forEach((dot, index) => {
      dot.classList.toggle("is-current", !patternLocked && index === patternCurrent);
      dot.classList.toggle("is-past", index < patternCurrent);
    });
  }

  function setPatternStatus(text) {
    if (patternStatus) patternStatus.textContent = text;
  }

  function starWord(count) {
    if (count === 1) return "звезда";
    if (count >= 2 && count <= 4) return "звёзды";
    return "звёзд";
  }

  function renderPattern() {
    if (!sampleRow || !slotRow || !beatRow) return;
    sampleRow.innerHTML = patternTarget.map(sampleIcon).join("");
    slotRow.innerHTML = patternTarget.map((_, index) => (
      `<div class="slot" role="listitem" data-index="${index}" aria-label="Слот ${index + 1}, пусто"><span class="slot-num">${index + 1}</span></div>`
    )).join("");
    beatRow.innerHTML = patternTarget.map(() => '<span class="beat-dot"></span>').join("");
    updateStars(0);
    updateActiveSlot();
  }

  function completePattern() {
    patternLocked = true;
    const stars = patternMistakes === 0 ? 3 : patternMistakes === 1 ? 2 : 1;
    updateStars(stars);
    const seconds = patternStarted ? Math.max(1, Math.round((performance.now() - patternStartTime) / 1000)) : 0;
    const timeText = seconds ? ` за ${seconds} сек.` : "";
    setPatternStatus(`Готово! ${stars} ${starWord(stars)}${timeText} Узор обожжён.`);
    patternGame.classList.add("is-complete");
    patternGame.classList.remove("is-failed");
    updateActiveSlot();
  }

  function failPattern() {
    patternLocked = true;
    updateStars(0);
    setPatternStatus("Узор рассыпался: три правки. Нажми «Сброс» и попробуй снова.");
    patternGame.classList.add("is-failed");
    patternGame.classList.remove("is-complete");
    updateActiveSlot();
  }

  function placeStamp(symbol) {
    if (patternLocked || !slotRow) return;
    if (!patternStarted) {
      patternStarted = true;
      patternStartTime = performance.now();
    }
    const slot = slotRow.children[patternCurrent];
    if (!slot) return;

    if (symbol === patternTarget[patternCurrent]) {
      slot.innerHTML = slotIcon(symbol);
      slot.classList.add("is-filled", "is-done");
      slot.setAttribute("aria-label", `Слот ${patternCurrent + 1}, ${SYMBOL_LABELS[symbol]}`);
      patternCurrent += 1;
      if (patternCurrent >= patternTarget.length) {
        completePattern();
        return;
      }
      updateActiveSlot();
      setPatternStatus(`Такт ${patternCurrent} из ${patternTarget.length}. Верно.`);
    } else {
      patternMistakes += 1;
      slot.classList.add("is-wrong");
      window.setTimeout(() => slot.classList.remove("is-wrong"), 420);
      if (patternMistakes >= 3) {
        failPattern();
        return;
      }
      setPatternStatus(`Не та нота. Правка ${patternMistakes} из 2.`);
    }
  }

  function resetPattern(announce = true) {
    patternLocked = false;
    patternCurrent = 0;
    patternMistakes = 0;
    patternStarted = false;
    patternStartTime = 0;
    patternTarget = makePattern(patternLength);
    patternGame.classList.remove("is-failed", "is-complete");
    renderPattern();
    if (announce) setPatternStatus("Новый узор. Собери по образцу.");
  }

  stampButtons.forEach((button) => {
    button.addEventListener("click", () => placeStamp(button.dataset.stamp));
  });

  lengthButtons.forEach((button) => {
    button.addEventListener("click", () => {
      patternLength = Number(button.dataset.length);
      lengthButtons.forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      resetPattern();
    });
  });

  if (patternReset) {
    patternReset.addEventListener("click", () => resetPattern());
  }

  if (patternGame) {
    patternTarget = makePattern(patternLength);
    renderPattern();
    setPatternStatus("Собери узор по образцу. Каждый верный штамп — один такт.");
  }

  /* ============================================================
     МУЗЕЙ
     ============================================================ */
  const MUSEUM = [
    {
      kicker: "Стадия 01",
      title: "Свалка",
      label: "01 · Свалка",
      text: "На месте будущего музея — куча битой глины, старая печь и один пустой навес. Здесь Ляп учится держать форму и понимает, что дом можно построить из того, что осталось.",
      unlocks: ["Печь-костёр — точка возврата", "Верстак — первая лепка", "Пустой зал — место под первое зерно"]
    },
    {
      kicker: "Стадия 02",
      title: "Мастерская",
      label: "02 · Мастерская",
      text: "Появляется мастерская: навес, полки, сушилка и маленькая печь. Сюда приходят первые мастера, а Ляп учится ремесленным мини-играм.",
      unlocks: ["Сбор узоров", "Сушка и обжиг", "Второй зал музея"]
    },
    {
      kicker: "Стадия 03",
      title: "Дом ремёсел",
      label: "03 · Дом ремёсел",
      text: "База становится домом ремёсел: двор, сад, гостевые комнаты и большой горн. Возвращённые промыслы начинают работать сами.",
      unlocks: ["Гончарный круг", "Торговля с мастерами", "Третий зал и двор"]
    },
    {
      kicker: "Стадия 04",
      title: "Сад-музей",
      label: "04 · Сад-музей",
      text: "Сад-музей: цветущий двор, галерея и все зёрна красоты на местах. Это не финал игры, а место, куда хочется возвращаться.",
      unlocks: ["Все залы", "Сад и праздник промыслов", "Новые истории мастеров"]
    }
  ];

  const museumArt = $("#museumArt");
  const museumArtLabel = $("#museumArtLabel");
  const museumKicker = $("#museumKicker");
  const museumTitle = $("#museumTitle");
  const museumText = $("#museumText");
  const museumUnlocks = $("#museumUnlocks");
  const museumNodes = $$(".museum-node");

  function setMuseumStage(index) {
    const stage = MUSEUM[index];
    if (!stage || !museumArt) return;
    museumArt.dataset.stage = String(index);
    museumArtLabel.textContent = stage.label;
    museumKicker.textContent = stage.kicker;
    museumTitle.textContent = stage.title;
    museumText.textContent = stage.text;
    museumUnlocks.innerHTML = stage.unlocks.map((item) => `<li>${item}</li>`).join("");
    museumNodes.forEach((node, nodeIndex) => {
      const active = nodeIndex === index;
      node.classList.toggle("is-active", active);
      node.setAttribute("aria-pressed", String(active));
    });
  }

  museumNodes.forEach((node) => {
    node.addEventListener("click", () => setMuseumStage(Number(node.dataset.stage)));
  });

  if (museumNodes.length) {
    const museumTimeline = $(".museum-timeline");
    museumTimeline.addEventListener("keydown", (event) => {
      const keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
      if (!keys.includes(event.key)) return;
      const index = museumNodes.indexOf(document.activeElement);
      if (index === -1) return;
      event.preventDefault();
      let next = index;
      if (event.key === "Home") next = 0;
      else if (event.key === "End") next = museumNodes.length - 1;
      else if (event.key === "ArrowRight") next = (index + 1) % museumNodes.length;
      else next = (index - 1 + museumNodes.length) % museumNodes.length;
      museumNodes[next].focus();
      museumNodes[next].click();
    });
  }

  /* ============================================================
     КАРТА ПЛАНЕТ
     ============================================================ */
  const BIOMES = {
    rain: {
      planet: "Малохоль · биом",
      name: "Дождь",
      icon: "rain",
      state: "sticky",
      stateLabel: "Липкая",
      text: "Мелкий тёплый дождь размягчает глину. Сухая трескается, липкая становится ещё цепче, влажный шар набирает скорость в жёлобах."
    },
    heat: {
      planet: "Лжега · биом",
      name: "Жар",
      icon: "sun",
      state: "dry",
      stateLabel: "Сухая",
      text: "Печи Лжеги сушат глину за секунды. Сухая становится звонкой и лёгкой, но трескается от удара. Обожжённая здесь чувствует себя дома."
    },
    steam: {
      planet: "Домавык · биом",
      name: "Пар",
      icon: "steam",
      state: "ball",
      stateLabel: "Влажный шар",
      text: "Пар держит глину тёплой и вязкой. Липкая тянется, влажный шар блестит, а обожжённая покрывается испариной."
    },
    soot: {
      planet: "Домавык · биом",
      name: "Гарь",
      icon: "soot",
      state: "fired",
      stateLabel: "Обожжённая",
      text: "Гарь оседает на глине коркой. Сухая покрывается трещинами, обожжённая становится матовой и твёрдой, как черепок."
    }
  };

  const biomePanel = $("#biomePanel");
  const biomeVisual = $("#biomeVisual");
  const biomePlanet = $("#biomePlanet");
  const biomeName = $("#biomeName");
  const biomeText = $("#biomeText");
  const biomeState = $("#biomeState");
  const biomeTry = $("#biomeTry");
  const biomeChips = $$(".biome-chip");
  let currentBiome = "rain";

  function setBiome(key) {
    const biome = BIOMES[key];
    if (!biome || !biomePanel) return;
    currentBiome = key;
    biomePanel.dataset.biome = key;
    biomeVisual.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-${biome.icon}"/></svg>`;
    biomePlanet.textContent = biome.planet;
    biomeName.textContent = biome.name;
    biomeText.textContent = biome.text;
    biomeState.textContent = biome.stateLabel;
    biomeChips.forEach((chip) => {
      const active = chip.dataset.biome === key;
      chip.classList.toggle("is-active", active);
      chip.setAttribute("aria-pressed", String(active));
    });
  }

  biomeChips.forEach((chip) => {
    const activate = () => setBiome(chip.dataset.biome);
    chip.addEventListener("mouseenter", activate);
    chip.addEventListener("focus", activate);
    chip.addEventListener("click", activate);
  });

  if (biomeTry) {
    biomeTry.addEventListener("click", () => {
      const state = BIOMES[currentBiome].state;
      setBodyState(state);
      $("#body").scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "start" });
    });
  }

  if (biomePanel) setBiome(currentBiome);

  /* ============================================================
     ТОН ЛЕПЫ
     ============================================================ */
  const LEPA_TEXT = {
    soft: "Не торопись. Стена мокрая — стань липким и держись за выступы.",
    normal: "Стена мокрая. Липким становись — и ползи.",
    sharp: "Мокрая стена, а ты всё ещё шар? Липким становись, пока зерно не уплыло."
  };
  const toneButtons = $$(".tone-btn");
  const lepaText = $("#lepaText");

  toneButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const tone = button.dataset.tone;
      if (!LEPA_TEXT[tone]) return;
      lepaText.textContent = LEPA_TEXT[tone];
      toneButtons.forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
    });
  });

  /* ============================================================
     МАСТЕРСКАЯ ИГРУШЕК
     ============================================================ */
  const toyGame = $("#toyGame");

  if (toyGame) {
    const TOY_STYLES = {
      khokhloma: {
        name: "Хохлома",
        desc: "Тёмное дерево, золотые завитки и красные ягоды.",
        palette: ["#3b2317", "#d9a441", "#c0402c"]
      },
      gzhel: {
        name: "Гжель",
        desc: "Белая глина и синяя кисть: завитки, точки и тонкий контур.",
        palette: ["#fbfdff", "#2f5fa8", "#8fb3dd"]
      },
      dymka: {
        name: "Дымка",
        desc: "Светлая глина, яркие точки и полоски: красный, оранжевый, зелёный.",
        palette: ["#fffaf0", "#c8452f", "#e08a2e"]
      }
    };
    const PART_KEYS = ["head", "body", "base"];
    const PART_NAMES = { head: "Голова", body: "Туловище", base: "Подставка" };

    const toyOrderNum = $("#toyOrderNum");
    const toyOrderTitle = $("#toyOrderTitle");
    const toyOrderDesc = $("#toyOrderDesc");
    const toyOrderPalette = $("#toyOrderPalette");
    const toyOrderItems = $$("#toyOrderList li", toyGame);
    const toyDoneCount = $("#toyDoneCount");
    const toyStage = $("#toyStage");
    const toyStageNote = $("#toyStageNote");
    const toyStageUses = {
      head: $("#toyStageHead"),
      body: $("#toyStageBody"),
      base: $("#toyStageBase")
    };
    const toyPartButtons = $$(".toy-part-btn", toyGame);
    const toyCheck = $("#toyCheck");
    const toyReset = $("#toyReset");
    const toyNext = $("#toyNext");

    let toyQueue = [];
    let toyIndex = 0;
    let toyDone = 0;
    let toySelected = { head: null, body: null, base: null };
    let toyLocked = false;

    const shuffleToys = (list) => {
      const copy = list.slice();
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };

    const currentToyOrder = () => toyQueue[toyIndex];

    function clearToySelection() {
      PART_KEYS.forEach((part) => {
        toySelected[part] = null;
        const use = toyStageUses[part];
        use.removeAttribute("href");
        use.classList.remove("is-on");
      });
      toyPartButtons.forEach((button) => {
        button.classList.remove("is-picked", "is-wrong", "is-ok");
        button.setAttribute("aria-pressed", "false");
      });
      toyOrderItems.forEach((item) => item.classList.remove("is-set"));
      toyStage.classList.remove("is-accepted", "is-wrong");
      toyStage.dataset.state = "empty";
      toyCheck.disabled = true;
    }

    function renderToyOrder() {
      const key = currentToyOrder();
      const style = TOY_STYLES[key];
      toyLocked = false;
      toyOrderNum.textContent = String(toyIndex + 1);
      toyOrderTitle.textContent = style.name;
      toyOrderDesc.textContent = `${style.desc} Собери все три детали в этом стиле.`;
      toyOrderPalette.innerHTML = style.palette
        .map((color) => `<span style="background:${color}"></span>`)
        .join("");
      toyDoneCount.textContent = String(toyDone);
      toyOrderItems.forEach((item) => item.classList.remove("is-done"));
      clearToySelection();
      toyStageNote.className = "toy-stage-note";
      toyStageNote.textContent = "Выбери по одной детали каждого вида.";
      toyCheck.hidden = false;
      toyCheck.disabled = true;
      toyReset.hidden = false;
      toyNext.hidden = true;
      toyNext.innerHTML = 'Следующий заказ <svg class="btn-icon" aria-hidden="true"><use href="#icon-next"/></svg>';
    }

    function setToyPart(part, style) {
      if (toyLocked) return;
      toySelected[part] = style;

      toyPartButtons.forEach((button) => {
        if (button.dataset.part !== part) return;
        const picked = button.dataset.style === style;
        button.classList.toggle("is-picked", picked);
        button.classList.remove("is-wrong", "is-ok");
        button.setAttribute("aria-pressed", String(picked));
      });

      const use = toyStageUses[part];
      use.setAttribute("href", `#toy-${part}-${style}`);
      use.classList.add("is-on");

      toyOrderItems.forEach((item) => {
        if (item.dataset.part === part) item.classList.add("is-set");
      });

      toyStage.classList.remove("is-wrong");
      toyStage.dataset.state = "editing";

      const missing = PART_KEYS.filter((key) => !toySelected[key]);
      toyStageNote.className = "toy-stage-note";
      toyStageNote.textContent = missing.length
        ? `Осталось выбрать: ${missing.map((key) => PART_NAMES[key].toLowerCase()).join(", ")}.`
        : "Все три детали на месте. Проверь заказ.";
      toyCheck.disabled = missing.length > 0;
    }

    function checkToyOrder() {
      if (toyLocked || PART_KEYS.some((part) => !toySelected[part])) return;
      const target = currentToyOrder();
      const wrong = PART_KEYS.filter((part) => toySelected[part] !== target);

      if (wrong.length === 0) {
        toyLocked = true;
        toyDone += 1;
        toyDoneCount.textContent = String(toyDone);
        toyStage.dataset.state = "accepted";
        toyStage.classList.remove("is-wrong");
        toyStage.classList.add("is-accepted");
        toyOrderItems.forEach((item) => item.classList.add("is-done"));
        toyPartButtons.forEach((button) => {
          if (button.classList.contains("is-picked")) button.classList.add("is-ok");
        });

        toyStageNote.className = "toy-stage-note is-good";
        toyCheck.hidden = true;
        toyReset.hidden = true;
        toyNext.hidden = false;
        toyNext.focus({ preventScroll: true });

        if (toyDone >= 3) {
          toyStageNote.textContent = "Все три заказа приняты. Смена закрыта — можно собрать всё заново.";
          toyNext.innerHTML = 'Собрать заново <svg class="btn-icon" aria-hidden="true"><use href="#icon-reset"/></svg>';
        } else {
          toyStageNote.textContent = `Принято! ${TOY_STYLES[target].name} — чистая работа. Следующий заказ уже на столе.`;
        }
        return;
      }

      toyPartButtons.forEach((button) => {
        const picked = toySelected[button.dataset.part];
        const isWrong = wrong.includes(button.dataset.part) && button.dataset.style === picked;
        button.classList.remove("is-wrong");
        if (isWrong) button.classList.add("is-wrong");
      });

      toyStage.classList.remove("is-wrong");
      void toyStage.offsetWidth;
      toyStage.classList.add("is-wrong");
      toyStage.dataset.state = "wrong";

      const detail = wrong
        .map((part) => `${PART_NAMES[part].toLowerCase()} — ${TOY_STYLES[toySelected[part]].name.toLowerCase()}`)
        .join(", ");
      toyStageNote.className = "toy-stage-note is-bad";
      toyStageNote.textContent = `Не сходится: ${detail}. Заказ был в стиле «${TOY_STYLES[target].name}». Поменяй отмеченные детали.`;
    }

    function resetToyOrder() {
      if (toyLocked) return;
      clearToySelection();
      toyStageNote.className = "toy-stage-note";
      toyStageNote.textContent = "Выбери по одной детали каждого вида.";
    }

    function nextToyOrder() {
      if (toyDone >= 3) {
        toyDone = 0;
        toyIndex = 0;
        toyQueue = shuffleToys(Object.keys(TOY_STYLES));
        renderToyOrder();
      } else {
        toyIndex += 1;
        renderToyOrder();
      }
      const firstPart = toyPartButtons[0];
      if (firstPart) firstPart.focus({ preventScroll: true });
    }

    toyPartButtons.forEach((button) => {
      button.addEventListener("click", () => setToyPart(button.dataset.part, button.dataset.style));
    });
    toyCheck.addEventListener("click", checkToyOrder);
    toyReset.addEventListener("click", resetToyOrder);
    toyNext.addEventListener("click", nextToyOrder);

    toyQueue = shuffleToys(Object.keys(TOY_STYLES));
    renderToyOrder();
  }
})();
