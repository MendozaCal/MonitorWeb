# Base de Asesores

Página web (HTML + JavaScript) con **Firebase** (gratis) como base de datos y **GitHub Pages** (gratis) como hosting.
Inicio de sesión con **usuario y contraseña** (sin Gmail). Cada modificación queda registrada con el nombre de quien la hizo (columna MODIFICADO).

## Archivos
- `index.html`: la página.
- `claude-shim.js`: conexión con Firebase (usuarios, base de datos, descargas).
- `config.js`: tu configuración de Firebase (ya incluye tu proyecto).
- `firestore.rules`: reglas de seguridad que se pegan en Firebase.
- `datos-iniciales.json`: respaldo con tus datos para restaurar.

## Pasos (una sola vez)
1. **Firebase > Compilación > Authentication > Método de acceso > Correo electrónico/contraseña > Habilitar** (solo el primer interruptor) > Guardar.
2. **Authentication > Usuarios > Agregar usuario**: correo `admin@baseweb.local` y la contraseña que quieras (mín. 6). Es tu cuenta de administrador.
3. **Firestore Database > Reglas**: borra todo, pega el contenido de `firestore.rules` y pulsa **Publicar**.
4. En GitHub (repositorio) sube y reemplaza `index.html`, `claude-shim.js`, `config.js` (**Add file > Upload files > Commit changes**). Espera 1-2 min.
5. Abre la página (Ctrl+F5) y entra con usuario `admin` y esa contraseña.
6. **Respaldo local > Elegir archivo de respaldo…** y elige `datos-iniciales.json` (o tu respaldo más reciente).

## Crear usuarios
Botón **Usuarios** (solo administradores): escribe usuario (sin espacios), nombre, contraseña y rol, y pulsa **Crear**. Entrega usuario y contraseña a la persona; ella puede cambiarla en **Mi cuenta**.
- **Administrador**: todo (estructura, columnas, hojas, Asesores, usuarios).
- **Editor**: edita datos de las hojas.
- **Solo lectura**: solo ve.
- **Desactivado**: ya no puede entrar. Si alguien olvida su contraseña, desactívalo y crea otro usuario.

## Notas
- La seguridad la dan las reglas de Firestore. Las claves de `firebaseConfig` no son secretas.
- Ya no necesitas el proveedor Google ni dominios autorizados.
- Plan gratis (Spark): 1 GiB y 50.000 lecturas / 20.000 escrituras por día.
- Haz respaldos con **Respaldo local** de vez en cuando.
