# 📺 TV Center — Media Launcher para Smart TV

**Aplicación web tipo Netflix** diseñada para ejecutarse en navegadores Smart TV, Android TV, y escritorio. Arquitectura modular, sin dependencias pesadas (vanilla JS), preparada para empaquetar como app nativa.

---

## ⚡ Inicio rápido

### **Ejecutar en desarrollo (modo servidor)**

```bash
# Terminal en la carpeta TV APP
python -m http.server 8080

# O con Node.js:
npx http-server . -p 8080
```

Luego abre en el navegador:
```
http://localhost:8080
```

### **Pruebas básicas**
- **Flechas izquierda/derecha** = navega entre carátulas
- **Flechas arriba/abajo** = navega entre filas
- **Enter** = abre reproductor
- **En reproductor:**
  - **Espacio** = play/pause
  - **Flechas izq/derecha** = -10s/+10s
  - **Escape** = cerrar

---

## 📁 Estructura del proyecto

```
TV APP/
├── index.html                    # Entrypoint raíz
├── README.md                     # Este archivo
├── ARCHITECTURE.md               # Documentación técnica detallada
├── ANDROID_TV_GUIDE.md          # Guía de empaquetado
│
└── src/
    ├── index.html                # Shell HTML (carga app.js)
    ├── app.js                    # Orquestador (inicializa Navigation + Player + Home)
    │
    ├── styles/
    │   └── main.css              # Estilos TV-ready (fuentes grandes, contraste alto)
    │
    ├── components/
    │   ├── navigation.js         # Gestor de foco global (ÚNICO para toda la app)
    │   ├── card.js               # Componente carátula (imagen + título)
    │   └── row.js                # Componente fila (N carátulas)
    │
    ├── pages/
    │   └── home.js               # Página Home (monta filas del provider)
    │
    ├── player/
    │   └── player.js             # Reproductor global (video + controles + resume)
    │
    ├── providers/
    │   └── mockProvider.js       # Proveedor mock (datos de ejemplo)
    │
    ├── services/
    │   └── storage.js            # Servicio localStorage (resume, favoritos, volumen)
    │
    ├── utils/
    │   └── (helpers si los necesitas)
    │
    ├── config/
    │   └── (configuración de app si la necesitas)
    │
    └── _legacy/
        └── tv-legacy.js          # Archivo original (JS/tv.js archivado para referencia)
```

---

## 🔄 Flujo de datos (cómo funciona)

### **Inicialización (app.js)**
1. Se crea instancia global `Navigation` (gestor de foco único).
2. Se crea instancia global `Player` (reproductor único con `<video>`).
3. Se monta componente `Home` y se inyecta el `Navigation`.
4. `Home` carga filas del `MockProvider` y las renderiza.
5. `Navigation` detecta teclas y controla el foco entre carátulas.

### **Flujo Home → Player**
1. Usuario navega con flechas.
2. `Navigation` detecta `Enter` en una carátula (`.card`).
3. Se dispara `onAction('play', element)`.
4. `app.js` abre el `Player` con la URL del item.
5. `Player` carga el video, aplica resume point (localStorage), y auto-reproduce.

### **Persistencia**
- Resume point se guarda cada 5 segundos (timeupdate).
- Al recargar la página, `Player.open()` recupera el tiempo guardado.
- Se considera "válido" si fue visto en los últimos 30 días.

---

## 🛠️ Extender la app

### **Añadir un proveedor real (ej: Jellyfin)**

Crea `src/providers/jellyfinProvider.js`:

```javascript
export class JellyfinProvider {
  constructor(baseUrl, apiKey) {
    this.baseUrl = baseUrl;
    this.apiKey = apiKey;
  }

  async getHomeRows() {
    const items = await fetch(`${this.baseUrl}/Items?api_key=${this.apiKey}`)
      .then(r => r.json());
    return [
      { title: 'Mis películas', items: items.filter(i => i.Type === 'Movie') },
      { title: 'Mis series', items: items.filter(i => i.Type === 'Series') },
    ];
  }

  getItem(id) {
    return fetch(`${this.baseUrl}/Items/${id}?api_key=${this.apiKey}`)
      .then(r => r.json());
  }
}
```

Luego en `src/pages/home.js`:
```javascript
// Reemplaza MockProvider con JellyfinProvider
import JellyfinProvider from '../providers/jellyfinProvider.js';
const provider = new JellyfinProvider('http://tu-jellyfin.local:8096', 'tu-api-key');
const rows = await provider.getHomeRows();
```

### **Cambiar estilos para otra marca de TV**

Edita `src/styles/main.css`:  
- Variables CSS (`:root`) controlan colores y fuentes.
- Para WebOS (LG): aumenta padding y usa tipografía sans-serif gruesa.
- Para Tizen (Samsung): ajusta aspect ratios y prueba en emulador.

### **Añadir búsqueda**

Crea `src/pages/search.js` y añade a `Navigation` una acción `'search'` que mute `Home` y monte `Search`.

---

## 📦 Empaquetado

Ver [ANDROID_TV_GUIDE.md](ANDROID_TV_GUIDE.md) para:
- Android TV (APK con Android Studio).
- WebOS (LG Smart TV).
- Tizen (Samsung Smart TV).
- Navegador (self-hosted).

---

## ⚙️ Decisiones técnicas

| Aspecto | Decisión | Razón |
|--------|----------|-------|
| **Routing** | Manual (estado) | TVs no necesitan SPA complejas |
| **Navegación** | Gestor global único | Foco es crítico; evita conflictos |
| **Player** | Un solo `<video>` | Mejor rendimiento, menos bugs |
| **Persistencia** | localStorage | Suficiente para la mayoría; sin backend |
| **Framework** | Vanilla JS (ES6) | Sin dependencias; compatible con TVs antiguas |
| **CSS** | Flex/Grid | Responsive sin frameworks pesados |

---

## 🐛 Troubleshooting

**P: No veo contenido / la página carga en blanco**  
R: Abre F12 (DevTools) → Console. Busca errores de módulos. Asegúrate de que el servidor está corriendo (`http.server` o `http-server`).

**P: El reproductor no guarda el resume**  
R: localStorage está habilitado por defecto. Si usas Modo Privado/Incógnito, localStorage es volátil. Cambia a una ventana normal.

**P: Las flechas no responden**  
R: El navegador puede estar capturando las teclas. Presiona F11 (pantalla completa) y vuelve a intentar. Si es Android TV, usa el control remoto, no el teclado.

**P: Las imágenes tardan en cargar**  
R: Los placeholders (via.placeholder.com) son lentos. Reemplaza con URLs locales o CDN rápido (ej: Cloudinary).

---

## 📚 Documentación adicional

- [ARCHITECTURE.md](ARCHITECTURE.md) — Flujo técnico detallado, diagramas, comunicación entre componentes.
- [ANDROID_TV_GUIDE.md](ANDROID_TV_GUIDE.md) — Pasos para empaquetar como APK, configuración de SDK, build.

---

## 📝 Licencia & Autoría

Proyecto desarrollado como Media Center / Launcher **sin contenido alojado**.  
Todo el contenido se obtiene de URLs externas (providers, APIs, URLs del usuario).

---

**¿Preguntas?** Lee [ARCHITECTURE.md](ARCHITECTURE.md) para entender cómo cada componente se comunica.
