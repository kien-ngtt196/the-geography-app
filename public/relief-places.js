import { regions } from './geography.js';

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function pinPosition(anchor, placed, width, height, gap) {
  const edge = gap / 2;
  const maxShift = Math.min(132,width*.32);
  const fit = (x, y) => ({x: clamp(x,edge,width-edge), y: clamp(y,edge,height-edge)});
  const nearby = placed.filter(pin => distance(anchor,pin) <= maxShift+gap+edge);
  const origin = fit(anchor.x,anchor.y);
  if (nearby.every(pin => distance(origin,pin) >= gap)) return origin;

  // Keep a displaced dot as close to its mapped position as available space allows.
  let best = origin;
  let bestGap = Math.min(...nearby.map(pin=>distance(origin,pin)));
  for (let radius = gap / 2; radius <= maxShift; radius += gap / 2) {
    const steps = Math.ceil(2 * Math.PI * radius / (gap / 2));
    for (let step = 0; step < steps; step++) {
      const angle = 2 * Math.PI * step / steps;
      const candidate = fit(anchor.x+radius*Math.cos(angle),anchor.y+radius*Math.sin(angle));
      const clearance = Math.min(...nearby.map(pin=>distance(candidate,pin)));
      if (clearance >= gap) return candidate;
      if (clearance > bestGap) {
        best = candidate;
        bestGap = clearance;
      }
    }
  }
  return best;
}

export function createPlaceMarkers(viewport, entries, project) {
  const byId = id => document.getElementById(id);
  const layer = byId('map-pin-layer');
  const popup = byId('place-popup');
  const picture = byId('place-photo');
  const image = byId('place-image');
  const links = byId('place-links');
  const pins = entries.filter(place=>place.coordinates).map(place=>{
    const line = document.createElement('span');
    line.className = 'map-pin-leader';
    line.setAttribute('aria-hidden','true');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'map-marker';
    button.setAttribute('aria-label',place.name);
    button.setAttribute('aria-controls',popup.id);
    button.setAttribute('aria-expanded','false');
    return {place,button,line,anchor:project(place)};
  }).sort((a,b)=>Number(!!b.place.overview)-Number(!!a.place.overview));
  layer.append(...pins.map(pin=>pin.line),...pins.map(pin=>pin.button));
  let active, locked, hideTimer, scene;
  let credits = [], zoom = 1, enabled = true, ignoreFocus = false;

  function render(place) {
    const credit = credits[place.region];
    picture.hidden = !place.image;
    if (place.image && image.getAttribute('src') !== place.image) image.src = place.image;
    image.alt = place.name;
    byId('place-credit').textContent = place.credit || (place.textbookPhoto && credit
      ? `${credit.caption} · SGK ${credit.grade}, hình ${credit.figure}, tr. ${credit.page}` : '');
    byId('place-title').textContent = place.name;
    byId('place-locality').textContent = place.locality || regions[place.region]?.name || '';
    byId('place-summary').textContent = place.note || '';
    links.replaceChildren();
    const references = [[place.photoSource || place.license ? 'Nguồn ảnh' : 'Tìm hiểu thêm',place.source],
      ['Giấy phép ảnh',place.license]];
    for (const [label,url] of references) {
      if (!url) continue;
      const link = document.createElement('a');
      link.textContent = label;
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      links.append(link);
    }
  }

  function positionPopup() {
    if (!active || !active.point || active.button.hidden) return;
    const {x,y} = active.point;
    const {clientWidth:width,clientHeight:height} = layer;
    const boxWidth = popup.offsetWidth, boxHeight = popup.offsetHeight;
    const margin = 8, spacing = 16;
    let left, top;
    if (x+spacing+boxWidth <= width-margin || x-spacing-boxWidth >= margin) {
      left = x+spacing+boxWidth <= width-margin ? x+spacing : x-spacing-boxWidth;
      top = y-26;
    } else {
      left = x-boxWidth/2;
      const above = y-spacing-boxHeight;
      const below = y+spacing;
      top = above>=margin || (below+boxHeight>height-margin && y>height/2) ? above : below;
    }
    left = clamp(left,margin,width-boxWidth-margin);
    top = clamp(top,margin,height-boxHeight-margin);
    popup.style.left = left+'px';
    popup.style.top = top+'px';
    popup.style.setProperty('--place-origin',`${x-left}px ${y-top}px`);
  }

  function hide() {
    clearTimeout(hideTimer);
    active?.button.setAttribute('aria-expanded','false');
    active = undefined;
    popup.hidden = true;
  }

  function layout(nextScene=scene, level=zoom) {
    scene = nextScene;
    zoom = level;
    const matrix = scene?.getScreenCTM();
    if (!matrix) return;
    const {left,top,width,height} = layer.getBoundingClientRect();
    if (!width || !height) return;
    const gap = matchMedia('(pointer: coarse)').matches ? 30 : 24;
    const placed = [];
    for (const pin of pins) {
      const projected = new DOMPoint(...pin.anchor).matrixTransform(matrix);
      const anchor = {x:projected.x-left,y:projected.y-top};
      const onMap = anchor.x>=0 && anchor.x<=width && anchor.y>=0 && anchor.y<=height;
      const available = enabled && onMap && (zoom>=1.5 || pin.place.overview || pin===locked);
      const visible = available && (!locked || pin===locked);
      pin.button.hidden = !visible;
      pin.line.hidden = true;
      if (!available) continue;
      const point = pinPosition(anchor,placed,width,height,gap);
      placed.push(point);
      pin.point = point;
      if (!visible) continue;
      pin.button.style.left = point.x+'px';
      pin.button.style.top = point.y+'px';
      const length = distance(anchor,point);
      if (length > 4) {
        pin.line.hidden = false;
        pin.line.style.left = anchor.x+'px';
        pin.line.style.top = anchor.y+'px';
        pin.line.style.width = length+'px';
        pin.line.style.rotate = Math.atan2(point.y-anchor.y,point.x-anchor.x)+'rad';
      }
    }
    if (active?.button.hidden) {
      locked = undefined;
      hide();
      layout();
    } else positionPopup();
  }

  function reveal(pin) {
    clearTimeout(hideTimer);
    if (pin.button.hidden || active===pin) return;
    active?.button.setAttribute('aria-expanded','false');
    active = pin;
    pin.button.setAttribute('aria-expanded','true');
    render(pin.place);
    popup.hidden = false;
    popup.scrollTop = 0;
    positionPopup();
    popup.getAnimations().forEach(animation=>{ animation.cancel(); animation.play(); });
  }

  function close(restoreFocus=false) {
    const previous = active;
    locked = undefined;
    hide();
    layout();
    if (restoreFocus && previous && !previous.button.hidden) {
      ignoreFocus = true;
      previous.button.focus({preventScroll:true});
      ignoreFocus = false;
    }
  }

  function scheduleHide() {
    clearTimeout(hideTimer);
    if (!locked) hideTimer = setTimeout(()=>{
      if (popup.contains(document.activeElement) || active?.button.matches(':focus-visible')) return;
      hide();
    },210);
  }

  for (const pin of pins) {
    pin.button.addEventListener('pointerenter',event=>{ if (event.pointerType==='mouse') reveal(pin); });
    pin.button.addEventListener('pointerleave',scheduleHide);
    pin.button.addEventListener('focus',()=>{ if (!ignoreFocus) reveal(pin); });
    pin.button.addEventListener('blur',scheduleHide);
    pin.button.onclick = () => {
      if (locked===pin) return close();
      locked = pin;
      reveal(pin);
      layout();
    };
  }
  layer.addEventListener('keydown',event=>{ if (event.key==='Escape' && active) close(); });
  popup.addEventListener('pointerenter',()=>clearTimeout(hideTimer));
  popup.addEventListener('pointerleave',scheduleHide);
  popup.addEventListener('focusin',()=>clearTimeout(hideTimer));
  popup.addEventListener('focusout',scheduleHide);
  popup.addEventListener('keydown',event=>{ if (event.key==='Escape') close(true); });
  byId('place-close').onclick = () => close(true);
  image.addEventListener('error',()=>{ picture.hidden = true; positionPopup(); });
  new ResizeObserver(positionPopup).observe(popup);

  return {
    layout, close,
    get place() { return active?.place; },
    setCredits(data) { credits = data; if (active) render(active.place); },
    setEnabled(value) { enabled = value; if (value) layout(); else close(); }
  };
}
