(() => {
  const year = document.querySelector("#year");
  if (year) year.textContent = new Date().getFullYear();

  const menuButton = document.querySelector(".menu-button");
  const mobileMenu = document.querySelector("#mobile-menu");

  if (menuButton && mobileMenu) {
    const closeMenu = () => {
      menuButton.setAttribute("aria-expanded", "false");
      mobileMenu.hidden = true;
      document.body.style.overflow = "";
    };

    menuButton.addEventListener("click", () => {
      const isOpen = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!isOpen));
      mobileMenu.hidden = isOpen;
      document.body.style.overflow = isOpen ? "" : "hidden";
    });

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });
  }

  const form = document.querySelector("#contact-form");
  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const status = form.querySelector(".form-status");
      const required = [...form.querySelectorAll("[required]")];
      const empty = required.find((field) => !field.value.trim());

      if (empty) {
        status.textContent = "Preencha os campos para preparar a conversa.";
        empty.focus();
        return;
      }

      const name = form.elements.name.value.trim();
      const contact = form.elements.contact.value.trim();
      const brief = form.elements.brief.value.trim();
      const message = `Olá! Meu nome é ${name}. Meu contato é ${contact}. Quero conversar sobre: ${brief}`;
      navigator.clipboard?.writeText(message).catch(() => {});
      status.textContent = "Brief preparado e copiado quando permitido pelo navegador. Conecte o formulário ao seu webhook/n8n para envio real.";
    });
  }

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || typeof gsap === "undefined") return;

  gsap.registerPlugin(ScrollTrigger);

  const mm = gsap.matchMedia();

  gsap.from(".hero-title .line > span", {
    yPercent: 110,
    duration: 1.15,
    ease: "power4.out",
    stagger: 0.12,
    delay: 0.08
  });

  gsap.from(".hero .reveal-up", {
    y: 28,
    opacity: 0,
    duration: 0.9,
    ease: "power3.out",
    stagger: 0.12,
    delay: 0.42
  });

  gsap.from(".flow-stage", {
    scale: 0.965,
    opacity: 0,
    duration: 1.15,
    ease: "power3.out",
    delay: 0.16
  });

  gsap.utils.toArray(".reveal-section").forEach((section) => {
    gsap.from(section, {
      y: 38,
      opacity: 0,
      duration: 0.9,
      ease: "power3.out",
      scrollTrigger: {
        trigger: section,
        start: "top 82%",
        once: true
      }
    });
  });

  mm.add("(min-width: 901px)", () => {
    gsap.utils.toArray("[data-float]").forEach((node, index) => {
      gsap.to(node, {
        y: index % 2 ? -24 : 20,
        x: index === 1 ? 10 : -8,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero-object",
          start: "top top",
          end: "bottom top",
          scrub: 1.2
        }
      });
    });

    gsap.to(".poster-window", {
      yPercent: -8,
      ease: "none",
      scrollTrigger: {
        trigger: ".project-commerce",
        start: "top bottom",
        end: "bottom top",
        scrub: 1
      }
    });

    gsap.to(".ops-board", {
      yPercent: -8,
      ease: "none",
      scrollTrigger: {
        trigger: ".project-ops",
        start: "top bottom",
        end: "bottom top",
        scrub: 1
      }
    });
  });

  gsap.to(".orbit-dot", {
    rotation: 360,
    transformOrigin: "50% calc(50% + min(30vw, 400px))",
    ease: "none",
    scrollTrigger: {
      trigger: ".system-loop",
      start: "top bottom",
      end: "bottom top",
      scrub: 1
    }
  });

  document.querySelectorAll(".magnetic").forEach((button) => {
    button.addEventListener("pointermove", (event) => {
      const rect = button.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      gsap.to(button, { x: x * 0.08, y: y * 0.12, duration: 0.3, ease: "power2.out" });
    });
    button.addEventListener("pointerleave", () => {
      gsap.to(button, { x: 0, y: 0, duration: 0.55, ease: "elastic.out(1, .45)" });
    });
  });
})();
