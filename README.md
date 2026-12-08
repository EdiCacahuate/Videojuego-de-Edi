# Ciudad Neón · proyecto Android

Juego 100 % sin conexión (three.js y fuente incluidos en `www/`), empaquetado con Capacitor.
Pantalla completa, horizontal, pantalla siempre encendida. Los guardados viven en el almacenamiento local de la app.

## Opción A · sin instalar nada (GitHub Actions)
1. Crea un repositorio en GitHub y sube **el contenido de esta carpeta** (que `.github/` quede en la raíz).
2. Pestaña **Actions → Compilar APK → Run workflow**.
3. Al terminar (~5 min) descarga `ciudad-neon-apk` y pasa `ciudad-neon.apk` al teléfono.
4. En el teléfono, permite «instalar apps desconocidas» para el gestor de archivos.

Para que las actualizaciones se instalen sobre la anterior sin perder partidas, genera una clave una vez
(`keytool -genkeypair -keystore ks.jks -alias ciudadneon -keyalg RSA -keysize 2048 -validity 10000`)
y guarda en Settings → Secrets: `KEYSTORE_B64` (`base64 -w0 ks.jks`) y `KEYSTORE_PASS`.

## Opción B · en tu PC (Android Studio)
`npm install` · `npx cap sync android` · `npx cap open android` → Build → Build APK(s).

## Actualizar el juego
`python3 update_game.py ciudad_neon_vX.html` convierte la nueva versión en `www/index.html` (sin conexión y minificada).
Después corre `npx cap sync android`, sube el cambio y vuelve a compilar.
