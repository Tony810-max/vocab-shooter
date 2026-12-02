// ============================================================
// QUẢNG CÁO GOOGLE ADSENSE — Vocab Shooter
// - Chỉ tải script AdSense thật khi đã cấu hình Publisher ID thật
//   trong js/config.js (ca-pub-... không chứa "X").
// - Chưa có ID thật: hiển thị khung placeholder rõ ràng để bố cục
//   không bị vỡ, và trang vẫn chạy bình thường.
// ============================================================
(function () {
  "use strict";

  function hasRealClientId() {
    const id = (CONFIG.ADSENSE_CLIENT_ID || "").trim();
    return id.indexOf("ca-pub-") === 0 && id.indexOf("X") === -1 && id.length > 10;
  }

  function hasRealSlot(slot) {
    return slot && /^\d{10,}$/.test(String(slot).trim());
  }

  // Tạo khung placeholder (hiển thị khi chưa có AdSense thật).
  function renderPlaceholder(el) {
    el.classList.add("ad-placeholder");
    el.innerHTML =
      '<div class="ad-placeholder-inner">' +
      '<span class="ad-placeholder-label">QUẢNG CÁO</span>' +
      "<p>Quảng cáo Google AdSense sẽ hiển thị tại đây sau khi bạn nhập " +
      "Publisher ID và được duyệt.</p>" +
      "</div>";
  }

  // Tạo thẻ <ins class="adsbygoogle"> thật cho một vị trí.
  function renderAdUnit(el, slot) {
    const ins = document.createElement("ins");
    ins.className = "adsbygoogle";
    ins.style.display = "block";
    ins.setAttribute("data-ad-client", CONFIG.ADSENSE_CLIENT_ID);
    ins.setAttribute("data-ad-slot", slot);
    ins.setAttribute("data-ad-format", "auto");
    ins.setAttribute("data-full-width-responsive", "true");
    el.appendChild(ins);
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (e) {
      console.warn("AdSense push thất bại:", e);
    }
  }

  function initAds() {
    if (!CONFIG.ADS_ENABLED) return; // Tắt toàn bộ quảng cáo.

    const slots = document.querySelectorAll("[data-ad-slot-name]");
    if (!slots.length) return;

    const real = hasRealClientId();

    if (real) {
      // Tải script AdSense chính thức (chỉ 1 lần).
      const s = document.createElement("script");
      s.async = true;
      s.src =
        "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" +
        encodeURIComponent(CONFIG.ADSENSE_CLIENT_ID);
      s.setAttribute("crossorigin", "anonymous");
      document.head.appendChild(s);

      s.onload = function () {
        slots.forEach(function (el) {
          const name = el.getAttribute("data-ad-slot-name");
          const slot = CONFIG.AD_SLOTS[name];
          if (hasRealSlot(slot)) renderAdUnit(el, slot);
          else renderPlaceholder(el);
        });
      };
      s.onerror = function () {
        slots.forEach(renderPlaceholder);
      };
    } else {
      // Chưa có Publisher ID thật -> placeholder cho mọi vị trí.
      slots.forEach(renderPlaceholder);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAds);
  } else {
    initAds();
  }
})();
