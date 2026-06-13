/**
 * Module Design — Main JavaScript
 * Drawer navigation with focus trap, Escape-key close,
 * backdrop click, and active link detection.
 * Vanilla JS — no dependencies.
 */

document.addEventListener('DOMContentLoaded', function () {
  initDrawer();
  setActiveNavLink();
});

/* ==========================================================================
   1. Drawer Navigation
   Opens/closes a slide-in panel from the right.
   Traps keyboard focus inside the panel while open (WCAG 2.1 SC 2.1.2).
   Uses aria-expanded and aria-modal for screen reader compatibility.
   ========================================================================== */
function initDrawer() {
  var burger   = document.getElementById('burger');
  var overlay  = document.getElementById('drawer-overlay');
  var panel    = document.getElementById('drawer-panel');
  var closeBtn = document.getElementById('drawer-close');
  var backdrop = document.getElementById('drawer-backdrop');

  if (!burger || !overlay) return;

  /* Open drawer */
  function openDrawer() {
    overlay.classList.add('is-open');
    burger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden'; /* prevent background scroll */
    overlay.addEventListener('keydown', trapFocus);
    document.addEventListener('keydown', onEscape);
    /* Delay focus so CSS transition has started */
    setTimeout(function () { if (closeBtn) closeBtn.focus(); }, 50);
  }

  /* Close drawer and return focus to burger */
  function closeDrawer() {
    overlay.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    overlay.removeEventListener('keydown', trapFocus);
    document.removeEventListener('keydown', onEscape);
    burger.focus();
  }

  burger.addEventListener('click', openDrawer);
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  if (backdrop) backdrop.addEventListener('click', closeDrawer);

  /* Close when a nav link is clicked (navigates away, so also tidy up) */
  if (overlay) {
    overlay.querySelectorAll('.drawer-nav a').forEach(function (link) {
      link.addEventListener('click', closeDrawer);
    });
  }

  /* Focus trap — cycle Tab within the open panel */
  function trapFocus(e) {
    if (e.key !== 'Tab') return;
    var focusable = Array.from(
      panel.querySelectorAll(
        'button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      )
    ).filter(function (el) { return !el.disabled && el.offsetParent !== null; });

    if (!focusable.length) return;
    var first = focusable[0];
    var last  = focusable[focusable.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault(); last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault(); first.focus();
    }
  }

  /* Escape key closes the drawer */
  function onEscape(e) {
    if (e.key === 'Escape') closeDrawer();
  }
}

/* ==========================================================================
   2. Active Navigation Link
   Adds aria-current="page" to the drawer link matching the current page.
   ========================================================================== */
function setActiveNavLink() {
  var currentPage = window.location.pathname
    .replace(/\/$/, '')
    .split('/')
    .pop() || 'index.html';

  document.querySelectorAll('.drawer-nav a').forEach(function (link) {
    var linkPage = (link.getAttribute('href') || '')
      .replace(/\/$/, '')
      .split('/')
      .pop();
    if (linkPage === currentPage) {
      link.setAttribute('aria-current', 'page');
    }
  });
}
