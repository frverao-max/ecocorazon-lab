(() => {
  const endpoint = document.currentScript.dataset.endpoint;
  const csrf = document.cookie.match(/(?:^|; )csrftoken=([^;]+)/)?.[1];
  const view = document.getElementById("views");
  if (!csrf || !view) return;
  const actions = new Set([
    "align", "front", "export-slice", "guide-pulse", "send-pulse", "sweep-rays",
  ]);
  const controls = new Set([
    "isolate-slice", "slide-cranial", "slide-lateral", "roll", "tilt", "sweep", "show-pw",
  ]);
  function send(kind, target) {
    fetch(endpoint, {
      method: "POST",
      headers: {"Content-Type": "application/json", "X-CSRFToken": csrf},
      body: JSON.stringify({kind, target, id: crypto.randomUUID()}),
      keepalive: true,
    }).catch(() => {});
  }

  let lastInteraction = performance.now();
  let previous = lastInteraction;
  let elapsed = 0;
  let currentWindow = view.value;
  const markInteraction = () => { lastInteraction = performance.now(); };
  function updateWindow() {
    if (currentWindow === view.value) return;
    currentWindow = view.value;
    previous = performance.now();
    elapsed = 0;
    send("action", "window");
  }
  document.addEventListener("pointerdown", markInteraction, {passive: true});
  document.addEventListener("keydown", markInteraction);
  document.addEventListener("click", event => {
    const id = event.target.closest("button")?.id;
    if (actions.has(id)) send("action", id);
    if (id?.startsWith("go-")) updateWindow();
  });
  document.addEventListener("change", event => {
    if (event.target === view) updateWindow();
    if (controls.has(event.target.id)) send("action", event.target.id);
  });
  document.addEventListener("visibilitychange", () => {
    previous = performance.now();
    elapsed = 0;
  });
  setInterval(() => {
    const now = performance.now();
    const delta = Math.min(now - previous, 1250);
    previous = now;
    if (currentWindow !== view.value) {
      currentWindow = view.value;
      elapsed = 0;
    }
    if (document.hidden || now - lastInteraction > 120000) {
      elapsed = 0;
      return;
    }
    elapsed += delta;
    if (elapsed >= 15000) {
      elapsed -= 15000;
      send("active", currentWindow);
    }
  }, 1000);
})();
