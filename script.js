(() => {
  "use strict";

  const root = document.documentElement;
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
        isDark ? "Switch to light theme" : "Switch to dark theme"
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

  // Subtle header treatment once the page starts moving.
  const header = document.getElementById("siteHeader");
  const updateHeader = () => {
    header?.classList.toggle("is-scrolled", window.scrollY > 6);
  };

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  // Mobile navigation.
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

  // Reveal content as it enters the viewport.
  const revealElements = document.querySelectorAll("[data-reveal]");

  if ("IntersectionObserver" in window && revealElements.length) {
    root.classList.add("reveal-ready");

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -48px 0px",
      }
    );

    revealElements.forEach((element) => revealObserver.observe(element));
  } else {
    revealElements.forEach((element) => element.classList.add("is-visible"));
  }

  // Highlight the section currently in view.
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

  // Current year in the footer.
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
