# 🏗️ ARCHITECTURE.md — Documentación Técnica Completa

**Documento de referencia para desarrolladores.**  
Explica cada componente, cómo se comunican, flujos de datos, y decisiones de diseño.

---

## 📊 Diagrama de flujo general

```
┌──────────────────────────────────────────────────────────────────┐
│                     index.html                                    │
│              (entrypoint en raíz)                                 │
└──────────────────────────┬──────────────────────────────────────┘
                           │ carga
                           ▼
┌──────────────────────────────────────────────────────────────────┐
│                     src/app.js                                    │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │ 1. Crea Navigation (gestor global de foco)                 │  │
│  │ 2. Crea Player (reproductor único)                         │  │
│  │ 3. Monta Home (carga MockProvider, renderiza filas)        │  │
│  │ 4. Inyecta Navigation en Home                              │  │
│  │ 5. Attach() — activa listeners de teclado                 │  │
│  └────────────────────────────────────────────────────────────┘  │
└──────────────────┬─────────────────────────────┬──────────────────┘
                   │                             │
        ┌──────────▼──────────┐    ┌─────────────▼──────────┐
        │  Navigation         │    │  Player                │
        │  (Foco global)      │    │  (Reproductor)         │
        └──────────┬──────────┘    └──────────┬─────────────┘
                   │                          │
        ┌──────────▼──────────────────────────▼───────────────┐
        │        Home (page/home.js)                          │
        │  ┌──────────────────────────────────────────────┐  │
        │  │ 1. Carga MockProvider.getRows()              │  │
        │  │ 2. Renderiza filas + carátulas               │  │
        │  │ 3. setZonesFromRows(Navigation)              │  │
        │  │ 4. Cuando usuario activa card:               │  │
        │  │    → Player.open(item)                       │  │
        │  └──────────────────────────────────────────────┘  │
        └──────────┬──────────────────────────────────────────┘
                   │
        ┌──────────▼───────────────────────────┐
        │  MockProvider.getHomeRows()           │
        │  (retorna filas con items)            │
        └──────────────────────────────────────┘
```

---

## 🔧 Componentes detallados

### **1. src/app.js — Orquestador principal**

**Responsabilidad:** Inicializar toda la app, crear instancias globales, montar componentes.

**Pseudocódigo:**
```javascript
import Navigation from './components/navigation.js';
import { Home } from './pages/home.js';
import { Player } from './player/player.js';

const navigation = new Navigation({ onAction, onBack });
const player = new Player(playerRoot);
const home = new Home({ onPlay, navigation });

appRoot.appendChild(home.render());
home.init();
navigation.attach(); // Activa listeners de teclado globales
```

**Flujo:**
1. Crea `navigation` con callbacks (`onAction`, `onBack`).
2. Crea `player` inyectándole el contenedor DOM.
3. Crea `home` inyectándole tanto `navigation` como un callback `onPlay`.
4. Renderiza `home` y lo monta en el DOM.
5. Llama a `home.init()` para cargar datos del provider.
6. Llama a `navigation.attach()` para activar listeners globales.

**Comunicación:**
- Recibe clics en carátulas desde `Home` vía callback `onPlay(item)`.
- Los pasa al `Player`.
- Recibe eventos de teclado vía `Navigation` (`onAction`, `onBack`).

---

### **2. src/components/navigation.js — Gestor de foco global**

**Responsabilidad:** Centralizar TODA la navegación por teclado. Un único listener para toda la app.

**Público (métodos principales):**
```javascript
new Navigation({ 
  zonesSelectors: [], 
  onAction: (action, element) => {}, 
  onBack: () => {} 
})

.setZonesFromRows(rowsContainer)   // Construye zonas a partir de filas
.snapshotZones()                   // Toma snapshot de nodos DOM
.attach()                           // Activa listeners de teclado
.detach()                           // Desactiva listeners
```

**Flujo de teclado:**
```
Usuario presiona tecla
        │
        ▼
_handleKey(e)
        │
        ├─ ArrowRight/Left → moveHorizontal()
        ├─ ArrowUp/Down → moveVertical()
        ├─ Enter → activateCurrent() → onAction(action, element)
        └─ Escape/Backspace → onBack()
```

**Estado interno:**
- `currentZone`: índice de fila actual.
- `currentIndex`: índice de carátula dentro de la fila.
- `zones`: array 2D de elementos focusables.

**¿Por qué centralizado?**
- Evita conflictos entre listeners.
- Garantiza consistencia de foco en TVs.
- Facilita reasignar teclas globalmente.

---

### **3. src/pages/home.js — Página principal**

**Responsabilidad:** Montar la interfaz Home con filas de contenido.

**Ciclo de vida:**
```javascript
const home = new Home({ onPlay, navigation });
home.render();  // Retorna elemento DOM (estructura vacía)
home.init();    // Carga datos, renderiza filas, configura Navigation
```

**Método init() detallado:**
```javascript
init(){
  // 1. Obtiene filas del provider
  const rows = MockProvider.getHomeRows();
  
  // 2. Renderiza cada fila (createRow crea elementos DOM)
  rows.forEach(r => {
    const row = createRow(r, (item) => this._onActivate(item));
    this.rowsWrap.appendChild(row);
  });
  
  // 3. Configura Navigation
  this.opts.navigation.setZonesFromRows(this.rowsWrap);
  this.opts.navigation.setInitialFocus();  // Foco en primer item
}

_onActivate(item){
  // Callback ejecutado cuando usuario presiona Enter en una carátula
  if(this.opts.onPlay) this.opts.onPlay(item);
  // Home NO abre el player directamente.
  // Player se abre desde app.js vía onPlay callback.
}
```

**Estructura DOM que genera:**
```html
<div class="home-page">
  <div class="app-header">
    <div class="brand">TV Center</div>
  </div>
  <div class="rows">
    <!-- Fila 1 -->
    <section class="row">
      <h3 class="row-title">🔥 Continuar viendo</h3>
      <div class="row-cards">
        <button class="card" data-id="matrix" data-url="...">...</button>
        <button class="card" data-id="inception" data-url="...">...</button>
      </div>
    </section>
    <!-- Fila 2, 3, ... -->
  </div>
</div>
```

---

### **4. src/components/card.js — Carátula individual**

**Responsabilidad:** Renderizar una carátula (imagen + título).

```javascript
export function createCard(item){
  const el = document.createElement('button');
  el.className = 'card';
  el.dataset.id = item.id;
  el.dataset.url = item.url;       // URL del video
  el.dataset.action = 'play';       // Acción global
  
  // Imagen
  const img = document.createElement('img');
  img.src = item.img;
  el.appendChild(img);
  
  // Título
  const meta = document.createElement('div');
  meta.className = 'meta';
  meta.textContent = item.title;
  el.appendChild(meta);
  
  return el;
}
```

**HTML resultado:**
```html
<button class="card" data-id="matrix" data-url="https://...mp4" data-action="play">
  <img src="https://via.placeholder.com/..." alt="The Matrix" />
  <div class="meta">The Matrix</div>
</button>
```

**Propósito de `data-action="play"`:**
- `Navigation` detecta que se presionó Enter en este elemento.
- Llama `onAction('play', element)`.
- `app.js` extrae `element.dataset.url` y abre el `Player`.

---

### **5. src/components/row.js — Fila de carátulas**

**Responsabilidad:** Renderizar una fila (título + N carátulas).

```javascript
export function createRow(rowData, onItemActivate){
  // rowData = { title: "Películas", items: [{id, title, img, url}, ...] }
  
  const row = document.createElement('section');
  row.className = 'row';
  
  // Título
  const title = document.createElement('h3');
  title.className = 'row-title';
  title.textContent = rowData.title;
  row.appendChild(title);
  
  // Contenedor de carátulas
  const container = document.createElement('div');
  container.className = 'row-cards';
  
  // Renderiza cada item
  rowData.items.forEach(item => {
    const card = createCard(item);
    card.addEventListener('click', () => onItemActivate(item));
    container.appendChild(card);
  });
  
  row.appendChild(container);
  return row;
}
```

**Flujo de click:**
```
Usuario hace click en carátula
        │
        ▼
EventListener en card
        │
        ▼
onItemActivate(item)
        │
        ▼
home._onActivate(item)
        │
        ▼
this.opts.onPlay(item)  [callback de Home]
        │
        ▼
app.js: player.open(item)
```

---

### **6. src/player/player.js — Reproductor global**

**Responsabilidad:** Gestionar un único elemento `<video>`, controles, persistencia.

**Ciclo de vida:**
```javascript
const player = new Player(containerRoot);
// Constructor: crea estructura DOM, listeners

player.open(item);   // Abre un video
player.close();      // Cierra reproductor
player.isOpen();     // Booleano
```

**Estructura DOM que crea:**
```html
<div id="player-overlay" class="player-overlay hidden">
  <div class="player-video-container">
    <video class="player-video"></video>
  </div>
  <div class="player-controls">
    <div class="progress-container">
      <div class="progress-bar">
        <div class="progress-filled" style="width: 0%"></div>
      </div>
    </div>
    <div class="btn-container">
      <button class="control-btn">▶ Play</button>
      <button class="control-btn" style="display: none;">⏸ Pause</button>
      <button class="control-btn">⏪ -10s</button>
      <button class="control-btn">⏩ +10s</button>
      <span class="time-display">0:00 / 2:30</span>
      <button class="control-btn">✕ Cerrar</button>
    </div>
  </div>
</div>
```

**Método open() detallado:**
```javascript
open(item){
  this.currentItem = item;
  this.video.src = item.url;  // Cambia source dinámicamente
  
  // Recupera resume point
  const resume = StorageService.getResumePoint(item.id);
  if(resume && resume.time > 0 && esDentroDeUltimos30Dias(resume.lastWatch)){
    this.video.currentTime = resume.time;  // Salta al punto guardado
  }
  
  // Muestra overlay
  this.overlay.classList.remove('hidden');
  
  // Auto-reproduce
  this.video.play();
}
```

**Listeners internos:**
- `timeupdate` → Actualiza barra de progreso, guarda resume cada 5s.
- `play` / `pause` → Actualiza estado `isPlaying`.
- `ended` → Borra resume point, cierra overlay.
- `keydown` (global) → Si overlay abierto: Espacio=play/pause, Flechas=seek, Escape=close.

**Persistencia (integración con StorageService):**
```javascript
// Cada 5 segundos (en _onTimeUpdate)
if(Math.floor(this.video.currentTime) % 5 === 0){
  StorageService.setResumePoint(this.currentItem.id, {
    time: this.video.currentTime,
    duration: this.video.duration
  });
}

// Al cerrar
StorageService.setResumePoint(this.currentItem.id, {
  time: this.video.currentTime,
  duration: this.video.duration
});
```

---

### **7. src/services/storage.js — Persistencia local**

**Responsabilidad:** Wrapper sobre `localStorage` para resume, favoritos, volumen.

**API:**
```javascript
StorageService.getResumePoint(itemId)        // { time, duration, lastWatch }
StorageService.setResumePoint(itemId, data)  // void

StorageService.isFavorite(itemId)           // boolean
StorageService.toggleFavorite(itemId)       // boolean (nuevo estado)
StorageService.getFavorites()                // [itemId1, itemId2, ...]

StorageService.getLastSection()              // string
StorageService.setLastSection(section)       // void

StorageService.getVolume()                   // 0-100
StorageService.setVolume(vol)                // void
```

**Estructura interna de localStorage:**
```javascript
localStorage['tv_resume_points']   = '{"matrix": {"time": 1234, "duration": 7873, "lastWatch": "2026-02-06T..."}, ...}'
localStorage['tv_favorites']       = '["matrix", "inception", "avatar"]'
localStorage['tv_last_section']    = 'home'
localStorage['tv_volume']          = '80'
```

**Ventajas:**
- Síncrono (no requiere await).
- Persistente incluso si se cierra el navegador.
- Disponible en todas las TVs modernas.
- Sin backend requerido.

---

### **8. src/providers/mockProvider.js — Proveedor de contenido**

**Responsabilidad:** Retornar datos de películas/series (mock o real).

**API:**
```javascript
MockProvider.getHomeRows()         // [{ title, items: [{id, title, img, url, duration}] }]
MockProvider.getItem(id)            // { id, title, img, url, duration }
MockProvider.getFavorites(ids)      // Filtra items por IDs
MockProvider.search(query)          // Busca items por título
```

**Datos de ejemplo:**
```javascript
const MOVIES = [
  {
    id: 'matrix',
    title: 'The Matrix',
    img: 'https://via.placeholder.com/260x150/...',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-library/sample/BigBuckBunny.mp4',
    duration: 7873,
  },
  // ... más items
];

getHomeRows() {
  return [
    { title: '🔥 Continuar viendo', items: [MOVIES[0], SERIES[0]] },
    { title: '🎬 Películas populares', items: MOVIES },
    { title: '📺 Series recomendadas', items: SERIES },
    // ...
  ];
}
```

**Para usar Jellyfin / Plex:**
Reemplaza `MockProvider` con `JellyfinProvider` (async) que hace fetch a tu servidor.

---

## 💡 Flujos completos

### **Flujo 1: Usuario abre la app**

```
1. Navegador carga index.html
2. index.html carga <script type="module" src="src/app.js"></script>
3. app.js ejecuta:
   - new Navigation() → instancia global
   - new Player() → instancia global
   - new Home() → instancia, render(), init()
4. Home.init():
   - Llama MockProvider.getHomeRows()
   - Renderiza filas + carátulas
   - Llama navigation.setZonesFromRows(rowsWrap)
   - Llama navigation.setInitialFocus() → foco en primer item
5. navigation.attach():
   - Añade listener global: document.addEventListener('keydown', _handleKey)
   - Ahora el app responde a flechas y Enter
```

### **Flujo 2: Usuario navega y presiona Enter en una carátula**

```
1. Usuario presiona flecha derecha
   → Navigation._handleKey(e)
   → moveHorizontal(1)
   → currentIndex++
   → zone[currentIndex].focus()  ← El <button class="card"> ahora tiene foco visual

2. Usuario presiona Enter
   → Navigation._handleKey(e) → e.key === 'Enter'
   → activateCurrent()
   → element = zone[currentIndex]  ← El <button> con data-action="play"
   → onAction('play', element)
   → app.js callback ejecuta:
      player.open({ url: element.dataset.url, id: element.dataset.id })

3. player.open(item):
   → this.video.src = item.url
   → resume = StorageService.getResumePoint(item.id)
   → if(resume) this.video.currentTime = resume.time
   → this.overlay.classList.remove('hidden')  ← Aparece overlay
   → this.video.play()  ← Inicia reproducción
   → this.btnPause.focus()  ← Foco en botón Pause para control remoto
```

### **Flujo 3: Usuario cierra reproductor**

```
1. Usuario presiona Escape
   → Player._handleKey(e) → e.key === 'Escape'
   → this.close()

2. player.close():
   → Guarda resume: StorageService.setResumePoint(currentItem.id, {time, duration})
   → this.video.pause()
   → this.video.src = ''  ← Libera memoria
   → this.overlay.classList.add('hidden')
   → Foco vuelve al DOM anterior (Home)
```

### **Flujo 4: Usuario recarga la página**

```
1. Navegador recarga index.html
2. app.js ejecuta de nuevo (Home se renderiza igual)
3. Usuario abre un video que ya había visto
4. player.open(item):
   → resume = StorageService.getResumePoint(item.id)
   → if(daysDiff < 30) this.video.currentTime = 1234  ← Salta al minuto guardado
   → Permite "continuar viendo"
```

---

## 🔒 Decisiones de diseño (porqué cada cosa)

| Decisión | Razón |
|----------|-------|
| **Navigation global** | Evita conflictos de listeners. TVs requieren control de foco muy fino. |
| **Player global único** | Cambiar source (video.src) es más eficiente que recrear `<video>` cada vez. |
| **localStorage solo** | 99% de TVs lo soportan. IndexedDB complica sin beneficio real para MVP. |
| **Vanilla JS (sin frameworks)** | TVs antiguas pueden ser lentas con React/Vue. Vanilla es + compatible. |
| **Componentes funcionales** | Retornan elementos DOM. Simples de testear y combinar. |
| **Providers abstractos** | Fácil cambiar entre mock ↔ real API (Jellyfin, Plex, etc). |
| **CSS variables** | Permite skinning (LG WebOS, Samsung Tizen) sin reescribir. |

---

## 🚀 Cómo extender (ejemplos)

### **Caso 1: Añadir búsqueda**

1. Crea `src/pages/search.js` con estructura similar a `home.js`.
2. En `app.js`, añade acción `'search'` en `navigation.onAction`:
   ```javascript
   if(action === 'search') {
     home.detach();  // Oculta Home
     search.mount(); // Monta Search
   }
   ```
3. En `search.js`, escucha `data-action="back"` para volver a Home.

### **Caso 2: Reemplazar MockProvider con Jellyfin**

1. Crea `src/providers/jellyfinProvider.js` con métodos async.
2. En `home.js`, cambia:
   ```javascript
   import JellyfinProvider from '../providers/jellyfinProvider.js';
   const provider = new JellyfinProvider('http://tu-jellyfin:8096', 'apiKey');
   const rows = await provider.getHomeRows();
   ```

### **Caso 3: Añadir soporte Chromecast**

1. Detecta Chromecast con `cast-sender` SDK.
2. En `player.open()`, si Chromecast activo:
   ```javascript
   const session = cast.framework.CastContext.getInstance().getCurrentSession();
   const mediaRequest = new chrome.cast.media.MediaRequest(mediaInfo);
   session.loadMedia(mediaRequest);
   ```

---

## 📋 Checklist para producción

- [ ] Reemplazar MockProvider con tu API real.
- [ ] Ajustar estilos para tu marca (colores, fuentes).
- [ ] Testear en TV real (Samsung, LG, Android TV).
- [ ] Optimizar imágenes (usar CDN, lazy-load).
- [ ] Añadir tracking (Google Analytics).
- [ ] Implementar login si requiere autenticación.
- [ ] Crear APK para Android TV (ver ANDROID_TV_GUIDE.md).
- [ ] Setup HTTPS en servidor (requerido para algunas Smart TVs).
- [ ] Testing de navegación con mandos reales.

---

**Fin de ARCHITECTURE.md**
