(() => {
  "use strict";

  const root = document.documentElement;
  const resetScrollPosition = () => {
    try {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    } catch (error) {
      window.scrollTo(0, 0);
    }
  };

  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  resetScrollPosition();

  const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const prefersReducedMotion = reduceMotionQuery.matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

  /* ---------- Loading screen ---------- */
  const pageLoader = document.getElementById("pageLoader");

  if (pageLoader && !pageLoader.classList.contains("is-done")) {
    const loaderStarted = performance.now();
    const minLoaderTime = prefersReducedMotion ? 0 : 1200;
    const loaderProgress = pageLoader.querySelector("[data-loader-progress]");
    const loaderCount = pageLoader.querySelector("[data-loader-count]");
    let loaderFinished = false;
    let pageLoaded = document.readyState === "complete";
    let fontsReady = false;

    const setLoaderProgress = (value) => {
      const progress = clamp(value, 0, 1);
      const percent = Math.round(progress * 100);

      if (loaderProgress) loaderProgress.style.transform = `scaleX(${progress})`;
      if (loaderCount) loaderCount.textContent = String(percent).padStart(3, "0");
    };

    const finishLoader = () => {
      if (loaderFinished) return;
      loaderFinished = true;
      setLoaderProgress(1);
      resetScrollPosition();

      requestAnimationFrame(() => {
        resetScrollPosition();
        pageLoader.classList.add("is-done");
      });
    };

    const tickLoader = (now) => {
      if (loaderFinished || pageLoader.classList.contains("is-done")) return;

      const elapsed = now - loaderStarted;
      const timeProgress = minLoaderTime > 0 ? clamp(elapsed / minLoaderTime, 0, 1) : 1;
      const ready = pageLoaded && fontsReady;

      setLoaderProgress(ready ? timeProgress : Math.min(timeProgress, 0.9));

      if (ready && timeProgress >= 1) {
        finishLoader();
        return;
      }

      requestAnimationFrame(tickLoader);
    };

    if (!pageLoaded) {
      window.addEventListener(
        "load",
        () => {
          pageLoaded = true;
        },
        { once: true }
      );
    }

    const fontsReadyPromise = document.fonts?.ready || Promise.resolve();
    fontsReadyPromise.then(
      () => {
        fontsReady = true;
      },
      () => {
        fontsReady = true;
      }
    );

    requestAnimationFrame(tickLoader);

    // Fallback: never leave the site behind the loader. The loader stays in the
    // document, hidden, so a reload or bfcache restore cannot flash it back in.
    window.setTimeout(finishLoader, 6000);
  }

  /* ---------- Scroll direction ---------- */
  let scrollDirection = "none";
  let lastScrollY = window.scrollY;

  window.addEventListener(
    "scroll",
    () => {
      const y = window.scrollY;
      if (y > lastScrollY + 1) scrollDirection = "down";
      else if (y < lastScrollY - 1) scrollDirection = "up";
      lastScrollY = y;
    },
    { passive: true }
  );

  const themeToggle = document.getElementById("themeToggle");
  const themeLabel = document.getElementById("themeLabel");
  const themeColor = document.getElementById("themeColor");
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");

  const THEME_COLORS = {
    light: "#F5F0E6",
    dark: "#131110",
  };

  const getStoredTheme = () => {
    try {
      const stored = localStorage.getItem("theme");
      return stored === "light" || stored === "dark" ? stored : null;
    } catch (error) {
      return null;
    }
  };

  const storeTheme = (theme) => {
    try {
      localStorage.setItem("theme", theme);
    } catch (error) {
      /* Storage can be unavailable in private modes. */
    }
  };

  const applyTheme = (theme) => {
    const isDark = theme === "dark";

    root.setAttribute("data-theme", theme);

    if (themeLabel) themeLabel.textContent = isDark ? "Dark" : "Light";
    if (themeColor) themeColor.setAttribute("content", THEME_COLORS[theme]);

    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-label",
        isDark ? "Switch to light theme — current theme: Dark" : "Switch to dark theme — current theme: Light"
      );
    }
  };

  // Keep the visible controls in sync with the theme set inline in <head>.
  applyTheme(root.getAttribute("data-theme") === "dark" ? "dark" : "light");

  themeToggle?.addEventListener("click", () => {
    const nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    storeTheme(nextTheme);
  });

  systemTheme.addEventListener?.("change", (event) => {
    if (!getStoredTheme()) applyTheme(event.matches ? "dark" : "light");
  });

  /* ---------- Split text into words ---------- */
  const walkWords = (element, makeWord) => {
    let index = 0;

    const walk = (node) => {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const parts = child.textContent.split(/(\s+)/);
          const fragment = document.createDocumentFragment();

          parts.forEach((part) => {
            if (!part) return;

            if (/^\s+$/.test(part)) {
              fragment.append(document.createTextNode(" "));
              return;
            }

            fragment.append(makeWord(part, index));
            index += 1;
          });

          child.replaceWith(fragment);
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          walk(child);
        }
      });
    };

    walk(element);
  };

  const splitForMask = (element) => {
    walkWords(element, (text, index) => {
      const word = document.createElement("span");
      word.className = "word";
      word.style.setProperty("--i", String(index));

      const inner = document.createElement("span");
      inner.className = "word-inner";
      inner.textContent = text;

      word.append(inner);
      return word;
    });

    element.classList.add("split-ready");
  };

  const splitForScrub = (element) => {
    walkWords(element, (text) => {
      const word = document.createElement("span");
      word.className = "scrub-word";
      word.textContent = text;
      return word;
    });

    element.classList.add("scrub-ready");
  };

  /* ---------- Typewriter ---------- */
  const typedText = document.getElementById("typedText");
  const phrases = [
    "I live for play & possibility.",
    "I build worlds people love.",
    "I make good days happen.",
    "I turn ideas into servers.",
  ];

  if (typedText) {
    if (prefersReducedMotion) {
      typedText.textContent = phrases[0];
    } else {
      let phraseIndex = 0;
      let charIndex = 0;
      let deleting = false;

      const type = () => {
        const phrase = phrases[phraseIndex];
        charIndex += deleting ? -1 : 1;
        typedText.textContent = phrase.slice(0, charIndex);

        let delay = deleting ? 30 : 56;

        if (!deleting && charIndex === phrase.length) {
          delay = 2100;
          deleting = true;
        } else if (deleting && charIndex === 0) {
          deleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
          delay = 340;
        }

        window.setTimeout(type, delay + (deleting ? 0 : Math.random() * 26));
      };

      window.setTimeout(type, 760);
    }
  }

  /* ---------- Word reveals ---------- */
  const splitTargets = Array.from(document.querySelectorAll("[data-split]"));
  const heroLine = document.querySelector("#hero-title [data-split]");

  const revealInstantly = (element) => {
    element.classList.add("is-instant", "is-visible");
    requestAnimationFrame(() => {
      requestAnimationFrame(() => element.classList.remove("is-instant"));
    });
  };

  const handleRevealEntry = (entry) => {
    if (!entry.isIntersecting) return;

    if (scrollDirection === "up") {
      if (!entry.target.classList.contains("is-visible")) revealInstantly(entry.target);
    } else {
      entry.target.classList.add("is-visible");
    }
  };

  if (!prefersReducedMotion) {
    splitTargets.forEach(splitForMask);

    if (heroLine) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => heroLine.classList.add("is-visible"));
      });
    }
  }

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const splitObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach(handleRevealEntry);
      },
      { threshold: 0.2, rootMargin: "0px 0px -8% 0px" }
    );

    splitTargets.forEach((target) => {
      if (target !== heroLine) splitObserver.observe(target);
    });
  } else {
    splitTargets.forEach((target) => target.classList.add("is-visible"));
  }

  /* ---------- Scroll-linked word fill ---------- */
  const scrubElement = document.querySelector("[data-scrub]");
  let scrubWords = [];

  if (scrubElement && !prefersReducedMotion) {
    splitForScrub(scrubElement);
    scrubWords = Array.from(scrubElement.querySelectorAll(".scrub-word"));
  }

  /* ---------- Reveal on scroll ---------- */
  // Alternate the horizontal entrance direction for project rows.
  document.querySelectorAll(".work-list > .project").forEach((project, index) => {
    project.setAttribute("data-reveal", index % 2 === 0 ? "left" : "right");
  });

  const revealElements = Array.from(document.querySelectorAll("[data-reveal]"));

  document.querySelectorAll("[data-stagger]").forEach((group) => {
    Array.from(group.children).forEach((child, index) => {
      if (child.hasAttribute("data-reveal")) {
        child.style.setProperty("--reveal-delay", `${index * 85}ms`);
      }
    });
  });

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((element) => element.classList.add("is-visible"));
  } else {
    root.classList.add("reveal-ready");

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach(handleRevealEntry);
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -2% 0px",
      }
    );

    revealElements.forEach((element) => revealObserver.observe(element));
  }

  const resetBelowViewport = (margin = 0) => {
    const resetLine = window.innerHeight + margin;

    [...revealElements, ...splitTargets].forEach((element) => {
      if (element === heroLine) return;
      if (element.getBoundingClientRect().top >= resetLine) {
        element.classList.remove("is-visible");
      }
    });
  };

  const revealAboveViewport = () => {
    [...revealElements, ...splitTargets].forEach((element) => {
      if (element === heroLine || element.classList.contains("is-visible")) return;
      if (element.getBoundingClientRect().bottom <= 0) {
        revealInstantly(element);
      }
    });
  };

  let resetAtTopDone = false;

  window.addEventListener(
    "scroll",
    () => {
      if (window.scrollY > 4) {
        resetAtTopDone = false;
        return;
      }

      if (scrollDirection === "up" && !resetAtTopDone) {
        resetBelowViewport(24);
        resetAtTopDone = true;
      }
    },
    { passive: true }
  );

  /* ---------- Header + scroll choreography ---------- */
  const header = document.getElementById("siteHeader");
  const scrollProgress = document.getElementById("scrollProgress");
  const heroSection = document.querySelector(".hero");
  const heroVisual = document.querySelector(".hero-visual");
  const contactPanel = document.querySelector(".contact-panel");
  const contactStar = document.querySelector(".contact-star");

  const updateHeader = () => {
    header?.classList.toggle("is-scrolled", window.scrollY > 6);
  };

  let ticking = false;
  let lastScrubCount = -1;

  const updateScroll = () => {
    ticking = false;

    const scrollY = window.scrollY;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? clamp(scrollY / scrollable, 0, 1) : 0;

    if (scrollProgress) {
      scrollProgress.style.transform = `scaleX(${progress})`;
    }

    updateHeader();

    if (!prefersReducedMotion && heroVisual && heroSection) {
      const rect = heroSection.getBoundingClientRect();
      const travelled = clamp(-rect.top, 0, rect.height);
      heroVisual.style.setProperty("--parallax", `${travelled * 0.14}px`);
    }

    if (!prefersReducedMotion && scrubWords.length && scrubElement) {
      const rect = scrubElement.getBoundingClientRect();
      const start = window.innerHeight * 0.85;
      const end = window.innerHeight * 0.42;
      const fill = clamp((start - rect.top) / (start - end), 0, 1);
      const litCount = Math.round(fill * scrubWords.length);

      if (litCount !== lastScrubCount) {
        lastScrubCount = litCount;
        scrubWords.forEach((word, index) => {
          word.classList.toggle("is-lit", index < litCount);
        });
      }
    }

    if (!prefersReducedMotion && contactStar && contactPanel) {
      const rect = contactPanel.getBoundingClientRect();
      const span = window.innerHeight + rect.height;
      const journey = clamp((window.innerHeight - rect.top) / span, 0, 1);
      contactStar.style.setProperty("--star-rot", `${journey * 110 - 55}deg`);
    }

    if (!prefersReducedMotion && scrollDirection === "up") {
      resetBelowViewport(0);
    }

    if (!prefersReducedMotion && scrollDirection === "down") {
      revealAboveViewport();
    }
  };

  const requestTick = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(updateScroll);
  };

  updateScroll();
  window.addEventListener("scroll", requestTick, { passive: true });
  window.addEventListener("resize", requestTick, { passive: true });

  /* ---------- Pointer flourishes ---------- */
  if (finePointer && !prefersReducedMotion) {
    document.querySelectorAll("[data-magnetic]").forEach((element) => {
      element.addEventListener("pointermove", (event) => {
        const rect = element.getBoundingClientRect();
        const x = (event.clientX - rect.left - rect.width / 2) * 0.18;
        const y = (event.clientY - rect.top - rect.height / 2) * 0.26;

        element.style.setProperty("--mx", `${x.toFixed(1)}px`);
        element.style.setProperty("--my", `${y.toFixed(1)}px`);
      });

      element.addEventListener("pointerleave", () => {
        element.style.setProperty("--mx", "0px");
        element.style.setProperty("--my", "0px");
      });
    });

    document.querySelectorAll("[data-spotlight]").forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--sx", `${event.clientX - rect.left}px`);
        card.style.setProperty("--sy", `${event.clientY - rect.top}px`);
      });
    });

    const tilt = document.getElementById("heroTilt");

    if (tilt && heroSection) {
      let tiltFrame = 0;

      heroSection.addEventListener("pointermove", (event) => {
        if (tiltFrame) return;

        tiltFrame = requestAnimationFrame(() => {
          tiltFrame = 0;

          const rect = tilt.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width - 0.5;
          const y = (event.clientY - rect.top) / rect.height - 0.5;

          tilt.style.setProperty("--ry", `${(x * 9).toFixed(2)}deg`);
          tilt.style.setProperty("--rx", `${(y * -8).toFixed(2)}deg`);
        });
      });

      heroSection.addEventListener("pointerleave", () => {
        tilt.style.setProperty("--rx", "0deg");
        tilt.style.setProperty("--ry", "0deg");
      });
    }
  }

  /* ---------- Mobile navigation ---------- */
  const menuToggle = document.getElementById("menuToggle");
  const mobileNav = document.getElementById("mobileNav");

  const closeMenu = () => {
    if (!menuToggle || !mobileNav) return;

    menuToggle.classList.remove("is-open");
    mobileNav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
  };

  const openMenu = () => {
    if (!menuToggle || !mobileNav) return;

    menuToggle.classList.add("is-open");
    mobileNav.classList.add("is-open");
    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "Close menu");
  };

  const toggleMenu = () => {
    if (mobileNav?.classList.contains("is-open")) {
      closeMenu();
    } else {
      openMenu();
    }
  };

  menuToggle?.addEventListener("click", toggleMenu);

  mobileNav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  document.addEventListener("click", (event) => {
    if (!mobileNav?.classList.contains("is-open")) return;
    if (mobileNav.contains(event.target) || menuToggle?.contains(event.target)) return;
    closeMenu();
  });

  const desktopQuery = window.matchMedia("(min-width: 921px)");
  desktopQuery.addEventListener?.("change", (event) => {
    if (event.matches) closeMenu();
  });

  /* ---------- Active section ---------- */
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const mobileSectionLinks = Array.from(
    document.querySelectorAll(".mobile-nav a[href^='#']:not(.mobile-nav-cta)")
  );
  const sectionLinks = [...navLinks, ...mobileSectionLinks];
  const navSections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && navSections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          sectionLinks.forEach((link) => {
            link.classList.toggle(
              "is-active",
              link.getAttribute("href") === `#${entry.target.id}`
            );
          });
        });
      },
      {
        rootMargin: "-40% 0px -50% 0px",
        threshold: 0,
      }
    );

    navSections.forEach((section) => navObserver.observe(section));
  }

  /* ---------- Footer year ---------- */
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- Restore position ---------- */
  window.addEventListener("load", resetScrollPosition, { once: true });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) resetScrollPosition();
  });
})();
