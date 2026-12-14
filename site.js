'use strict';

const find = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const topPhoto = find('.hero');
const topBar = find('header');
const chatLink = find('.float');

function synchronizeTop(entries) {
  const past = entries.at(-1).boundingClientRect.bottom <= 0;
  topBar.classList.toggle('past-hero', past);
  if (chatLink) {
    chatLink.hidden = !past;
    chatLink.inert = !past;
  }
}
const crossing = new IntersectionObserver(synchronizeTop, {threshold: [0, .001]});
crossing.observe(topPhoto);

const alternate = find('[data-wide-alt]', topPhoto);
if (alternate) {
  const wide = matchMedia(alternate.media);
  const swapDescription = () => {
    find('img', topPhoto).alt = wide.matches ? alternate.dataset.wideAlt : alternate.parentElement.dataset.alt;
  };
  wide.addEventListener('change', swapDescription);
  swapDescription();
}

// Give each native dialog a keyboard loop and remember the precise opener.
function connectDialog(panel, leave) {
  let trigger;
  const close = find('.dismiss', panel);
  function dismiss() {
    if (!panel.open) return;
    trigger.setAttribute('aria-expanded', 'false');
    panel.close();
    leave?.();
    trigger.focus({preventScroll: true});
  }
  close.addEventListener('click', dismiss);
  panel.addEventListener('cancel', event => {
    event.preventDefault();
    dismiss();
  });
  panel.addEventListener('click', event => {
    if (event.target !== panel) return;
    const {x, y, right, bottom} = panel.getBoundingClientRect();
    if (event.clientX < x || event.clientX > right || event.clientY < y || event.clientY > bottom) dismiss();
  });
  panel.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const targets = all('a[href], button:enabled', panel).filter(el => el.getClientRects().length);
    if (event.shiftKey) targets.reverse();
    if (document.activeElement === targets.at(-1)) {
      event.preventDefault();
      targets[0].focus();
    }
  });
  return control => {
    trigger = control;
    trigger.setAttribute('aria-expanded', 'true');
    panel.showModal();
    panel.scrollTop = 0;
    close.focus({preventScroll: true});
  };
}

const directory = connectDialog(find('#menu'));
const menuTrigger = find('button.toggle');
menuTrigger.hidden = false;
menuTrigger.addEventListener('click', () => directory(menuTrigger));

// Keep the native scroll position as the single source of truth for detail notes.
const reel = find('.reel');
if (reel) {
  const controls = find('.controls');
  const back = find('.prev', controls);
  const forward = find('.next', controls);
  const updateButtons = () => {
    const extent = reel.scrollWidth - reel.clientWidth;
    back.disabled = reel.scrollLeft < 2;
    forward.disabled = reel.scrollLeft >= extent - 2;
    reel.tabIndex = extent > 1 ? 0 : -1;
  };
  const moveBy = n => {
    const stride = reel.children[1].offsetLeft - reel.children[0].offsetLeft;
    reel.scrollBy({left: n * stride, behavior: reduceMotion.matches ? 'instant' : 'smooth'});
  };
  controls.hidden = false;
  back.addEventListener('click', () => moveBy(-1));
  forward.addEventListener('click', () => moveBy(1));
  reel.addEventListener('scroll', updateButtons, {passive:true});
  new ResizeObserver(updateButtons).observe(reel);
}

// Move the selected print into the dialog. Its frame keeps the same space.
const viewer = find('#album');
if (viewer) {
  const prints = all('.gallery figure').map(figure => {
    const picture = find('picture', figure);
    return {
      picture,
      button: find('.zoom', figure),
      sizes: find('img', picture).sizes,
      caption: find('figcaption p', figure).textContent
    };
  });
  let position;
  function putBack() {
    const item = prints[position];
    if (!item) return;
    find('img', item.picture).sizes = item.sizes;
    item.button.before(item.picture);
    position = undefined;
  }
  function turnTo(target) {
    putBack();
    position = (target + prints.length) % prints.length;
    const {picture, caption} = prints[position];
    find('img', picture).sizes = '(min-width: 640px) 640px, 100vw';
    find('.view', viewer).append(picture);
    find('.album-nav p', viewer).textContent = caption;
  }
  const enlarge = connectDialog(viewer, putBack);
  prints.forEach(({button}, n) => {
    button.hidden = false;
    button.addEventListener('click', () => {
      turnTo(n);
      enlarge(button);
    });
  });
  find('.prev', viewer).addEventListener('click', () => turnTo(position - 1));
  find('.next', viewer).addEventListener('click', () => turnTo(position + 1));
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') turnTo(position - 1);
    if (event.key === 'ArrowRight') turnTo(position + 1);
  });
  let startX;
  const imageArea = find('.view', viewer);
  imageArea.addEventListener('touchstart', e => {
    startX = e.touches.length === 1 ? e.touches[0].clientX : undefined;
  }, {passive:true});
  imageArea.addEventListener('touchend', e => {
    const distance = e.changedTouches[0].clientX - startX;
    if (Math.abs(distance) > 55) turnTo(position - Math.sign(distance));
    startX = undefined;
  }, {passive:true});
}
