(() => {
  const menu = document.querySelector(".menu-toggle");
  const navigation = document.querySelector("#primary-nav");
  const mobile = matchMedia("(max-width: 56rem)");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");

  function setMenu(open) {
    menu.hidden = !mobile.matches;
    menu.setAttribute("aria-expanded", String(open && mobile.matches));
    navigation.hidden = mobile.matches && !open;
  }

  setMenu(false);
  mobile.addEventListener("change", () => {
    const focusWasInNavigation = navigation.contains(document.activeElement);
    const menuHadFocus = document.activeElement === menu;
    setMenu(false);
    if (mobile.matches && focusWasInNavigation) menu.focus();
    if (!mobile.matches && menuHadFocus) navigation.querySelector("a").focus();
  });
  menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
  document.querySelector(".masthead").addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      menu.focus();
    }
  });

  const anchorLinks = [...navigation.querySelectorAll('a[href^="#"]')];
  const sections = anchorLinks.map((link) => document.querySelector(link.hash));
  for (const link of navigation.querySelectorAll("a")) {
    link.addEventListener("click", () => {
      if (!mobile.matches) return;
      setMenu(false);
      if (!link.hash || !link.matches('[href^="#"]')) return;
      const section = document.querySelector(link.hash);
      section.tabIndex = -1;
      section.focus({ preventScroll: true });
    });
  }

  function updateNavigation() {
    const threshold = window.innerHeight * .35;
    let active = 0;
    for (const [index, section] of sections.entries()) {
      if (section.getBoundingClientRect().top <= threshold) active = index;
    }
    const root = document.documentElement;
    if (window.scrollY > 0 && root.scrollHeight - window.scrollY - innerHeight <= 2) {
      active = sections.length - 1;
    }
    for (const [index, link] of anchorLinks.entries()) {
      if (index === active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  }

  let pendingScroll = false;
  window.addEventListener("scroll", () => {
    if (pendingScroll) return;
    pendingScroll = true;
    requestAnimationFrame(() => {
      pendingScroll = false;
      updateNavigation();
    });
  }, { passive: true });
  window.addEventListener("resize", updateNavigation);
  updateNavigation();

  const art = document.querySelector(".hero-visual");
  art.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse" || motion.matches) return;
    const rect = art.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    art.style.setProperty("--yaw", x * 12 + "deg");
    art.style.setProperty("--pitch", -y * 12 + "deg");
  });
  function resetTilt() {
    art.style.removeProperty("--yaw");
    art.style.removeProperty("--pitch");
  }
  art.addEventListener("pointerleave", resetTilt);
  motion.addEventListener("change", resetTilt);

  const universe = document.querySelector(".universe");
  async function loadUniverse() {
    try {
      const { default: initUniverse } = await import("./universe.js");
      initUniverse(universe);
    } catch (error) {
      console.warn("Project viewer is using its static layout.", error);
    }
  }

  const viewerObserver = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    viewerObserver.disconnect();
    loadUniverse();
  }, { rootMargin: "700px" });
  viewerObserver.observe(universe);

  const copy = document.querySelector("#discord-copy");
  const username = document.querySelector("#discord-username");
  const copyStatus = document.querySelector("#copy-status");
  copy.hidden = false;
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(username.textContent);
      copyStatus.textContent = "Username copied";
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(username);
      selection.removeAllRanges();
      selection.addRange(range);
      copyStatus.textContent = "Username selected. Copy it to paste into Discord.";
    }
  });
})();
