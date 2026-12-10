/* Accounting Tools: site interactions (plain JavaScript, no framework).
   Handles: services dropdown, mobile menu, FAQ topic navigation, quote form. */
(function () {
  "use strict";

  var WA_NUMBER = "27676713085";
  var CONTACT_EMAIL = "modise@accounting-t.com";
  var EMAIL_ENDPOINT = "/api/send-contact-email";
  var PACKAGES = [
    { name: "Starter Compliance", price: "R2,000 – R3,500 / mo", best: "Freelancers & start-ups · no employees" },
    { name: "Payroll & Tax Compliance", price: "R3,500 – R10,000 / mo", best: "Businesses with employees" }
  ];
  var WA_ICON =
    '<svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.2-.6.2-.2.3-.7.9-.8 1-.2.2-.3.2-.6.1-1.5-.7-2.5-1.3-3.5-3-.3-.5.3-.4.8-1.4.1-.2 0-.3 0-.5 0-.1-.6-1.5-.8-2.1-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3 1.8.8 2.5.8 3.4.7.5-.1 1.7-.7 1.9-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3zM12 2a10 10 0 00-8.6 15l-1.4 5 5.1-1.3A10 10 0 1012 2z"/></svg>';

  function waLink(text) {
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text);
  }
  function el(tag, attrs, html) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (html != null) n.innerHTML = html;
    return n;
  }

  /* ---------- Header: desktop services dropdown ---------- */
  function initServicesDropdown() {
    var menu = document.querySelector(".services-menu");
    if (!menu) return;
    var toggle = menu.querySelector(".services-toggle");
    var dropdown = menu.querySelector(".services-dropdown");
    toggle.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      var open = !dropdown.classList.contains("open");
      dropdown.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("click", function (e) {
      if (!menu.contains(e.target)) {
        dropdown.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- Header: mobile menu (built from the desktop nav) ---------- */
  function initMobileMenu() {
    var btn = document.querySelector(".menu-btn");
    var wrap = document.querySelector("header .wrap");
    if (!btn || !wrap) return;
    var groups = document.querySelectorAll(".services-dropdown .dropdown-group");
    var chevron =
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="transition:transform .2s ease"><path d="M6 9l6 6 6-6"/></svg>';

    var menu = el("div", { class: "mobile-menu", hidden: "" });
    menu.innerHTML =
      '<a href="/">Home</a><a href="/about">About Us</a><a href="/monthly-accounting-packages">Monthly Packages</a>' +
      '<button type="button" class="mobile-services-toggle" aria-expanded="false">Services' + chevron + "</button>";
    var subs = [];
    groups.forEach(function (g) {
      var sub = el("div", { class: "mobile-sub", hidden: "" });
      var head = g.querySelector("h4");
      sub.appendChild(el("span", { class: "mobile-sub-head" }, head ? head.innerHTML : ""));
      g.querySelectorAll("a.dropdown-item").forEach(function (a) {
        sub.appendChild(el("a", { class: "mobile-sub-item", href: a.getAttribute("href") }, a.innerHTML));
      });
      menu.appendChild(sub);
      subs.push(sub);
    });
    menu.insertAdjacentHTML("beforeend", '<a href="/accounting-faq">FAQ\'s</a><a href="/contact">Contact</a>');
    wrap.appendChild(menu);

    btn.addEventListener("click", function () {
      var open = menu.hasAttribute("hidden");
      if (open) menu.removeAttribute("hidden"); else menu.setAttribute("hidden", "");
      btn.textContent = open ? "✕" : "☰";
      btn.setAttribute("aria-expanded", String(open));
    });
    var subToggle = menu.querySelector(".mobile-services-toggle");
    subToggle.addEventListener("click", function () {
      var open = subToggle.getAttribute("aria-expanded") !== "true";
      subToggle.setAttribute("aria-expanded", String(open));
      subToggle.querySelector("svg").style.transform = open ? "rotate(180deg)" : "none";
      subs.forEach(function (s) { if (open) s.removeAttribute("hidden"); else s.setAttribute("hidden", ""); });
    });
  }

  /* ---------- FAQ: topic buttons scroll to group, highlight current ---------- */
  function initFaq() {
    var links = document.querySelectorAll(".faq-cat-link");
    var groups = document.querySelectorAll(".faq-content .faq-group");
    if (!links.length || links.length !== groups.length) return;
    links.forEach(function (link, i) {
      link.addEventListener("click", function () {
        var y = groups[i].getBoundingClientRect().top + window.pageYOffset - 90;
        window.scrollTo({ top: y, behavior: "smooth" });
      });
    });
    function spy() {
      var current = 0;
      groups.forEach(function (g, i) { if (g.getBoundingClientRect().top <= 140) current = i; });
      links.forEach(function (l, i) { l.classList.toggle("active", i === current); });
    }
    window.addEventListener("scroll", spy, { passive: true });
    spy();
  }

  /* ---------- Quote form ---------- */
  function initQuoteForm(form) {
    var method = "whatsapp";
    var selectedPackage = "";
    var tabs = form.querySelectorAll(".acct-method-toggle button");
    var service = form.querySelector('select[name="service"]');
    var email = form.querySelector('input[name="email"]');
    var phone = form.querySelector('input[name="phone"]');
    var submit = form.querySelector(".acct-form-submit");
    var pkgBox = null;

    function requiredMark(input, on) {
      input.required = on;
      var label = input.closest("label") && input.closest("label").querySelector("span");
      if (label) label.textContent = label.textContent.replace(/ \*$/, "") + (on ? " *" : "");
    }
    function setMethod(m) {
      method = m;
      tabs[0].className = m === "whatsapp" ? "active wa" : "";
      tabs[1].className = m === "email" ? "active email" : "";
      tabs[0].setAttribute("aria-selected", String(m === "whatsapp"));
      tabs[1].setAttribute("aria-selected", String(m === "email"));
      requiredMark(email, m === "email");
      requiredMark(phone, m === "whatsapp");
      submit.className = "btn acct-form-submit " + (m === "email" ? "btn-dark" : "wa-btn");
      submit.innerHTML = m === "email" ? "Request a quote via Email" : WA_ICON + " Request a quote on WhatsApp";
      clearError();
    }
    tabs[0].addEventListener("click", function () { setMethod("whatsapp"); });
    tabs[1].addEventListener("click", function () { setMethod("email"); });

    function renderPackages() {
      var show = service.value === "Monthly Accounting Packages";
      if (!show) {
        if (pkgBox) { pkgBox.remove(); pkgBox = null; }
        selectedPackage = "";
        return;
      }
      if (pkgBox) return;
      pkgBox = el("div", { class: "acct-pkg-select" });
      pkgBox.innerHTML = '<span class="acct-pkg-select-label">Which package?</span><div class="acct-pkg-options"></div>';
      var opts = pkgBox.querySelector(".acct-pkg-options");
      PACKAGES.forEach(function (p) {
        var b = el("button", { type: "button", class: "acct-pkg-option" },
          '<span class="apo-name"></span><span class="apo-price"></span><span class="apo-best"></span>');
        b.querySelector(".apo-name").textContent = p.name;
        b.querySelector(".apo-price").textContent = p.price;
        b.querySelector(".apo-best").textContent = p.best;
        b.addEventListener("click", function () {
          selectedPackage = selectedPackage === p.name ? "" : p.name;
          opts.querySelectorAll(".acct-pkg-option").forEach(function (x, i) {
            x.classList.toggle("active", PACKAGES[i].name === selectedPackage);
          });
        });
        opts.appendChild(b);
      });
      service.closest("label").insertAdjacentElement("afterend", pkgBox);
    }
    service.addEventListener("change", renderPackages);
    renderPackages();

    function val(name) {
      var f = form.elements[name];
      return f ? f.value.trim() : "";
    }
    var errorEl = null;
    function clearError() { if (errorEl) { errorEl.remove(); errorEl = null; } }
    function showError() {
      clearError();
      errorEl = el("p", { style: "color:#c0392b;font-size:.88rem;font-weight:600" });
      errorEl.textContent = "Something went wrong sending your message. Please try again or email us directly at " + CONTACT_EMAIL + ".";
      submit.insertAdjacentElement("beforebegin", errorEl);
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var data = {
        service: val("service"), package: selectedPackage, name: val("name"), business: val("business"),
        email: val("email"), phone: val("phone"), timeline: val("timeline"), message: val("message")
      };

      if (method === "whatsapp") {
        var lines = [
          "Hi Accounting Tools, I'd like to request a quotation.",
          data.service ? "Service needed: " + data.service + (data.package ? " (" + data.package + ")" : "") : "",
          data.name ? "Name: " + data.name : "",
          data.business ? "Business: " + data.business : "",
          data.email ? "Email: " + data.email : "",
          data.phone ? "Phone: " + data.phone : "",
          data.timeline ? "Timeline: " + data.timeline : "",
          data.message ? "Details: " + data.message : ""
        ].filter(Boolean);
        window.open(waLink(lines.join("\n")), "_blank", "noopener,noreferrer");
        return;
      }

      clearError();
      submit.disabled = true;
      submit.textContent = "Sending…";
      data.subject = "Quotation request" + (data.service ? " — " + data.service : "");
      fetch(EMAIL_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      })
        .then(function (res) {
          return res.json().catch(function () { return null; }).then(function (json) {
            if (!res.ok || !json || !json.success) throw new Error("send failed");
          });
        })
        .then(function () {
          form.innerHTML =
            '<div style="text-align:center;padding:32px 0">' +
            '<div style="width:56px;height:56px;border-radius:50%;background:var(--brand);color:#fff;display:grid;place-items:center;margin:0 auto 18px">' +
            '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6L9 17l-5-5"/></svg></div>' +
            '<h3 style="font-size:1.3rem;margin-bottom:8px">Thank you — your message is on its way!</h3>' +
            '<p style="color:var(--muted);font-size:.95rem">We\'ll come back to you with a tailored quote, usually within one business day.</p></div>';
        })
        .catch(function () {
          submit.disabled = false;
          setMethod("email");
          showError();
        });
    });
  }

  /* ---------- 404 page: show the requested path ---------- */
  function init404() {
    var slot = document.querySelector("[data-missing-path]");
    if (slot) slot.textContent = location.pathname.replace(/^\//, "");
  }

  function init() {
    initServicesDropdown();
    initMobileMenu();
    initFaq();
    document.querySelectorAll("form.acct-quote-form").forEach(initQuoteForm);
    init404();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
