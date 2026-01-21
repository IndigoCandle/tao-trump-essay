(() => {
  const $ = (sel, root=document) => root.querySelector(sel);
  const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

  const body = document.body;
  const article = $("#essayArticle");

  // Reader mode
  const toggleReader = $("#toggleReader");
  toggleReader?.addEventListener("click", () => {
    const on = body.classList.toggle("reader");
    toggleReader.setAttribute("aria-pressed", String(on));
  });

  // Quote highlight mode
  const toggleQuotes = $("#toggleQuotes");
  toggleQuotes?.addEventListener("click", () => {
    const on = body.classList.toggle("highlight-quotes");
    toggleQuotes.setAttribute("aria-pressed", String(on));
  });

  // Make sure English blocks are LTR if not already marked
  const markLTR = (el) => {
    const text = (el.textContent || "").trim();
    if (!text) return;
    const latin = (text.match(/[A-Za-z]/g) || []).length;
    const heb = (text.match(/[\u0590-\u05FF]/g) || []).length;
    if (latin > heb * 2) el.classList.add("ltr");
  };
  $$("blockquote, .pull, p").forEach(markLTR);

  // Collapsible sections based on .section-title (already in your essay)
  const titles = $$(".section-title", article);
  if (titles.length) {
    titles.forEach((titleEl, idx) => {
      // Wrap title + following nodes until next .section-title
      const section = document.createElement("section");
      section.className = "section";
      section.setAttribute("aria-expanded", "true");

      const bodyWrap = document.createElement("div");
      bodyWrap.className = "section-body";

      // Insert section before titleEl
      titleEl.parentNode.insertBefore(section, titleEl);
      section.appendChild(titleEl);

      // Move siblings into bodyWrap until next section-title encountered
      let node = section.nextSibling;
      while (node) {
        // next sibling after section in DOM (because we've inserted section)
        node = section.nextSibling;
        if (!node) break;
        if (node.nodeType === 1 && node.classList?.contains("section-title")) break;
        bodyWrap.appendChild(node);
      }
      section.appendChild(bodyWrap);

      const toggle = () => {
        const expanded = section.getAttribute("aria-expanded") === "true";
        section.setAttribute("aria-expanded", String(!expanded));
      };

      titleEl.setAttribute("role", "button");
      titleEl.setAttribute("tabindex", "0");
      titleEl.addEventListener("click", toggle);
      titleEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggle();
        }
      });
    });

    $("#expandAll")?.addEventListener("click", () => {
      $$(".section", article).forEach(s => s.setAttribute("aria-expanded", "true"));
    });
    $("#collapseAll")?.addEventListener("click", () => {
      $$(".section", article).forEach(s => s.setAttribute("aria-expanded", "false"));
    });
  }

  // Subtle scroll reveal
  const revealTargets = [
    "p", "blockquote", "ul", "ol", "figure", "img", "h2", "h3"
  ];
  const nodes = revealTargets.flatMap(sel => $$(sel, article));
  nodes.forEach(n => n.classList.add("reveal"));

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: "0px 0px -10% 0px", threshold: 0.06 });

  nodes.forEach(n => io.observe(n));
})();