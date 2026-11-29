# Base de Asesores

Página web (HTML + JavaScript puro) que usa **Firebase** (gratis) como base de datos e inicio de sesión, y **GitHub Pages** (gratis) como hosting.

## Archivos
- `index.html`: la página completa.
- `claude-shim.js`: conecta la página con Firebase (base de datos, inicio de sesión con Google, descargas).
- `config.js`: tu configuración de Firebase y las listas de correos autorizados. **Es el único archivo que editas.**
- `firestore.rules`: reglas de seguridad que se pegan en Firebase.
- `datos-iniciales.json`: respaldo con tus datos actuales para restaurarlos en la página nueva.

## Pasos

### A. Crear el proyecto en Firebase (5 min)
1. Entra a https://console.firebase.google.com con tu cuenta de Google y pulsa **Crear un proyecto**. Desactiva Google Analytics.
2. En el proyecto: **Compilación > Firestore Database > Crear base de datos**. Elige una ubicación (por ejemplo `southamerica-east1`) y el modo **producción**.
3. **Compilación > Authentication > Comenzar > Google > Habilitar**. Pon tu correo como correo de asistencia y guarda.
4. **Configuración del proyecto (engranaje) > General > Tus apps > </> (Web)**. Ponle un nombre, no marques Hosting y registra la app. Copia el bloque `firebaseConfig`.
5. Abre `config.js` y pega esos valores. En `APP_ADMINS` pon tu correo de Google.
6. En **Firestore > Reglas**, borra lo que hay, pega el contenido de `firestore.rules` (cambiando los correos por los tuyos) y pulsa **Publicar**.

### B. Subir a GitHub y publicar (5 min)
1. En https://github.com crea una cuenta o entra. Pulsa **New repository**, nombre `base-asesores`, **Public**, sin README, y **Create repository**.
2. Pulsa **uploading an existing file**, arrastra TODOS los archivos de esta carpeta (menos `datos-iniciales.json` si no quieres que tus datos queden públicos) y pulsa **Commit changes**.
3. Ve a **Settings > Pages**. En *Source* elige **Deploy from a branch**, rama **main**, carpeta **/ (root)** y **Save**.
4. En 1 a 2 minutos tu página estará en `https://TU-USUARIO.github.io/base-asesores/`.

### C. Autorizar el dominio en Firebase
1. En Firebase: **Authentication > Configuración > Dominios autorizados > Agregar dominio**.
2. Escribe `TU-USUARIO.github.io` (solo el dominio, sin `/base-asesores`).

### D. Cargar tus datos
1. Abre tu página y entra con Google.
2. Pulsa **Respaldo local > Elegir archivo de respaldo…** y elige `datos-iniciales.json`, o el respaldo más reciente que descargaste.
3. Confirma. Los datos quedan guardados en Firebase.

### E. Compartir con tus amigos
1. Agrega sus correos de Google en `config.js` (`APP_EDITORS` para que editen, `APP_VIEWERS` para solo ver) **y** en `firestore.rules`.
2. Publica de nuevo las reglas en Firebase y sube `config.js` a GitHub (**Add file > Upload files**).
3. Pásales el enlace de GitHub Pages.

## Notas
- La seguridad la dan las **reglas de Firestore**, no `config.js`. Las claves de `firebaseConfig` no son secretas.
- Los correos en `config.js` serán visibles si el repositorio es público.
- Plan gratis de Firebase (Spark): 1 GiB de datos y 50.000 lecturas / 20.000 escrituras por día.
- Haz respaldos con **Respaldo local** de vez en cuando.
