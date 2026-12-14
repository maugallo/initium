# Publicar una versión de Initium para Android

Esta guía cubre **solo Android**. Generamos un APK firmado con Expo Build (EAS) y lo adjuntamos a una release de GitHub. El APK se instala directamente y funciona sin Expo Go ni servidor de desarrollo.

Ejecutá los comandos desde la raíz del repositorio. Los ejemplos usan PowerShell.

## Generar otro APK de la misma versión

Si ya iniciaste sesión en Expo y solo necesitás recompilar la versión actual, ejecutá este comando.

```powershell
npx eas-cli@latest build --platform android --profile preview
```

El perfil `preview` de [eas.json](../eas.json) usa distribución interna y genera un `.apk`. Expo incrementa el código interno de Android en cada compilación. La versión visible se mantiene hasta que la cambies en [app.json](../app.json).

## Publicar una versión nueva

### 1. Preparar el proyecto

Usá Node.js 24, npm, Git y una cuenta de Expo con acceso al proyecto. En una copia recién clonada instalá las dependencias con `npm ci`. No hace falta instalar Android Studio para compilar en la nube.

```powershell
npx eas-cli@latest whoami
```

Si todavía no iniciaste sesión o aparece otra cuenta, ejecutá `npx eas-cli@latest login` y volvé a verificarla.

### 2. Elegir la versión

Partí de la última versión publicada. Por ejemplo, si la actual es `1.0.0`, elegí el siguiente número según el alcance de los cambios.

| Cambio | Versión de ejemplo | Etiqueta de Git |
| --- | --- | --- |
| Corrección de un error | `1.0.1` | `v1.0.1` |
| Funcionalidad nueva compatible | `1.1.0` | `v1.1.0` |
| Cambio incompatible | `2.0.0` | `v2.0.0` |

En este ejemplo vamos a publicar `1.1.0`. Reemplazá ese número por el que corresponda y mantené abierta la misma terminal para reutilizar las variables.

```powershell
$version = "1.1.0"
$tag = "v$version"
git status --short
git tag --list $tag
```

Revisá que los cambios de la versión estén en el repositorio y que la etiqueta esté libre. Si ya existe en GitHub, elegí otra versión.

1. En [app.json](../app.json), cambiá el valor de `expo.version` a `"1.1.0"`, sin la letra `v`.
2. Sincronizá `package.json` y `package-lock.json` con el siguiente comando. La opción `--no-git-tag-version` deja el commit y la etiqueta para los pasos siguientes.

```powershell
npm version $version --no-git-tag-version
git diff -- app.json package.json package-lock.json
```

El valor de `android.versionCode` lo administra Expo en forma remota mediante `cli.appVersionSource` y `preview.autoIncrement`. No hace falta editarlo a mano.

### 3. Verificar y guardar los cambios

```powershell
npx expo install --check
npx tsc --noEmit
node --test tests/progress.test.mjs
```

Corregí cualquier error antes de continuar. Revisá los cambios y guardá la versión.

```powershell
git add app.json package.json package-lock.json
git commit -m "chore(release): prepare $tag"
git status --short
$commit = git rev-parse HEAD
```

Comprobá que el árbol de trabajo esté limpio. Expo Build toma los archivos locales del proyecto. Guardamos el identificador del commit para etiquetar el mismo código que se compiló.

### 4. Compilar y probar el APK

```powershell
npx eas-cli@latest build --platform android --profile preview
```

1. Abrí el enlace de la compilación que muestra la terminal. Si cerraste la ventana, podés buscarla con `npx eas-cli@latest build:list --platform android --limit 5`.
2. Descargá el APK y renombralo siguiendo el formato `initium-v1.1.0.apk`.
3. Antes de actualizar el celular de prueba, exportá una copia desde **Ajustes → Copia de seguridad**. Instalá el APK sobre la versión anterior y verificá que se conserve el historial.
4. Abrí la app sin el servidor de desarrollo, registrá una serie y comprobá que puedas retomarla después de cerrar y volver a abrir la app.

Para que Android reconozca una actualización, mantené el identificador `com.maugallo.initium` y la misma clave de firma. Si Expo te ofrece generar una clave nueva para una app ya publicada, verificá la cuenta, el proyecto y las credenciales antes de continuar. Nunca subas la clave al repositorio.

### 5. Etiquetar el commit probado

Una vez que el APK esté verificado, subí el código y la etiqueta. El ejemplo supone que publicás desde `main`.

```powershell
git push origin main
git tag -a $tag $commit -m "Initium $tag"
git push origin $tag
```

Si tuviste que corregir el código y volver a compilar, actualizá `$commit` con el identificador del commit que produjo el APK final.

### 6. Publicar en GitHub Releases

1. Abrí [Releases](https://github.com/maugallo/initium/releases) y elegí **Draft a new release**.
2. Seleccioná la etiqueta que acabás de subir, por ejemplo `v1.1.0`.
3. Escribí el título `Initium v1.1.0` y resumí las novedades, las correcciones y cualquier precaución necesaria al actualizar.
4. Adjuntá el APK probado. Para una versión estable, dejá desmarcada la opción de prelanzamiento y marcala como la más reciente.
5. Publicá la release y comprobá que el APK aparezca en **Assets** desde el [enlace de descarga del README](https://github.com/maugallo/initium/releases/latest).

## Configuración inicial de Expo

El repositorio ya está vinculado al proyecto de Expo mediante `extra.eas.projectId` en `app.json` y ya incluye `eas.json`. Clonar el repositorio en otra computadora solo requiere instalar las dependencias e iniciar sesión con una cuenta autorizada.

Estos comandos quedan como referencia para configurar un proyecto nuevo que todavía no tenga vinculación ni perfiles de compilación.

```powershell
npx eas-cli@latest login
npx eas-cli@latest whoami
npx eas-cli@latest init
npx eas-cli@latest build:configure --platform android
```

En la primera compilación de una app nueva, Expo puede generar y administrar la clave de firma de Android. Conservá una copia privada de las credenciales.

## Referencias

- [Generar un APK con Expo Build](https://docs.expo.dev/build-reference/apk/)
- [Versiones y códigos de compilación en Expo](https://docs.expo.dev/build-reference/app-versions/)
- [Credenciales de firma](https://docs.expo.dev/app-signing/app-credentials/)
- [Publicar una versión en GitHub](https://docs.github.com/es/repositories/releasing-projects-on-github/managing-releases-in-a-repository)
