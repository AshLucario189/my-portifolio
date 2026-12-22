(() => {
  const menuButton = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");
  const year = document.querySelector("#year");
  const progress = document.querySelector("#scroll-progress");

  function closeMenu() {
    if (!menuButton || !navLinks) return;
    navLinks.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation");
  }

  if (menuButton && navLinks) {
    menuButton.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMenu();
        menuButton.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 720) closeMenu();
    });
  }

  if (year) year.textContent = String(new Date().getFullYear());

  let ticking = false;
  function updateProgress() {
    if (!progress) return;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const percentage = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    progress.style.width = percentage + "%";
    ticking = false;
  }

  if (progress) {
    window.addEventListener("scroll", () => {
      if (!ticking) {
        window.requestAnimationFrame(updateProgress);
        ticking = true;
      }
    }, { passive: true });
    window.addEventListener("resize", updateProgress);
    updateProgress();
  }

  const revealTargets = document.querySelectorAll(
    ".section-label, .about-layout, .about-facts, .section-intro, .skill-card, .project-card, .project-footnote, .contact-main, .contact-bottom"
  );


  const contactForm = document.querySelector("#contact-form");
  const formStatus = document.querySelector("#contact-form-status");
  if (contactForm && formStatus) {
    contactForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!contactForm.reportValidity()) return;

      const submitButton = contactForm.querySelector('button[type="submit"]');
      const submitLabel = submitButton?.querySelector(".submit-label");
      const originalLabel = submitLabel?.textContent || "Send message";
      formStatus.textContent = "";
      formStatus.classList.remove("error");
      if (submitButton) submitButton.disabled = true;
      if (submitLabel) submitLabel.textContent = "Sending...";

      try {
        const response = await fetch(contactForm.action, {
          method: "POST",
          body: new FormData(contactForm),
          headers: { Accept: "application/json" }
        });
        const responseText = await response.text();
        let result = {};
        try { result = responseText ? JSON.parse(responseText) : {}; } catch (_) {}

        if (response.ok) {
          contactForm.reset();
          formStatus.textContent = "Thanks for reaching out! Your message has been sent successfully.";
        } else {
          const detail = Array.isArray(result.errors)
            ? result.errors.map((item) => item.message).filter(Boolean).join(" ")
            : (result.error || result.message || "");
          throw new Error(detail
            ? `Formspree rejected the submission (HTTP ${response.status}): ${detail}`
            : `Formspree returned HTTP ${response.status}. Check that the form ID is correct, the form is enabled, and its recipient email is verified in Formspree.`);
        }
      } catch (error) {
        formStatus.textContent = error instanceof TypeError
          ? "The form could not reach Formspree. Check your internet connection or browser extensions and try again."
          : (error.message || "Something went wrong. Please try again.");
        formStatus.classList.add("error");
      } finally {
        if (submitButton) submitButton.disabled = false;
        if (submitLabel) submitLabel.textContent = originalLabel;
      }
    });
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealTargets.forEach((element) => element.classList.add("visible"));
    return;
  }

  revealTargets.forEach((element) => element.classList.add("reveal"));
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealTargets.forEach((element) => observer.observe(element));
})();