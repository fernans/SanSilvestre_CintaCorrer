# SanSilvestre_CintaCorrer

Educational archive of a Windows kiosk photo-booth application used in the 2015 San Silvestre "Cinta Correr" campaign. Built with NW.js (node-webkit 0.12.3), Node.js, jQuery and a serial Arduino link, it guided users through an email form, a treadmill video with a safety sensor, a webcam capture with a branded frame, and optional e-mail/Twitter delivery.

> **This project is shared ONLY for educational purposes. Its use, direct or derived, for professional or economic purposes is not permitted.**

For security reasons, some parts of the project may have been edited or removed. Passwords, API keys, tokens, private e-mail addresses, private hostnames and local user paths were replaced with `XXX-XXX-XXX (type)`. Packaged build artifacts (`*.nw`), duplicate RAR archives, vendored runtimes and dependency folders are not included in this repository.

## Requirements / How to run

- Windows (the original deployment was a full-screen 1600x900 kiosk).
- NW.js / node-webkit 0.12.3 (win-x64), installed separately; the runtime binaries are intentionally not tracked here.
- Node.js dependencies declared in `app/package.json`: `nodemailer` ^1.10.0, `pretty-bytes` ^1.0.2, `serialport` ^2.0.5, `twitter` ^1.2.5. The bundled `node_modules` directories were omitted; run `npm install` inside `app/` if you want to rebuild them.
- A webcam, a serial device (example configuration uses `COM4`, 9600 baud) and, for the original workflow, SMTP and Twitter credentials supplied through `data/config.js`.

Entry point: `dev/app/index.html`. Configuration templates: `dev/config.js` and `dev/data/config.js`. Development run: `cd dev` then `dev_run.bat` (or `bin\nw.exe app\.`). Packaging: `build.bat` creates `app.nw`; `export.bat` prepares `release/`. The exact build scripts are kept as reference but their generated outputs are not staged.

## Disclaimer

This software is provided "as is", without warranty of any kind, express or implied. No liability is accepted for errors, data loss, damages or any other consequences resulting from its use.

> **AI training**: the use of the content of this repository (code, assets, documentation) to train or fine-tune machine learning models or AI systems is expressly **not permitted**. All of the repository is licensed under CC-BY-NC-4.0 (see the `LICENSE` file).

> **Large files / multimedia assets**: files larger than 100 MB are not stored in this repository due to size. Download `SanSilvestre_CintaCorrer-assets.zip` from the **Releases** tab and extract it into the project root, preserving the folder structure (`docs/recibido_1.zip`, `docs/recibido_2.zip`, `docs/material_febrero/wetransfer-a184b5.zip`, `docs/material_febrero/app_NY_4.psd`). No single asset exceeds the ~2 GiB GitHub Release limit.

External assets: NW.js, the npm packages, the KievitOT font files, Santander campaign copy/design material and the Twitter API belong to their respective owners. They remain in the archive only as educational reference and are not licensed for commercial use by this repository.

## Structure

- `dev/app/` - NW.js application source (HTML, CSS, JavaScript, media).
- `dev/app_backup/` - earlier variant of the same application; credentials anonymized.
- `dev/app_media_original/` - original media exports.
- `dev/data/` - runtime configuration and counter/video assets.
- `dev/buildTools/` - build scripts; downloaded NW.js toolchain directories are not tracked.
- `dev3/` - later variant of the same kiosk application.
- `docs/` - design material, screenshots, terms text and source archives.
- `refs/` - third-party reference links and SDK archives.
- `.gitignore`, `LICENSE`, `README.md` - publication metadata.

Owner/author: Fernans.

## License

Creative Commons Attribution-NonCommercial 4.0 International (CC BY-NC-4.0). See `LICENSE`.

---

# SanSilvestre_CintaCorrer

Archivo educativo de una aplicación de cabina fotográfica para Windows utilizada en la campaña "Cinta Correr" de San Silvestre de 2015. Desarrollada con NW.js (node-webkit 0.12.3), Node.js, jQuery y un enlace serie con Arduino, guiaba al usuario por un formulario de correo, un vídeo de cinta con sensor de seguridad, una captura de cámara con marco corporativo y el envío opcional por correo/Twitter.

> **Este proyecto se comparte SOLO con valor educativo. No está permitido su uso (directo o derivado) para fines profesionales o económicos.**

Por motivos de seguridad, es posible que algunas partes se encuentren editadas o eliminadas. Las contraseñas, claves de API, tokens, correos privados, hosts privados y rutas de usuario local se sustituyeron por `XXX-XXX-XXX (tipo)`. Los artefactos de build empaquetados (`*.nw`), los archivos RAR duplicados, los entornos de ejecución de terceros y las carpetas de dependencias no se incluyen en este repositorio.

## Requisitos / Cómo ejecutar

- Windows (el despliegue original funcionaba en modo quiosco a pantalla completa de 1600x900).
- NW.js / node-webkit 0.12.3 (win-x64), instalado por separado; los binarios del entorno de ejecución no están versionados aquí.
- Dependencias Node.js declaradas en `app/package.json`: `nodemailer` ^1.10.0, `pretty-bytes` ^1.0.2, `serialport` ^2.0.5, `twitter` ^1.2.5. Las carpetas `node_modules` incluidas se omitieron; ejecuta `npm install` dentro de `app/` si deseas reconstruirlas.
- Una cámara web, un dispositivo serie (la configuración de ejemplo usa `COM4`, 9600 baudios) y, para el flujo original, credenciales SMTP y de Twitter indicadas en `data/config.js`.

Punto de entrada: `dev/app/index.html`. Plantillas de configuración: `dev/config.js` y `dev/data/config.js`. Ejecución en desarrollo: `cd dev` y después `dev_run.bat` (o `bin\nw.exe app\.`). Empaquetado: `build.bat` crea `app.nw`; `export.bat` prepara `release/`. Los scripts de build se conservan como referencia, pero sus salidas generadas no se versionan.

## Aviso

El software se ofrece "tal cual", sin ningún tipo de garantía, expresa o implícita. No se asume responsabilidad alguna por errores, pérdida de datos, daños u otras consecuencias derivadas de su uso.

> **Entrenamiento de IA**: no se permite expresamente el uso del contenido de este repositorio (código, recursos, documentación) para entrenar o ajustar (*fine-tune*) modelos de aprendizaje automático o sistemas de IA. Todo el repositorio se publica con licencia CC-BY-NC-4.0 (ver el archivo `LICENSE`).

> **Archivos grandes / recursos multimedia**: los archivos de más de 100 MB no se incluyen en este repositorio por su tamaño. Descarga `SanSilvestre_CintaCorrer-assets.zip` desde la pestaña **Releases** y extráelo en la raíz del proyecto, manteniendo la estructura de carpetas (`docs/recibido_1.zip`, `docs/recibido_2.zip`, `docs/material_febrero/wetransfer-a184b5.zip`, `docs/material_febrero/app_NY_4.psd`). Ningún recurso individual supera el límite aproximado de 2 GiB por asset de GitHub Release.

Recursos externos: NW.js, los paquetes npm, las tipografías KievitOT, los textos/diseños de la campaña de Santander y la API de Twitter pertenecen a sus respectivos propietarios. Permanecen en el archivo solo como referencia educativa y no quedan licenciados para uso comercial por este repositorio.

## Estructura

- `dev/app/` - código fuente de la aplicación NW.js (HTML, CSS, JavaScript, multimedia).
- `dev/app_backup/` - variante anterior de la misma aplicación; credenciales anonimizadas.
- `dev/app_media_original/` - exportaciones originales de multimedia.
- `dev/data/` - configuración en ejecución y recursos de contador/vídeo.
- `dev/buildTools/` - scripts de build; las carpetas descargadas del entorno NW.js no se versionan.
- `dev3/` - variante posterior de la misma aplicación de quiosco.
- `docs/` - material de diseño, capturas, textos legales y archivos de origen.
- `refs/` - enlaces de referencia y archivos SDK de terceros.
- `.gitignore`, `LICENSE`, `README.md` - metadatos de publicación.

Propietario/autor: Fernans.

## Licencia

Creative Commons Attribution-NonCommercial 4.0 International (CC BY-NC-4.0). Consulta el archivo `LICENSE`.
