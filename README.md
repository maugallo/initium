<p align="center">
  <img src="assets/brand/initium.svg" width="56" alt="">
</p>

# Initium

Initium es una app para Android que te acompaña durante las **12 semanas de Min-Max de Jeff Nippard**, con cuatro entrenamientos por semana. Te muestra qué día te toca, cuánto levantaste la última vez y qué series te quedan. Funciona sin conexión y sin crear una cuenta.

[Descargar la última versión para Android](https://github.com/maugallo/initium/releases/latest) · [Ver todas las versiones](https://github.com/maugallo/initium/releases)

## Instalación en Android

1. Abrí la última versión desde tu celular y descargá el archivo `.apk` de la sección **Assets**.
2. Abrí el archivo y tocá **Instalar**. Si Android te pide permiso, autorizá la instalación para la app con la que abriste el APK.
3. Abrí **Initium** y tocá **Empezar entrenamiento**. La app instalada funciona sin Expo Go y sin tener la computadora encendida.

Para actualizar, instalá el nuevo APK sobre la versión anterior. Te recomendamos exportar una copia de seguridad antes de actualizar o cambiar de celular.

## Durante el entrenamiento

- **Inicio** muestra la semana actual y el próximo entrenamiento. Si cerrás la app, podés retomar la sesión desde la última serie guardada.
- **Programa** te permite recorrer las 12 semanas y consultar los ejercicios, las repeticiones y el RIR de cada serie.
- **Historial** reúne las sesiones por fecha y las cargas por ejercicio. Cada variante conserva sus propios registros.

Al abrir un ejercicio, podés desplegar el calentamiento para calcular los kilos de cada serie según tu peso de trabajo. Después, anotá los kilos y las repeticiones de cada serie efectiva y confirmá con la tilde. **Si usás dos mancuernas de 20 kg, anotá 20 kg.**

Si una máquina está ocupada, podés pasar a otro ejercicio o elegir una alternativa en **Cambiar**. Usá **Solo hoy** para probarla una vez o **Desde ahora** para repetirla en las siguientes sesiones. También podés guardar notas, ajustar el descanso y consultar el glosario. Los videos de YouTube requieren conexión.

Si te salteaste un día, podés recuperarlo desde **Programa** o **Historial**. Abrí la sesión marcada como **Omitido** y tocá **Deshacer omisión**.

## Tus datos

El progreso se guarda en el dispositivo. En **Ajustes → Copia de seguridad**, elegí **Exportar** para guardar un archivo JSON con las sesiones, las notas, las variantes y los ajustes. El archivo está sin cifrar, así que guardalo en una carpeta privada fuera de la app.

Para cambiar de celular o pasar de Expo Go al APK, exportá la copia desde la instalación anterior y usá **Importar** en la nueva. Al confirmar, la copia reemplaza los datos locales.

## Desarrollo

El proyecto usa React Native, Expo SDK 58, Expo Router, TypeScript, NativeWind y AsyncStorage. Para trabajar con el código, usá Node.js 24 y npm.

```sh
git clone https://github.com/maugallo/initium.git
cd initium
npm ci
npx expo start
```

Escaneá el QR desde Expo Go en Android con el celular y la computadora en la misma red.

```sh
node --test tests/progress.test.mjs
npx tsc --noEmit
```

- [Cómo generar el APK y publicar una versión](docs/DEPLOY.md)
- [Licencia del repositorio](LICENSE)

Initium es un proyecto independiente, sin afiliación oficial con Jeff Nippard.
