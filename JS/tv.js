// =======================
// TV NAVIGATION CORE
// =======================

let currentZone = 0;
let currentIndex = 0;

const zones = [
  document.querySelectorAll('.main-actions .tv-btn'),
  document.querySelectorAll('.quick-categories .tv-chip')
];

// Foco inicial
function setInitialFocus() {
  zones[0][0].focus();
}

// Cambiar foco dentro de la misma zona
function moveHorizontal(direction) {
  const zone = zones[currentZone];
  currentIndex += direction;

  if (currentIndex < 0) currentIndex = zone.length - 1;
  if (currentIndex >= zone.length) currentIndex = 0;

  zone[currentIndex].focus();
}

// Cambiar de zona (arriba / abajo)
function moveVertical(direction) {
  const newZone = currentZone + direction;

  if (newZone < 0 || newZone >= zones.length) return;

  currentZone = newZone;
  currentIndex = 0;
  zones[currentZone][currentIndex].focus();
}

// Acción OK
function activateCurrent() {
  const element = zones[currentZone][currentIndex];
  const action = element.dataset.action;

  if (!action) return;

  handleAction(action);
}

// BACK (no cerrar app)
function handleBack() {
  // En HOME no hace nada
  console.log('BACK pressed');
}

// =======================
// ACTION HANDLER
// =======================

function handleAction(action) {
  switch (action) {
    case 'now':
      window.location.href = 'section.html?id=now';
      break;

    case 'recommended':
      window.location.href = 'section.html?id=recommended';
      break;

    case 'categories':
      window.location.href = 'section.html?id=categories';
      break;

    default:
      console.log('Acción:', action);
  }
}

// =======================
// KEY LISTENER
// =======================

document.addEventListener('keydown', function (e) {
  switch (e.key) {
    case 'ArrowRight':
      moveHorizontal(1);
      break;

    case 'ArrowLeft':
      moveHorizontal(-1);
      break;

    case 'ArrowDown':
      moveVertical(1);
      break;

    case 'ArrowUp':
      moveVertical(-1);
      break;

    case 'Enter':
      activateCurrent();
      break;

    case 'Backspace':
    case 'Escape':
      handleBack();
      break;
  }
});

// =======================
// INIT
// =======================

window.onload = setInitialFocus;
