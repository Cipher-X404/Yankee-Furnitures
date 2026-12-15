/**
 * Yankee Furniture — Accessibility, Focus Management & ARIA Utilities
 */

const FOCUSABLE_SELECTORS = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

/**
 * Returns all visible focusable elements inside a container.
 * @param {HTMLElement} container
 * @returns {HTMLElement[]}
 */
export function getFocusableElements(container) {
  if (!container) return [];
  return Array.from(container.querySelectorAll(FOCUSABLE_SELECTORS)).filter(
    (el) => !el.hasAttribute('disabled') && el.getAttribute('aria-hidden') !== 'true'
  );
}

/**
 * Creates a reusable focus trap controller for overlay/dialog/navigation containers.
 * @param {HTMLElement} container
 * @param {{ onEscape?: () => void }} [options={}]
 */
export function createFocusTrap(container, options = {}) {
  let previouslyFocused = null;
  let active = false;

  const handleKeydown = (event) => {
    if (!active) return;

    if (event.key === 'Escape' && typeof options.onEscape === 'function') {
      event.preventDefault();
      options.onEscape();
      return;
    }

    if (event.key !== 'Tab') return;

    const focusables = getFocusableElements(container);
    if (focusables.length === 0) {
      event.preventDefault();
      return;
    }

    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return {
    activate(activateOptions = {}) {
      if (active || !container) return;
      active = true;
      previouslyFocused =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      document.addEventListener('keydown', handleKeydown);

      if (activateOptions.focusInitial !== false) {
        const focusables = getFocusableElements(container);
        if (focusables.length > 0) {
          focusables[0].focus();
        }
      }
    },
    deactivate() {
      if (!active) return;
      active = false;
      document.removeEventListener('keydown', handleKeydown);

      if (previouslyFocused && typeof previouslyFocused.focus === 'function') {
        previouslyFocused.focus();
      }
      previouslyFocused = null;
    },
  };
}

/**
 * Announces a status message to assistive technologies via a shared live region.
 * @param {string} message
 * @param {'polite' | 'assertive'} [politeness='polite']
 */
export function announce(message, politeness = 'polite') {
  if (typeof document === 'undefined' || !message) return;

  let region = document.getElementById('a11y-live-region');
  if (!region) {
    region = document.createElement('div');
    region.id = 'a11y-live-region';
    region.className = 'visually-hidden';
    region.setAttribute('aria-live', politeness);
    region.setAttribute('aria-atomic', 'true');
    document.body.appendChild(region);
  } else {
    region.setAttribute('aria-live', politeness);
  }

  region.textContent = '';
  window.requestAnimationFrame(() => {
    region.textContent = message;
  });
}
