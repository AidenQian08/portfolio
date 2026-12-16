// ---------------------------------------------------------------------------
// Navigation Menu
// ---------------------------------------------------------------------------
const menuToggle = document.querySelector('.menu-toggle');
const menuPanel = document.querySelector('.menu-panel');
const menuClose = document.querySelector('.menu-close');
const menuLinks = document.querySelectorAll('.menu-link');

function closeMenu() {
  menuPanel.classList.remove('open');
  menuToggle.style.display = '';
}

function toggleMenu() {
  menuPanel.classList.toggle('open');
  if (menuPanel.classList.contains('open')) {
    menuToggle.style.display = 'none';
  } else {
    menuToggle.style.display = '';
  }
}

menuToggle.addEventListener('click', toggleMenu);
menuClose.addEventListener('click', closeMenu);

// Close menu when clicking a link
menuLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    closeMenu();
    // Let the browser handle the anchor scroll via the href
  });
});

// Close menu when clicking outside it
document.addEventListener('click', (e) => {
  if (!menuPanel.contains(e.target) && !menuToggle.contains(e.target)) {
    closeMenu();
  }
});

// ---------------------------------------------------------------------------
// IntersectionObserver for scroll-triggered animations
// ---------------------------------------------------------------------------
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
    }
  });
}, observerOptions);

// Observe all elements with animate-on-scroll class and children with animation classes
document.querySelectorAll('.animate-on-scroll').forEach(el => {
  observer.observe(el);

  // Also observe child elements with animation classes
  el.querySelectorAll('.fly-left, .fade-up').forEach(child => {
    observer.observe(child);
  });
});

// Observe project title
const projectsTitle = document.querySelector('.projects-title');
if (projectsTitle) {
  observer.observe(projectsTitle);
}

// ---------------------------------------------------------------------------
// Project wheel: a ferris-wheel-style ring of project nodes. It spins
// clockwise on its own and can be dragged to speed up, slow down, or reverse
// it; it eases back to its idle speed once released. Click a node to reveal
// its details below. Node size is derived from a 6-project baseline so cars
// stay well spaced even at the largest project count this ever needs to fit.
// ---------------------------------------------------------------------------
const PROJECTS = [
  {
    title: 'ServeIQ',
    description: 'A tennis app that tracks points and match statistics, as well as offering suggestions on serving location.',
    links: [
      { label: 'GitHub', href: 'https://github.com/AidenQian08/ServeIQ' },
      { label: 'View App', href: 'https://serve-iq-delta.vercel.app/' }
    ]
  },
  {
    title: 'A Comparative Study of the Computer Programming Capabilities of Generative AI Models',
    shortTitle: 'AI Coding Capabilities Study',
    description: 'A study analyzing the differences in the coding abilities and behaviors of Claude, ChatGPT, and Gemini.',
    links: [
      { label: 'GitHub', href: 'https://github.com/AidenQian08/analyzing_ai_coding_ability' },
      { label: 'Read Post', href: 'https://drive.google.com/file/d/1LjBj_ZA4pQ75_a6IQA4_pxqsDCUN6A0Z/view' }
    ]
  },
  {
    title: 'The Underlying Differences Between AI and Human Coding',
    shortTitle: 'AI vs. Human Coding',
    description: 'A study analyzing the different patterns found in human and generative AI (ChatGPT) coding.',
    links: [
      { label: 'GitHub', href: 'https://github.com/AidenQian08/comparing_ai_and_human_code' },
      { label: 'Read Post', href: 'https://drive.google.com/file/d/1PGR2xiEhA0GAFHtne27bZnDAa1ohD4vb/view' }
    ]
  }
];

const MAX_PROJECTS = 6; // baseline node size never grows past "almost touching" even at this many

const wheelStage = document.getElementById('projectWheel');
const projectDetail = document.getElementById('projectDetail');

if (wheelStage) {
  observer.observe(wheelStage);
}

if (wheelStage && projectDetail) {
  const detailTitle = projectDetail.querySelector('.project-detail-title');
  const detailDescription = projectDetail.querySelector('.project-detail-description');
  const detailLinks = projectDetail.querySelector('.project-detail-links');
  const detailClose = projectDetail.querySelector('.project-detail-close');

  let nodes = [];
  let activeIndex = null;

  // Rotation state, in degrees and degrees/second.
  let rotation = 0;
  let velocity = 6;
  const IDLE_SPEED = 6;
  const RETURN_RATE = 0.6;
  let lastT = null;

  // Drag state
  let dragging = false;
  let dragMoved = false;
  let lastAngle = 0;
  let lastDragT = 0;
  let pointerDownPos = null;

  function buildNodes() {
    PROJECTS.forEach((project, i) => {
      const el = document.createElement('div');
      el.className = 'project-node';
      const span = document.createElement('span');
      span.textContent = project.shortTitle || project.title;
      el.appendChild(span);
      el.addEventListener('click', () => {
        if (dragMoved) return; // a drag release shouldn't also register as a click
        setActive(activeIndex === i ? null : i);
      });
      wheelStage.appendChild(el);
      nodes.push({ el, baseAngle: i * (360 / PROJECTS.length), project });
    });
    layout();
  }

  function sizes() {
    const rect = wheelStage.getBoundingClientRect();
    const wheelRadius = rect.width * 0.38;
    const chordAtMax = 2 * wheelRadius * Math.sin(Math.PI / MAX_PROJECTS);
    const nodeDiameter = chordAtMax * 0.78;
    return { wheelRadius, nodeDiameter };
  }

  function layout() {
    const { wheelRadius, nodeDiameter } = sizes();
    nodes.forEach(n => {
      const angleDeg = n.baseAngle + rotation;
      const rad = ((angleDeg - 90) * Math.PI) / 180; // -90 so angle 0 sits at the top
      const x = wheelRadius * Math.cos(rad);
      const y = wheelRadius * Math.sin(rad);
      n.el.style.width = `${nodeDiameter}px`;
      n.el.style.height = `${nodeDiameter}px`;
      n.el.style.fontSize = `${Math.max(0.5, nodeDiameter / 140)}rem`;
      n.el.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`;
    });
  }

  function setActive(index) {
    activeIndex = index;
    nodes.forEach((n, i) => n.el.classList.toggle('active', i === activeIndex));

    if (activeIndex === null) {
      projectDetail.classList.remove('open');
    } else {
      const project = nodes[activeIndex].project;
      detailTitle.textContent = project.title;
      detailDescription.textContent = project.description;
      detailLinks.innerHTML = '';
      project.links.forEach(link => {
        const a = document.createElement('a');
        a.href = link.href;
        a.target = '_blank';
        a.className = 'project-detail-link';
        a.textContent = link.label;
        detailLinks.appendChild(a);
      });
      projectDetail.classList.add('open');
    }
    // The detail panel's expand/collapse transition changes document height
    // once it finishes, so the flight path needs to be redrawn against it.
    setTimeout(rebuildFlightPath, 450);
  }

  detailClose.addEventListener('click', () => setActive(null));

  function angleFromCenter(clientX, clientY) {
    const rect = wheelStage.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
  }

  let pointerId = null;

  wheelStage.addEventListener('pointerdown', (e) => {
    dragging = true;
    dragMoved = false;
    pointerId = e.pointerId;
    lastAngle = angleFromCenter(e.clientX, e.clientY);
    lastDragT = performance.now();
    pointerDownPos = { x: e.clientX, y: e.clientY };
    // Pointer capture is deferred until we know this is actually a drag
    // (see pointermove below) - capturing immediately would redirect the
    // eventual click away from the node the user tapped on.
  });

  wheelStage.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const now = performance.now();
    const a = angleFromCenter(e.clientX, e.clientY);
    let delta = a - lastAngle;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    if (pointerDownPos && !dragMoved) {
      const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (moved > 4) {
        dragMoved = true;
        wheelStage.setPointerCapture(pointerId);
      }
    }
    if (dragMoved) {
      rotation += delta;
      const dt = Math.max(1, now - lastDragT) / 1000;
      velocity = delta / dt;
      layout();
    }
    lastAngle = a;
    lastDragT = now;
  });

  function endDrag(e) {
    if (!dragging) return;
    dragging = false;
    try { wheelStage.releasePointerCapture(e.pointerId); } catch (err) { /* already released */ }
    // Let the node's own click handler fire first, then clear the drag flag.
    setTimeout(() => { dragMoved = false; }, 0);
  }
  wheelStage.addEventListener('pointerup', endDrag);
  wheelStage.addEventListener('pointercancel', endDrag);
  wheelStage.addEventListener('pointerleave', (e) => { if (!e.buttons) endDrag(e); });

  function tick(t) {
    if (lastT === null) lastT = t;
    const dt = Math.min(0.05, (t - lastT) / 1000);
    lastT = t;

    if (!dragging) {
      velocity += (IDLE_SPEED - velocity) * Math.min(1, RETURN_RATE * dt * 10);
      rotation += velocity * dt;
      layout();
    }

    requestAnimationFrame(tick);
  }

  window.addEventListener('resize', layout);

  buildNodes();
  requestAnimationFrame(tick);
}

// Observe contact title and elements
const contactTitle = document.querySelector('.contact-title');
if (contactTitle) {
  observer.observe(contactTitle);
}

const resumeSection = document.querySelector('.resume-section');
if (resumeSection) {
  observer.observe(resumeSection);
}

const contactIcons = document.querySelector('.contact-icons');
if (contactIcons) {
  observer.observe(contactIcons);
}

// ---------------------------------------------------------------------------
// Decorative flight path: a dashed line runs the full length of the page and
// a small plane glides along it in sync with scroll position. The whole
// layer sits at z-index -1 (see .flight-path-layer in style.css) so it can
// never sit on top of, or interfere with, readable content.
// ---------------------------------------------------------------------------

const flightLayer = document.querySelector('.flight-path-layer');
const flightSvg = document.querySelector('.flight-path-svg');
const flightPath = document.querySelector('.flight-path');
const planeIcon = document.querySelector('.airplane-icon');
const heroH = document.getElementById('hero-h');

function getDocRect(el) {
  const r = el.getBoundingClientRect();
  return {
    top: r.top + window.scrollY,
    left: r.left + window.scrollX,
    width: r.width,
    height: r.height,
    bottom: r.top + window.scrollY + r.height,
    right: r.left + window.scrollX + r.width
  };
}

// Catmull-Rom-style smoothing: turns a list of waypoints into one flowing
// cubic-bezier path, so the line curves naturally instead of hitting each
// waypoint at a sharp angle.
function smoothPathFromPoints(points) {
  if (points.length < 2) return '';
  let d = `M ${points[0].x} ${points[0].y} `;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] || points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] || p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += `C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y} `;
  }
  return d;
}

function pointsAroundCircle(cx, cy, r, startDeg, endDeg, count) {
  const pts = [];
  for (let i = 0; i <= count; i++) {
    const deg = startDeg + ((endDeg - startDeg) * i) / count;
    const rad = (deg * Math.PI) / 180;
    pts.push({ x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) });
  }
  return pts;
}

function pointsSpiral(cx, cy, startRadius, turns, pointsPerTurn) {
  const pts = [];
  const totalPoints = turns * pointsPerTurn;
  for (let i = 0; i <= totalPoints; i++) {
    const t = i / totalPoints;
    const deg = t * turns * 360;
    const rad = (deg * Math.PI) / 180;
    const radius = startRadius * (1 - t * 0.75);
    pts.push({ x: cx + radius * Math.cos(rad), y: cy + radius * Math.sin(rad) });
  }
  return pts;
}

function rebuildFlightPath() {
  if (!flightLayer || !flightSvg || !flightPath || !heroH) return;

  const docWidth = document.documentElement.clientWidth;
  const docHeight = document.documentElement.scrollHeight;
  flightLayer.style.height = `${docHeight}px`;
  flightSvg.setAttribute('viewBox', `0 0 ${docWidth} ${docHeight}`);
  flightSvg.setAttribute('width', docWidth);
  flightSvg.setAttribute('height', docHeight);

  const heroSection = document.querySelector('.hero');
  const aboutSection = document.querySelector('.about');
  const aboutPhoto = document.querySelector('.about-photo-wrapper');
  const projectsSection = document.querySelector('.projects');
  const contactSection = document.querySelector('.contact');
  const contactIconsEl = document.querySelector('.contact-icons');

  const heroR = getDocRect(heroSection);
  const aboutR = getDocRect(aboutSection);
  const photoR = aboutPhoto ? getDocRect(aboutPhoto) : null;
  const projR = getDocRect(projectsSection);
  const contR = getDocRect(contactSection);
  const iconsR = contactIconsEl ? getDocRect(contactIconsEl) : null;

  const hRect = heroH.getBoundingClientRect();
  const startX = hRect.left + window.scrollX + hRect.width * 0.3;
  const startY = hRect.top + window.scrollY + hRect.height * 0.45;

  const points = [
    { x: startX, y: startY },
    // Swoop up and to the right out of the "H" (northeast heading)
    { x: docWidth * 0.68, y: heroR.top + heroR.height * 0.2 },
    { x: docWidth * 0.85, y: heroR.top + heroR.height * 0.55 },
    { x: docWidth * 0.55, y: heroR.bottom - 50 },
    { x: docWidth * 0.2, y: aboutR.top + 50 }
  ];

  // Loop around the About photo before continuing down the page
  if (photoR) {
    const cx = photoR.left + photoR.width / 2;
    const cy = photoR.top + photoR.height / 2;
    const r = photoR.width / 2 + 55;
    points.push(...pointsAroundCircle(cx, cy, r, 200, 560, 6));
  }

  points.push(
    { x: docWidth * 0.82, y: aboutR.bottom - 60 },
    { x: docWidth * 0.18, y: projR.top + projR.height * 0.15 },
    { x: docWidth * 0.8, y: projR.top + projR.height * 0.45 },
    { x: docWidth * 0.2, y: projR.top + projR.height * 0.75 },
    { x: docWidth * 0.65, y: projR.bottom - 30 },
    { x: docWidth * 0.35, y: contR.top + contR.height * 0.2 }
  );

  // Spiral inward toward the contact icons to finish the journey
  if (iconsR) {
    const cx = iconsR.left + iconsR.width / 2;
    const cy = iconsR.top - 60;
    points.push(...pointsSpiral(cx, cy, 90, 1.4, 8));
    points.push({ x: iconsR.left + iconsR.width / 2, y: iconsR.top + iconsR.height / 2 });
  }

  flightPath.setAttribute('d', smoothPathFromPoints(points));
}

function updatePlanePosition() {
  if (!flightPath || !planeIcon) return;
  const len = flightPath.getTotalLength();
  if (!len) return;

  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? Math.min(Math.max(window.scrollY / maxScroll, 0), 1) : 0;
  const dist = progress * len;

  const p1 = flightPath.getPointAtLength(dist);
  const p2 = flightPath.getPointAtLength(Math.min(dist + 2, len));
  const angleDeg = Math.atan2(p2.y - p1.y, p2.x - p1.x) * (180 / Math.PI);

  planeIcon.style.transform = `translate(${p1.x - 15}px, ${p1.y - 15}px) rotate(${angleDeg}deg)`;
}

function rebuildAndAnimateFlightPath() {
  rebuildFlightPath();
  updatePlanePosition();
}

rebuildAndAnimateFlightPath();
window.addEventListener('load', rebuildAndAnimateFlightPath);

let flightResizeTimeout;
window.addEventListener('resize', () => {
  clearTimeout(flightResizeTimeout);
  flightResizeTimeout = setTimeout(rebuildAndAnimateFlightPath, 200);
});

window.addEventListener('scroll', () => {
  requestAnimationFrame(updatePlanePosition);
});
