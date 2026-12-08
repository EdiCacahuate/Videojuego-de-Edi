# Ciudad Neón · proyecto Android

Juego 100 % sin conexión (three.js y fuente incluidos en `www/`), empaquetado con Capacitor.
Pantalla completa, horizontal, pantalla siempre encendida. Los guardados viven en el almacenamiento local de la app.

- Android 7.0 o superior (API 24). Compila contra API 36, la que pide Google Play.
- Sin anuncios, compras ni conexión obligatoria. Permisos: `INTERNET` (lo requiere el contenedor web; el juego no envía nada) y `VIBRATE`.
- Botón «atrás»: cierra el panel abierto → menú principal → minimiza.

## Opción A · sin instalar nada (GitHub Actions)
1. Crea un repositorio en GitHub y sube **el contenido de esta carpeta** (que `.github/` quede en la raíz).
2. Pestaña **Actions → Compilar APK → Run workflow**.
3. Al terminar (~5 min) descarga `ciudad-neon-apk` y pasa `ciudad-neon.apk` al teléfono.
   Si configuraste tu clave, también sale `ciudad-neon-play-aab` (el archivo que se sube a Play Console).
4. En el teléfono, permite «instalar apps desconocidas» para el gestor de archivos.

Para que las actualizaciones se instalen sobre la anterior sin perder partidas, genera una clave una vez
(`keytool -genkeypair -keystore ks.jks -alias ciudadneon -keyalg RSA -keysize 2048 -validity 10000`)
y guarda en Settings → Secrets: `KEYSTORE_B64` (`base64 -w0 ks.jks`) y `KEYSTORE_PASS`.

## Opción B · en tu PC (Android Studio)
Necesita Node 22, JDK 21 y Android Studio con SDK 36.
`npm install` · `npx cap sync android` · `npx cap open android` → Build → Build APK(s).

## Antes de publicar en Google Play
- [ ] Clave propia en los secretos del repositorio (y una copia de `ks.jks` guardada fuera de GitHub).
- [ ] Probar el APK en un teléfono real: arranque, botón atrás, llamada o cambio de app, notch, 15 min seguidos.
- [ ] Icono, capturas, descripción, clasificación de contenido y formulario de seguridad de datos (no se recopila nada).
- [ ] Política de privacidad publicada en una URL.
- [ ] Subir la versión en `package.json` en cada publicación (el número interno sube solo).

## Actualizar el juego
Edita los archivos de `www/` (ver [ARQUITECTURA.md](ARQUITECTURA.md); para tus modelos de Blender, [MODELOS.md](MODELOS.md)), corre `npx cap sync android`, sube el cambio y vuelve a compilar.

`update_game.py` era para importar la versión de un solo HTML; ahora se detiene para no sobrescribir la estructura modular.
