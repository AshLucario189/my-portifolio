(() => {
  const menuButton = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");
  const progress = document.querySelector("#scroll-progress");
  const year = document.querySelector("#year");

  const closeMenu = () => {
    if (!menuButton || !navLinks) return;
    navLinks.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation");
  };

  if (menuButton && navLinks) {
    menuButton.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      menuButton.setAttribute("aria-expanded", String(isOpen));
      menuButton.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
    });
    navLinks.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        closeMenu();
        menuButton.focus();
      }
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 700) closeMenu();
    });
  }

  if (year) year.textContent = String(new Date().getFullYear());

  let scrollQueued = false;
  const updateProgress = () => {
    if (!progress) return;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (maxScroll > 0 ? window.scrollY / maxScroll * 100 : 0) + "%";
    scrollQueued = false;
  };
  if (progress) {
    window.addEventListener("scroll", () => {
      if (!scrollQueued) {
        window.requestAnimationFrame(updateProgress);
        scrollQueued = true;
      }
    }, { passive: true });
    window.addEventListener("resize", updateProgress);
    updateProgress();
  }

  const form = document.querySelector("#contact-form");
  const status = document.querySelector("#contact-form-status");
  if (form && status) {
    form.addEventListener("submit", async event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const button = form.querySelector('button[type="submit"]');
      const label = button?.querySelector(".submit-label");
      const originalLabel = label?.textContent || "Send message";
      status.textContent = "";
      status.classList.remove("error");
      if (button) button.disabled = true;
      if (label) label.textContent = "Sending...";
      try {
        const response = await fetch(form.action, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" }
        });
        const body = await response.text();
        let result = {};
        try { result = body ? JSON.parse(body) : {}; } catch {}
        if (!response.ok) {
          const details = Array.isArray(result.errors)
            ? result.errors.map(item => item.message).filter(Boolean).join(" ")
            : result.error || result.message || "";
          throw new Error(details || "Message not sent. Check the form settings and try again.");
        }
        form.reset();
        status.textContent = "Message sent. Thank you — I'll get back to you.";
      } catch (error) {
        status.textContent = error instanceof TypeError
          ? "Could not connect. Check your internet connection and try again."
          : error.message;
        status.classList.add("error");
      } finally {
        if (button) button.disabled = false;
        if (label) label.textContent = originalLabel;
      }
    });
  }
})();