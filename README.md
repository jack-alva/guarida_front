# RepuestoFront

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 21.2.19.

## Ejecutar y probar el sistema completo

### Requisitos

- Node.js y npm.
- Docker Desktop iniciado.
- Maven y Java 17 si se quiere compilar el backend directamente en el equipo. Docker compila el backend con Java 17 aunque el Java local sea otra versión.

### 1. Iniciar base de datos y backend

Desde una terminal, entra a la carpeta `RepuestoBack` y ejecuta:

```bash
docker compose up -d --build
docker compose ps
```

Compose publica Spring Boot en `http://localhost:8080` y MySQL en el puerto local `3307` (el contenedor usa `3306`). El backend se conecta a MySQL por la red interna de Docker. Espera a que MySQL aparezca como `healthy` y el backend como `Up`.

Para revisar los registros mientras inicia:

```bash
docker compose logs -f backend
```

### 2. Iniciar Angular

Desde otra terminal, entra a la carpeta `RepuestoFront` y ejecuta:

```bash
npm install
npm start
```

Abre `http://localhost:4200`. La página de comprobación está en `http://localhost:4200/test-conexion`; pulsa **Probar conexión**. El resultado esperado indica `api: conectada` y `baseDatos: conectada`.

### 3. Probar registro e inicio de sesión

Usa el formulario de registro en la web y luego inicia sesión con el mismo correo y contraseña. También se pueden probar los endpoints directamente. En PowerShell:

```powershell
$correo = "prueba+$([guid]::NewGuid().ToString('N').Substring(0, 8))@ejemplo.test"
$registro = @{
  nombre = 'Prueba'
  apellido = 'Desarrollo'
  correo = $correo
  password = 'Prueba1234'
} | ConvertTo-Json

$respuestaRegistro = Invoke-RestMethod `
  -Uri 'http://localhost:8080/api/auth/register' `
  -Method Post -ContentType 'application/json' -Body $registro

$login = @{ correo = $correo; password = 'Prueba1234' } | ConvertTo-Json
$respuestaLogin = Invoke-RestMethod `
  -Uri 'http://localhost:8080/api/auth/login' `
  -Method Post -ContentType 'application/json' -Body $login

$respuestaLogin | Select-Object correo, roles, tipo
```

Las respuestas deben incluir un token y el rol `CLIENTE`. El correo de ejemplo debe ser único; el comando crea uno nuevo en cada ejecución.

### 4. Detener los servicios

Desde `RepuestoBack`:

```bash
docker compose down
```

Este comando detiene y elimina los contenedores de la aplicación; el volumen de MySQL se conserva para la siguiente ejecución.


## Antes de empezar instalar esto
Node.js

Las dependencias con:
```bash
npm install
```

Si se instala otra versión de Angular CLI, instalar la 21 con este comando en terminal: 
```bash
npm install -g @angular/cli@21
```

## Se ejecuta con 

```bash
ng serve
```



## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.



