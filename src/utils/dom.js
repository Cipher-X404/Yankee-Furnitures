/**
 * Yankee Furniture — DOM Manipulation Helpers
 */

/**
 * Queries a single element within scope.
 * @param {string} selector
 * @param {ParentNode} [scope=document]
 * @returns {Element | null}
 */
export function qs(selector, scope = document) {
  return scope.querySelector(selector);
}

/**
 * Returns the active page container (the Barba container that is currently
 * visible in the DOM). Queries for the LAST container — Barba's staggered
 * swap leaves the outgoing container behind, and we must resolve the one
 * that actually holds the incoming page.
 * @param {ParentNode} [scope=document]
 * @returns {Element | null}
 */
export function getActiveContainer(scope = document) {
  const containers = Array.from(scope.querySelectorAll('[data-barba="container"]'));
  return containers.length ? containers[containers.length - 1] : null;
}

/**
 * Returns the active page container (the element holding the page content).
 * Replaces the legacy getElementById('main-content') / qs('#main-content')
 * pattern, which breaks when two containers coexist during a Barba swap —
 * getElementById returns the FIRST match (the outgoing container).
 * @returns {Element | null}
 */
export function getActiveMain() {
  return getActiveContainer();
}

/**
 * Queries all matching elements as an Array.
 * @param {string} selector
 * @param {ParentNode} [scope=document]
 * @returns {Element[]}
 */
export function qsa(selector, scope = document) {
  return Array.from(scope.querySelectorAll(selector));
}

/**
 * Registers an event listener and returns an unsubscribe function.
 * @param {EventTarget} target
 * @param {string} event
 * @param {EventListenerOrEventListenerObject} handler
 * @param {AddEventListenerOptions | boolean} [options]
 * @returns {() => void}
 */
export function on(target, event, handler, options) {
  if (!target) return () => {};
  target.addEventListener(event, handler, options);
  return () => target.removeEventListener(event, handler, options);
}

/**
 * Creates a DOM element with optional attributes and children.
 * @param {string} tag
 * @param {Record<string, string | boolean | number>} [attrs={}]
 * @param {(Node | string)[]} [children=[]]
 * @returns {HTMLElement}
 */
export function createElement(tag, attrs = {}, children = []) {
  const el = document.createElement(tag);

  Object.entries(attrs).forEach(([key, value]) => {
    if (value === false || value === null || value === undefined) return;
    if (key === 'innerHTML') {
      el.innerHTML = String(value);
      return;
    }
    if (value === true) {
      el.setAttribute(key, '');
    } else {
      el.setAttribute(key, String(value));
    }
  });

  children.forEach((child) => {
    if (typeof child === 'string') {
      el.appendChild(document.createTextNode(child));
    } else if (child instanceof Node) {
      el.appendChild(child);
    }
  });

  return el;
}

/**
 * Locks document scrolling (e.g. when fullscreen navigation is open).
 */
export function lockScroll() {
  document.documentElement.classList.add('is-scroll-locked');
  document.body.classList.add('is-scroll-locked');
}

/**
 * Unlocks document scrolling.
 */
export function unlockScroll() {
  document.documentElement.classList.remove('is-scroll-locked');
  document.body.classList.remove('is-scroll-locked');
}
