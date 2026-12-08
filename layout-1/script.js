document.addEventListener("DOMContentLoaded", () => {
  // Values Tabs
  const tabs = [...document.querySelectorAll(".values-tab")];
  const focusTitle = document.querySelector("[data-focus-title]");
  const focusDescription = document.querySelector("[data-focus-description]");
  const focusPanel = document.getElementById("core-focus-panel");
  const focusSection = focusPanel?.closest(".values-section");
  const focusContent = {
    strategy: {
      title: "Connecting courts with community-based care",
      description: "I help courts, clinicians, and community partners connect justice-involved youth and adults with mental health or co-occurring substance use needs to community-based care through diversion—supporting individual, family, and public safety.",
    },
    digital: {
      title: "Support people earlier, before justice involvement escalates",
      description: "I provide dialogue and early-intervention consultation for universities, institutions, and community groups supporting people at risk of justice involvement.",
    },
    operations: {
      title: "Coordinate pathways for care, recovery, and reentry",
      description: "Reentry support and recovery care coordination are planned for a later phase. Individual and group therapy will be offered after my Virginia license is reinstated.",
    },
    change: {
      title: "Address the conditions behind mental health and justice outcomes",
      description: "I share best practices addressing trauma, poverty, domestic abuse, homelessness, maternal and generational mental illness, and substance use and addiction.",
    },
  };

  const focusRotationInterval = 5000;
  let focusTransitionTimer = null;
  let focusRotationTimer = null;
  let focusRotationDeadline = 0;
  let focusRotationRemaining = focusRotationInterval;
  let activeFocusIndex = Math.max(0, tabs.findIndex((tab) => tab.classList.contains("is-active")));
  const focusRotationPauseReasons = new Set();

  const clearFocusRotationTimer = () => {
    window.clearTimeout(focusRotationTimer);
    focusRotationTimer = null;
  };

  const resetFocusProgress = (activeTab) => {
    tabs.forEach((tab) => tab.classList.remove("is-progressing"));
    if (!activeTab) return;
    activeTab.style.setProperty("--focus-progress-duration", `${focusRotationRemaining}ms`);
    void activeTab.offsetWidth;
    activeTab.classList.add("is-progressing");
  };

  const scheduleFocusRotation = () => {
    clearFocusRotationTimer();
    if (tabs.length < 2 || focusRotationPauseReasons.size > 0) return;

    focusRotationDeadline = performance.now() + focusRotationRemaining;
    focusRotationTimer = window.setTimeout(() => {
      focusRotationTimer = null;
      focusRotationRemaining = focusRotationInterval;
      const nextIndex = (activeFocusIndex + 1) % tabs.length;
      activateFocusTab(tabs[nextIndex]);
    }, focusRotationRemaining);
  };

  const activateFocusTab = (tab) => {
    const content = focusContent[tab.dataset.tab];
    if (!content || !focusTitle || !focusDescription || !focusPanel) return;
    const selectedIndex = tabs.indexOf(tab);
    if (selectedIndex < 0) return;
    const changed = selectedIndex !== activeFocusIndex;
    activeFocusIndex = selectedIndex;

    tabs.forEach((item) => {
      const active = item === tab;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-selected", String(active));
      item.tabIndex = active ? 0 : -1;
    });

    if (changed) {
      window.clearTimeout(focusTransitionTimer);
      focusPanel.classList.add("is-changing");
      focusTransitionTimer = window.setTimeout(() => {
        focusTitle.textContent = content.title;
        focusDescription.textContent = content.description;
        focusPanel.setAttribute("aria-labelledby", tab.id);
        focusPanel.classList.remove("is-changing");
        focusTransitionTimer = null;
      }, 110);
    }

    focusRotationRemaining = focusRotationInterval;
    resetFocusProgress(tab);
    scheduleFocusRotation();
  };

  const setFocusRotationPaused = (reason, paused) => {
    const wasPaused = focusRotationPauseReasons.size > 0;
    if (paused) focusRotationPauseReasons.add(reason);
    else focusRotationPauseReasons.delete(reason);
    const isPaused = focusRotationPauseReasons.size > 0;
    if (wasPaused === isPaused) return;

    focusSection?.classList.toggle("is-paused", isPaused);
    if (isPaused) {
      if (focusRotationTimer !== null) {
        focusRotationRemaining = Math.max(1, focusRotationDeadline - performance.now());
        clearFocusRotationTimer();
      }
      return;
    }

    scheduleFocusRotation();
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activateFocusTab(tab));
    tab.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      event.preventDefault();
      const direction = event.key === "ArrowDown" ? 1 : -1;
      const nextIndex = (index + direction + tabs.length) % tabs.length;
      tabs[nextIndex].focus();
      activateFocusTab(tabs[nextIndex]);
    });
  });

  if (focusSection && tabs.length) {
    focusSection.addEventListener("mouseenter", () => setFocusRotationPaused("hover", true));
    focusSection.addEventListener("mouseleave", () => setFocusRotationPaused("hover", false));
    document.addEventListener("visibilitychange", () => setFocusRotationPaused("hidden", document.hidden));
    if (document.hidden) focusRotationPauseReasons.add("hidden");
    resetFocusProgress(tabs[activeFocusIndex]);
    scheduleFocusRotation();
  }

  window.addEventListener("pagehide", () => {
    clearFocusRotationTimer();
    window.clearTimeout(focusTransitionTimer);
  }, { once: true });

  // 3. Testimonial Slider
  const slides = document.querySelectorAll(".testi-slide");
  const prevBtn = document.getElementById("testiPrev");
  const nextBtn = document.getElementById("testiNext");
  let currentSlide = 0;

  const showSlide = (index) => {
    if (!slides.length) return;
    currentSlide = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.classList.toggle("is-active", i === currentSlide);
    });
  };

  if (prevBtn) prevBtn.addEventListener("click", () => showSlide(currentSlide - 1));
  if (nextBtn) nextBtn.addEventListener("click", () => showSlide(currentSlide + 1));

  // 4. Scroll Reveal (Scroll Up & Scroll Down)
  const autoRevealSelectors = [
    ".section-head",
    ".home-svc-card",
    ".project-strip",
    ".works-board",
    ".bms-card",
    ".testi-slider",
    ".home-blog-grid",
  ];
  autoRevealSelectors.forEach((sel) => {
    document.querySelectorAll(sel).forEach((el) => {
      if (!el.hasAttribute("data-reveal")) {
        el.setAttribute("data-reveal", "up");
      }
    });
  });

  const revealEls = document.querySelectorAll("[data-reveal]");
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
        } else if (entry.boundingClientRect.top > window.innerHeight * 0.95) {
          // Reset only when scrolled back up above the element so scroll-down re-animates cleanly
          entry.target.classList.remove("is-revealed");
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  revealEls.forEach((el) => revealObserver.observe(el));

  // 5. Animated Stats Counter
  const statNumbers = document.querySelectorAll(".stat-number[data-target]");
  const animateCounter = (el) => {
    const target = Number(el.dataset.target || 0);
    const suffix = el.dataset.suffix || "";
    const duration = 1100;
    const start = performance.now();

    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.round(eased * target);
      el.textContent = `${val}${suffix}`;
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const statsGrid = document.querySelector(".stats-grid");
  if (statsGrid && statNumbers.length) {
    let statsAnimated = false;
    const statsObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !statsAnimated) {
            statsAnimated = true;
            statNumbers.forEach(animateCounter);
          }
        });
      },
      { threshold: 0.3 }
    );
    statsObserver.observe(statsGrid);
  }

  // 6. Scroll-Scrubbed Animations: Our 4-Step Process & CTA Hands
  const processSection = document.getElementById("process");
  const processTrack = document.getElementById("processTrack");
  const ctaSection = document.getElementById("contact");
  const leftHand = document.querySelector(".cta-hand.is-left");
  const rightHand = document.querySelector(".cta-hand.is-right");

  const clamp = (val, min, max) => Math.min(max, Math.max(min, val));
  let ticking = false;

  const updateScrollEffects = () => {
    ticking = false;

    // Horizontal Process Track Scrub (Desktop >= 992px)
    if (processSection && processTrack) {
      if (window.innerWidth >= 992) {
        const rect = processSection.getBoundingClientRect();
        const scrollable = processSection.offsetHeight - window.innerHeight;
        const progress = scrollable > 0 ? clamp(-rect.top / scrollable, 0, 1) : 0;
        const maxShift = Math.max(0, processTrack.scrollWidth - window.innerWidth);
        processTrack.style.transform = `translate3d(${-progress * maxShift}px, 0, 0)`;
      } else {
        processTrack.style.transform = "";
      }
    }

    // Reaching Hands Scrub in "Get started with Noovotic today"
    if (ctaSection && leftHand && rightHand) {
      const rect = ctaSection.getBoundingClientRect();
      const total = window.innerHeight + rect.height;
      const raw = (window.innerHeight - rect.top) / total;
      const progress = clamp(raw * 1.6, 0, 1); // Reach together as section centers
      const offset = (1 - progress) * 28;
      leftHand.style.transform = `translate3d(${-offset}%, 0, 0)`;
      rightHand.style.transform = `translate3d(${offset}%, 0, 0)`;
    }
  };

  const onScrollOrResize = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateScrollEffects);
    }
  };

  window.addEventListener("scroll", onScrollOrResize, { passive: true });
  window.addEventListener("resize", onScrollOrResize);
  updateScrollEffects();
});
