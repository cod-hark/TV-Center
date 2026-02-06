# 🎬 ANDROID_TV_GUIDE.md — Empaquetado para Smart TV

**Guía completa para convertir TV Center web en apps nativas para Android TV, WebOS, Tizen y navegador Smart TV.**

---

## 📱 Opciones de empaquetado

| Plataforma | Método | Complejidad | Alcance |
|-----------|--------|------------|---------|
| **Android TV** | WebView app (Java/Kotlin) | Media | 30% mercado |
| **WebOS (LG)** | SDK LG + NPM | Alta | 20% mercado |
| **Tizen (Samsung)** | Samsung Tizen Studio | Alta | 15% mercado |
| **Navegador Smart TV** | Self-hosted HTTP + bookmarks | Baja | 30% mercado |

---

## 🎯 Opción 1: Android TV WebView App (Recomendado para empezar)

### **Requisitos**
- Android Studio (descarga desde [developer.android.com](https://developer.android.com/studio))
- JDK 11+
- SDK API 29+ (Android 10)
- Una app de ejemplo como base

### **Paso 1: Crear proyecto en Android Studio**

1. Abre Android Studio → "New Project"
2. Selecciona "Empty Activity" (API 29 mínimo)
3. Nombre: `TVCenterApp`
4. Package: `com.tuempresa.tvcenter`
5. Finish

### **Paso 2: Configurar WebView**

Edita `app/src/main/java/com/tuempresa/tvcenter/MainActivity.java`:

```java
import android.webkit.WebView;
import android.webkit.WebViewClient;
import androidx.appcompat.app.AppCompatActivity;
import android.os.Bundle;

public class MainActivity extends AppCompatActivity {
    private WebView webView;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        webView = findViewById(R.id.webview);
        
        // Habilita JavaScript
        webView.getSettings().setJavaScriptEnabled(true);
        webView.getSettings().setDomStorageEnabled(true);
        webView.getSettings().setMediaPlaybackRequiresUserGesture(false);
        
        // Configura cliente
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageStarted(WebView view, String url, android.graphics.Bitmap favicon) {
                super.onPageStarted(view, url, favicon);
                // Opcional: mostrar loading
            }
        });
        
        // Carga tu app web (local o remota)
        webView.loadUrl("file:///android_asset/index.html");  // Local
        // O remota:
        // webView.loadUrl("http://tu-servidor.com/tvcenter");
    }
}
```

### **Paso 3: Layout XML**

Edita `app/src/main/res/layout/activity_main.xml`:

```xml
<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:orientation="vertical">

    <WebView
        android:id="@+id/webview"
        android:layout_width="match_parent"
        android:layout_height="match_parent" />

</LinearLayout>
```

### **Paso 4: Permisos**

Edita `app/src/main/AndroidManifest.xml`:

```xml
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.tuempresa.tvcenter">

    <!-- Internet es requerido -->
    <uses-permission android:name="android.permission.INTERNET" />

    <!-- Opcional: si usas recursos locales -->
    <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />

    <!-- Android TV específico -->
    <uses-feature android:name="android.hardware.touchscreen" android:required="false" />

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:theme="@style/Theme.TVCenterApp">

        <activity android:name=".MainActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
                <!-- Para Android TV -->
                <category android:name="android.intent.category.LEANBACK_LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
```

### **Paso 5: Copiar archivos web**

1. Copia tu carpeta `src/` a `app/src/main/assets/`
2. Estructura resultante:
   ```
   app/
   └── src/
       ├── main/
       │   ├── assets/
       │   │   └── src/        ← Tu app aquí
       │   │       ├── index.html
       │   │       ├── app.js
       │   │       ├── styles/
       │   │       ├── components/
       │   │       └── ...
       │   ├── java/
       │   │   └── com/tuempresa/tvcenter/
       │   │       └── MainActivity.java
       │   └── res/
       │       └── layout/
       │           └── activity_main.xml
   ```

3. En `MainActivity.java`, carga:
   ```java
   webView.loadUrl("file:///android_asset/src/index.html");
   ```

### **Paso 6: Build & Sign**

1. **Debug (desarrollo):**
   ```bash
   # Terminal en raíz del proyecto
   ./gradlew assembleDebug
   ```
   APK resultante: `app/build/outputs/apk/debug/app-debug.apk`

2. **Release (producción):**
   ```bash
   ./gradlew bundleRelease
   ```
   Bundle resultante: `app/build/outputs/bundle/release/app-release.aab`
   
   Luego firma y sube a Google Play.

### **Paso 7: Instalar en TV**

**Si tienes Android TV en tu casa:**
```bash
# Conecta Android TV vía ADB
adb connect 192.168.1.100:5555

# Instala APK
adb install -r app/build/outputs/apk/debug/app-debug.apk

# Ejecuta
adb shell am start -n com.tuempresa.tvcenter/.MainActivity
```

**Si usas emulador:**
- Android Studio → Tools → AVD Manager
- Crea device virtual con API 29+
- Run → app-debug.apk

---

## 🍎 Opción 2: WebOS (LG Smart TV)

### **Requisitos**
- LG WebOS SDK (descargar desde [webostv.developer.lge.com](https://webostv.developer.lge.com))
- Node.js

### **Pasos rápidos**

1. **Crear proyecto:**
   ```bash
   npm install -g @webos-tools/cli
   webos-cli create MyTVApp
   cd MyTVApp
   ```

2. **Copiar archivos:**
   ```bash
   cp -r ../TV\ APP/src ./webroot/
   ```

3. **Editar appinfo.json:**
   ```json
   {
     "id": "com.tuempresa.tvcenter",
     "version": "1.0.0",
     "vendor": "Tu Empresa",
     "type": "web",
     "main": "index.html",
     "title": "TV Center"
   }
   ```

4. **Build & Deploy:**
   ```bash
   webos-cli build
   webos-cli install --device 192.168.1.100 MyTVApp
   ```

---

## 🟦 Opción 3: Tizen (Samsung Smart TV)

### **Requisitos**
- Tizen Studio (descargar desde [developer.tizen.org](https://developer.tizen.org))

### **Pasos rápidos**

1. **Crear proyecto:**
   - Tizen Studio → File → New → Tizen Project
   - Template: Web Application
   - Name: TVCenter

2. **Copiar archivos:**
   - Copia contenido de `TV APP/src/` a la carpeta del proyecto

3. **Editar config.xml:**
   ```xml
   <?xml version="1.0" encoding="UTF-8"?>
   <widget id="http://yourdomain/tvcenter" version="1.0">
     <name>TV Center</name>
     <description>Media launcher para Samsung Smart TV</description>
     <access origin="*" />
   </widget>
   ```

4. **Build & Deploy:**
   - Right-click proyecto → Build
   - Conecta TV Samsung
   - Right-click → Run As → Tizen Application

---

## 🌐 Opción 4: Self-hosted (Navegador Smart TV + Bookmarks)

**Más simple, sin empaquetado:**

### **1. Servir tu app en HTTPS**

```bash
# Opción A: Servidor Python con SSL (desarrollo)
python3 -m http.server --cert cert.pem --certfile cert.pem 8443

# Opción B: Servidor Nginx en producción
# (Ver documentación Nginx)
```

### **2. Crear certificado auto-firmado**

```bash
openssl req -x509 -newkey rsa:2048 -keyout key.pem -out cert.pem -days 365
```

### **3. Añadir a Bookmarks en TV**

Muchas Smart TVs permiten agregar bookmarks:
- Abre navegador Smart TV
- URL: `https://tu-servidor.com:8443`
- Marca como favorito

### **4. Gestionar desde TV**

```javascript
// Tu app puede guardar preferencias en localStorage
// El navegador TV las retiene entre sesiones
StorageService.setLastSection('home');
StorageService.setVolume(80);
```

---

## 🔧 Optimizaciones para TV

### **1. Remote Control / Gamepad**

Tu app ya detecta y mapea mandos:

```javascript
// En src/components/navigation.js (ya hace esto)
document.addEventListener('keydown', (e) => {
  // Teclas de navegación estándar
  if(e.key === 'ArrowUp') moveVertical(-1);
  if(e.key === 'ArrowDown') moveVertical(1);
  // ...
});

// Algunos mandos antiguos generan eventos CustomEvent
window.addEventListener('keybinding', (e) => {
  // Mapeo de botones Samsung Tizen, LG WebOS, etc.
});
```

### **2. Resoluciones altas**

TVs 4K/8K requieren:
```css
/* Ajusta en src/styles/main.css */
@media (min-width: 3840px) {  /* 4K */
  .card { width: 400px; height: 225px; }
  .row-title { font-size: 48px; }
}
```

### **3. Performance**

- Lazy-load imágenes: `<img loading="lazy" />`
- Precarga de videos: `<video preload="metadata" />`
- Caché agresivo: `Cache-Control: max-age=31536000`

### **4. Sleep/Resume**

TVs pueden entrar en reposo. Maneja:

```javascript
document.addEventListener('visibilitychange', () => {
  if(document.hidden) {
    // TV en standby
    player.pause();
  } else {
    // TV despierta
    console.log('TV woken up');
  }
});
```

---

## 📋 Recomendaciones finales

### **Para MVP (launch rápido):**
- Opción 4 (Self-hosted) es + simple
- Sirve desde tu servidor, usuarios acceden vía navegador
- Soporta Android TV, WebOS, Tizen, Navegadores

### **Para escala (distribuir en tiendas):**
- Opción 1 (Android TV APK) → Google Play
- Opción 2 (WebOS) → LG App Store
- Opción 3 (Tizen) → Samsung Smart TV Store

### **Para máxima compatibilidad:**
- Combinación:
  - Self-hosted (navegador de cualquier TV)
  - + APK Android TV
  - + WebOS si tienes partners LG
  - + Tizen si tienes partners Samsung

---

## 🆘 Troubleshooting

**P: Mi Android TV no ve la app**  
R: Comprueba que AndroidManifest.xml incluye `android.intent.category.LEANBACK_LAUNCHER`. Testea en emulador primero.

**P: WebView carga local pero no responde a teclado**  
R: El WebView captura algunas teclas. Implementa `AndroidKeyEvent` listener custom si lo necesitas.

**P: Video no funciona en TV real**  
R: Algunos TVs no soportan ciertos códecs. Usa H.264 + AAC (máxima compatibilidad). Testea con múltiples formatos.

**P: App lenta en TV antigua**  
R: Reduce animaciones CSS, usa `will-change: transform` solo donde necesites, optimiza imágenes.

---

## 📚 Referencias

- [Android TV Docs](https://developer.android.com/training/tv)
- [LG WebOS SDK](https://webostv.developer.lge.com)
- [Samsung Tizen TV SDK](https://developer.tizen.org/develop/tizen-studio)
- [MDN Web APIs (Video, Storage)](https://developer.mozilla.org/en-US/docs/Web)

---

**Fin de ANDROID_TV_GUIDE.md**
