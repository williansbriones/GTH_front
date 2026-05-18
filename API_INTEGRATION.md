# GHT API — Guía de Integración para Frontend

**Sistema:** Gestión de Horas de Tenis (GHT)  
**Versión:** 1.2.0  
**Última actualización:** 2026-05-17

---

## Tabla de contenidos

1. [Introducción](#1-introducción)
2. [Autenticación](#2-autenticación)
3. [Formato de respuestas](#3-formato-de-respuestas)
4. [Endpoints](#4-endpoints)
    - [GET /health](#41-get-health)
    - [GET /config](#42-get-config)
    - [GET /disponibilidad](#43-get-disponibilidad)
    - [GET /historial](#44-get-historial)
    - [GET /proxima-reserva](#45-get-proxima-reserva)
    - [POST /ejecutar](#46-post-ejecutar)
    - [POST /retry](#47-post-retry)
    - [GET /reserva/{id}](#48-get-reservaid)
5. [Modelos de datos](#5-modelos-de-datos)
6. [Casos de uso del frontend](#6-casos-de-uso-del-frontend)
7. [Manejo de errores](#7-manejo-de-errores)
8. [Ejemplos de código](#8-ejemplos-de-código)
9. [Consideraciones de seguridad](#9-consideraciones-de-seguridad)
10. [Changelog](#10-changelog)

---

## 1. Introducción

### Propósito

GHT es un sistema automatizado de reserva de canchas de tenis en el Municipio de Puente Alto.
El backend reserva bloques horarios semanales en el sistema externo
`deportespuentealto.cl` y expone una API REST para que el frontend pueda:

- Consultar la disponibilidad real de canchas en tiempo real.
- Ver el historial de reservas realizadas.
- Revisar la configuración activa (usuarios, canchas, horarios).
- Disparar el job de reserva manualmente.

### Stack tecnológico

| Componente   | Tecnología                    |
|--------------|-------------------------------|
| Backend      | Java 21 + Javalin 6           |
| Base de datos | MongoDB Atlas (`ght`)         |
| Deploy       | Render.com (free tier)        |
| Zona horaria | `America/Santiago` (Chile)    |
| Notificaciones | Telegram Bot               |

### URL base

```
https://ght-booking.onrender.com
```

> Reemplazar por la URL real asignada por Render después del primer deploy.

### Cold start — Render free tier

El servicio **puede dormir** si lleva más de 10 minutos sin tráfico.
El primer request después de ese período tarda aproximadamente **30–50 segundos**
mientras la instancia vuelve a arrancar.

**Estrategia recomendada:** mostrar un spinner con el mensaje
_"Iniciando servicio..."_ si el request tarda más de 5 segundos, e informar al
usuario que puede tardar hasta un minuto. Hay un ping de keep-alive configurado
en cron-job.org cada 10 minutos para minimizar estos cold starts.

---

## 2. Autenticación

### Endpoints públicos (sin autenticación)

Los endpoints `GET` no requieren ningún header de autenticación y pueden
llamarse directamente desde el navegador o cualquier cliente HTTP.

### Endpoints protegidos

Los endpoints `POST` requieren el header `X-Secret-Token`:

```
X-Secret-Token: {valor_del_token}
```

El valor del token debe almacenarse como variable de entorno en el frontend
(nunca en el código fuente). Ver [sección 9](#9-consideraciones-de-seguridad).

### Respuesta cuando el token es inválido

```
HTTP 401 Unauthorized
```

```json
{
  "error": "No autorizado",
  "status": 401
}
```

---

## 3. Formato de respuestas

| Propiedad | Valor |
|-----------|-------|
| Content-Type | `application/json` |
| CORS | `Access-Control-Allow-Origin: *` |
| Codificación | UTF-8 |
| Fechas | ISO 8601 como string (`"2026-05-19T00:00:45"` o `"2026-05-19"`) |
| Zona horaria de fechas | `America/Santiago` |

### Formato de error estándar

Todos los errores retornan el mismo esquema:

```json
{
  "error": "Descripción del error",
  "status": 500
}
```

| Campo  | Tipo   | Descripción           |
|--------|--------|-----------------------|
| error  | string | Mensaje legible       |
| status | number | Código HTTP repetido  |

---

## 4. Endpoints

### 4.1 GET /health

Verifica que el servidor esté en línea. Usado por Render como liveness probe
y por cron-job.org como ping de keep-alive.

**Request**
```
GET /health
```

**Response exitoso — 200 OK**
```json
{ "status": "ok" }
```

**Notas**
- No requiere autenticación.
- Es el endpoint más liviano; usar para verificar si el servicio está despierto
  antes de hacer otras llamadas.

---

### 4.2 GET /config

Retorna la configuración activa almacenada en MongoDB: usuarios, canchas y
horarios de reserva. Los emails de usuarios vienen enmascarados por privacidad.

**Request**
```
GET /config
```

**Response exitoso — 200 OK**

```json
{
  "usuarios": [
    {
      "nombre": "Willians",
      "apellido": "Briones",
      "email": "wbr***@gmail.com",
      "orden": 1,
      "activo": true
    },
    {
      "nombre": "Josefa",
      "apellido": "Castillo",
      "email": "Jos***@email.com",
      "orden": 2,
      "activo": true
    }
  ],
  "espacios": [
    {
      "nombre": "Laurita vicuna cancha 1",
      "deporte": "Tenis",
      "orden": 1,
      "activo": true
    },
    {
      "nombre": "Laurita vicuna cancha 2",
      "deporte": "Tenis",
      "orden": 2,
      "activo": true
    },
    {
      "nombre": "Club house cancha 3",
      "deporte": "Tenis",
      "orden": 3,
      "activo": true
    },
    {
      "nombre": "Club House cancha 1",
      "deporte": "Tenis",
      "orden": 4,
      "activo": true
    }
  ],
  "horarios": [
    {
      "diaSemana": "martes",
      "numeroDia": 2,
      "activo": true,
      "bloques": [
        { "horaInicio": "18:00", "horaFin": "19:00", "activo": true },
        { "horaInicio": "19:00", "horaFin": "20:00", "activo": true }
      ]
    },
    {
      "diaSemana": "viernes",
      "numeroDia": 5,
      "activo": true,
      "bloques": [
        { "horaInicio": "18:00", "horaFin": "19:00", "activo": true },
        { "horaInicio": "19:00", "horaFin": "20:00", "activo": true }
      ]
    },
    {
      "diaSemana": "sabado",
      "numeroDia": 6,
      "activo": true,
      "bloques": [
        { "horaInicio": "09:00", "horaFin": "10:00", "activo": true },
        { "horaInicio": "10:00", "horaFin": "11:00", "activo": true }
      ]
    }
  ]
}
```

**Notas**
- El campo `externalId` de usuarios y canchas **no se expone** por razones de seguridad.
- El campo `email` muestra solo los primeros 3 caracteres antes del `@`.
- El campo `orden` indica la prioridad en que el sistema intenta cada usuario/cancha.

---

### 4.3 GET /disponibilidad

Consulta la disponibilidad **en tiempo real** de todas las canchas activas para
una fecha específica. Para cada cancha y bloque horario se realiza una llamada
a la API externa de `deportespuentealto.cl`.

**Request**
```
GET /disponibilidad?fecha=2026-05-19
```

**Query params**

| Parámetro | Tipo | Requerido | Default | Descripción |
|-----------|------|-----------|---------|-------------|
| `fecha`   | `YYYY-MM-DD` | No | Próxima fecha de reserva | Fecha a consultar |

Si no se envía `fecha`, el backend calcula automáticamente la próxima fecha que
tenga bloques configurados (próximo martes, viernes o sábado).

**Response exitoso — 200 OK (día con bloques)**

```json
{
  "fecha": "2026-05-19",
  "diaSemana": "martes",
  "espacios": [
    {
      "nombre": "Laurita vicuna cancha 1",
      "deporte": "Tenis",
      "bloques": [
        { "horaInicio": "18:00", "horaFin": "19:00", "disponible": true },
        { "horaInicio": "19:00", "horaFin": "20:00", "disponible": false }
      ]
    },
    {
      "nombre": "Laurita vicuna cancha 2",
      "deporte": "Tenis",
      "bloques": [
        { "horaInicio": "18:00", "horaFin": "19:00", "disponible": true },
        { "horaInicio": "19:00", "horaFin": "20:00", "disponible": true }
      ]
    },
    {
      "nombre": "Club house cancha 3",
      "deporte": "Tenis",
      "bloques": [
        { "horaInicio": "18:00", "horaFin": "19:00", "disponible": false },
        { "horaInicio": "19:00", "horaFin": "20:00", "disponible": false }
      ]
    },
    {
      "nombre": "Club House cancha 1",
      "deporte": "Tenis",
      "bloques": [
        { "horaInicio": "18:00", "horaFin": "19:00", "disponible": true },
        { "horaInicio": "19:00", "horaFin": "20:00", "disponible": true }
      ]
    }
  ]
}
```

**Response exitoso — 200 OK (día sin bloques configurados)**

```json
{
  "fecha": "2026-05-18",
  "diaSemana": "lunes",
  "mensaje": "No hay bloques configurados para este día"
}
```

**Response de error — bloque individual con timeout**

Si una llamada individual a la API externa supera el timeout, ese bloque
aparece en el array con `disponible: false` y el campo `error`:

```json
{
  "horaInicio": "18:00",
  "horaFin": "19:00",
  "disponible": false,
  "error": "timeout"
}
```

**Notas importantes**
- Las llamadas a la API externa se realizan **en paralelo** (hasta 8 simultáneas)
  con un timeout total de **15 segundos**.
- Este endpoint puede tardar entre 2 y 10 segundos dependiendo del estado de la
  API externa. Implementar un loading state en el frontend.
- `disponible: null` junto con `error` indica que la consulta falló para ese
  bloque específico (tratar como "estado desconocido", no como ocupado).
- Solo se consultan fechas futuras; consultar fechas pasadas retornará el
  mismo formato pero con datos históricos de disponibilidad.

---

### 4.4 GET /historial

Retorna el historial de intentos de reserva de los últimos N días, ordenado
del más reciente al más antiguo.

**Request**
```
GET /historial?dias=7
```

**Query params**

| Parámetro | Tipo | Requerido | Default | Máximo | Descripción |
|-----------|------|-----------|---------|--------|-------------|
| `dias`    | integer | No | `7` | `30` | Cantidad de días hacia atrás |

**Response exitoso — 200 OK**

```json
{
  "total": 4,
  "registros": [
    {
      "fechaEjecucion": "2026-05-13T00:00:45",
      "fechaReserva": "2026-05-19",
      "diaSemana": "martes",
      "bloque": {
        "horaInicio": "18:00",
        "horaFin": "19:00"
      },
      "estado": "CONFIRMADA",
      "espacio": "Laurita vicuna cancha 1",
      "usuario": "Willians B.",
      "urlReserva": "https://www.deportespuentealto.cl/reserva/69eecf3264967d8207e46a56",
      "intento": 1
    },
    {
      "fechaEjecucion": "2026-05-13T00:00:52",
      "fechaReserva": "2026-05-19",
      "diaSemana": "martes",
      "bloque": {
        "horaInicio": "19:00",
        "horaFin": "20:00"
      },
      "estado": "SIN_DISPONIBILIDAD",
      "espacio": null,
      "usuario": null,
      "urlReserva": null,
      "intento": 1
    },
    {
      "fechaEjecucion": "2026-05-09T00:00:38",
      "fechaReserva": "2026-05-16",
      "diaSemana": "viernes",
      "bloque": {
        "horaInicio": "18:00",
        "horaFin": "19:00"
      },
      "estado": "CONFIRMADA",
      "espacio": "Club house cancha 3",
      "usuario": "Josefa C.",
      "urlReserva": "https://www.deportespuentealto.cl/reserva/69de1a4b8f72c3a1045e2d89",
      "intento": 1
    },
    {
      "fechaEjecucion": "2026-05-09T00:00:41",
      "fechaReserva": "2026-05-16",
      "diaSemana": "viernes",
      "bloque": {
        "horaInicio": "19:00",
        "horaFin": "20:00"
      },
      "estado": "ERROR",
      "espacio": "Laurita vicuna cancha 2",
      "usuario": "Willians B.",
      "urlReserva": null,
      "intento": 1
    }
  ]
}
```

**Valores de `estado`**

| Valor | Descripción |
|-------|-------------|
| `CONFIRMADA` | Reserva creada exitosamente |
| `SIN_DISPONIBILIDAD` | No había ninguna cancha disponible para ese bloque |
| `ERROR` | Ocurrió un error HTTP al intentar crear la reserva |

**Notas**
- `fechaEjecucion`: cuándo corrió el job (hora Chile, formato datetime).
- `fechaReserva`: la fecha de la cancha que se reservó (siempre 7 días después de la ejecución).
- `usuario` se muestra abreviado como `"Nombre A."` (inicial del apellido).
- Cuando `estado` es `SIN_DISPONIBILIDAD` o `ERROR`, los campos `espacio`, `usuario`
  y `urlReserva` pueden ser `null`.

---

### 4.5 GET /proxima-reserva

Calcula cuándo es la próxima ejecución del job de reserva basándose en los
horarios configurados en MongoDB y la fecha/hora actual en Chile.

**Request**
```
GET /proxima-reserva
```

**Response exitoso — 200 OK**

```json
{
  "proximaEjecucion": "2026-05-19",
  "diaSemana": "martes",
  "diasRestantes": 2,
  "bloques": ["18:00-19:00", "19:00-20:00"],
  "zonaHoraria": "America/Santiago",
  "offsetActual": "-04:00"
}
```

**Campos**

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `proximaEjecucion` | `YYYY-MM-DD` | Fecha de la próxima ejecución del job |
| `diaSemana` | string | Nombre en español del día |
| `diasRestantes` | number | Días desde hoy hasta esa fecha (0 = hoy) |
| `bloques` | string[] | Bloques que se intentarán reservar ese día |
| `zonaHoraria` | string | Zona horaria usada para el cálculo |
| `offsetActual` | string | Offset UTC activo (varía según DST de Chile) |

**Response de error — 404 (sin horarios configurados)**

```json
{
  "error": "No hay horarios configurados en MongoDB",
  "status": 404
}
```

**Notas**
- `offsetActual` será `"-03:00"` en verano chileno (oct–abr) y `"-04:00"` en invierno (abr–oct).
- Si hoy mismo es un día de reserva, `diasRestantes` retorna `0`.

---

### 4.6 POST /ejecutar

Dispara el job principal de reserva en un hilo en segundo plano. El job
intentará reservar todos los bloques configurados para el próximo martes,
viernes o sábado (7 días adelante).

**Request**
```
POST /ejecutar
X-Secret-Token: {token}
```

**Headers requeridos**

| Header | Valor |
|--------|-------|
| `X-Secret-Token` | Token secreto configurado en Render |

**Response exitoso — 202 Accepted**

```json
{ "message": "Job iniciado" }
```

**Response de error — 401**

```json
{ "error": "No autorizado", "status": 401 }
```

**Notas importantes**
- HTTP **202** significa que el job fue **aceptado e iniciado en segundo plano**,
  no que la reserva se completó.
- El resultado real (éxito o fallo de la reserva) llega por **Telegram** al canal
  configurado. No hay WebSocket ni polling para el resultado.
- El frontend debe informar al usuario: _"El job de reserva fue iniciado. El
  resultado llegará por Telegram en unos minutos."_
- Si ya hay un job corriendo y se llama de nuevo, se iniciará un segundo job
  en paralelo (no hay bloqueo de concurrencia). Evitar llamadas repetidas.

---

### 4.7 POST /retry

Idéntico a `/ejecutar` pero con `intento=2`. Se usa cuando el job principal
falló y se quiere forzar un reintento manual. El historial registrará
`"intento": 2` para estos registros.

**Request**
```
POST /retry
X-Secret-Token: {token}
```

**Response exitoso — 202 Accepted**

```json
{ "message": "Retry iniciado" }
```

---

### 4.8 GET /reserva/{id}

Retorna el detalle completo de un registro de reserva específico por su ID de MongoDB.
Útil para obtener todos los campos de una reserva, incluyendo el email enmascarado
del usuario y el mensaje de error completo.

**Request**
```
GET /reserva/683a1f4c2e8b1a0012345678
```

**Path params**

| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| `id` | string (ObjectId) | Sí | `_id` de MongoDB del registro en `historial_reservas` |

**Response exitoso — 200 OK**

```json
{
  "id": "683a1f4c2e8b1a0012345678",
  "fechaEjecucion": "2026-05-13T00:00:45",
  "fechaReserva": "2026-05-19",
  "diaSemana": "martes",
  "bloque": {
    "horaInicio": "18:00",
    "horaFin": "19:00"
  },
  "estado": "CONFIRMADA",
  "espacioDeportivo": {
    "nombre": "Laurita vicuna cancha 1",
    "deporte": "Tenis"
  },
  "usuario": {
    "nombre": "Willians",
    "apellido": "Briones",
    "email": "wbr***@gmail.com"
  },
  "reservaExternalId": "69eecf3264967d8207e46a56",
  "urlReserva": "https://www.deportespuentealto.cl/reserva/69eecf3264967d8207e46a56",
  "mensajeError": null,
  "intento": 1
}
```

**Campos de la respuesta**

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `id` | string | No | ID único del registro en MongoDB |
| `fechaEjecucion` | string (datetime) | No | Cuándo corrió el job (hora Chile) |
| `fechaReserva` | string (date) | No | Fecha de la cancha reservada |
| `diaSemana` | string | No | Día de la semana en español |
| `bloque.horaInicio` | string | No | Hora de inicio del bloque |
| `bloque.horaFin` | string | No | Hora de fin del bloque |
| `estado` | string | No | `CONFIRMADA`, `SIN_DISPONIBILIDAD` o `ERROR` |
| `espacioDeportivo.nombre` | string | Sí | Nombre de la cancha (null si no aplicó) |
| `espacioDeportivo.deporte` | string | Sí | Deporte de la cancha |
| `usuario.nombre` | string | Sí | Nombre del usuario (null si no aplicó) |
| `usuario.apellido` | string | Sí | Apellido del usuario |
| `usuario.email` | string | Sí | Email enmascarado (`wbr***@gmail.com`) |
| `reservaExternalId` | string | Sí | ID de la reserva en el sistema externo |
| `urlReserva` | string | Sí | URL directa a la reserva |
| `mensajeError` | string | Sí | Mensaje de error (solo cuando `estado=ERROR`) |
| `intento` | number | No | `1`=job principal, `2`=retry |

**Response — 400 (ID con formato inválido)**

```json
{
  "error": "ID inválido",
  "status": 400
}
```

**Response — 404 (reserva no encontrada)**

```json
{
  "error": "Reserva no encontrada",
  "status": 404
}
```

**Response — 500 (error interno)**

```json
{
  "error": "Error interno del servidor",
  "status": 500
}
```

**Notas**
- El `id` a usar se obtiene de los registros del endpoint `GET /historial` (campo `id` no expuesto
  actualmente en `/historial` — usar la URL completa si está disponible, o construirla a partir
  de los registros de MongoDB Atlas).
- No requiere autenticación.

**Ejemplo de código JavaScript**

```javascript
async function getReservaDetalle(id) {
  const response = await fetch(`https://ght-booking.onrender.com/reserva/${id}`);

  if (response.status === 404) {
    throw new Error('Reserva no encontrada');
  }
  if (response.status === 400) {
    throw new Error('ID de reserva inválido');
  }
  if (!response.ok) {
    throw new Error(`Error del servidor: ${response.status}`);
  }

  return response.json();
}

// Uso
const detalle = await getReservaDetalle('683a1f4c2e8b1a0012345678');
console.log(`Estado: ${detalle.estado}`);
console.log(`Cancha: ${detalle.espacioDeportivo.nombre}`);
console.log(`URL: ${detalle.urlReserva}`);
```

---

## 5. Modelos de datos

### Usuario

Retornado dentro de `/config` en el array `usuarios`.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `nombre` | string | Primer nombre |
| `apellido` | string | Apellido |
| `email` | string | Email con primeros 3 chars visibles (`wbr***@gmail.com`) |
| `orden` | number | Prioridad de uso (1 = primero en intentar) |
| `activo` | boolean | Si está habilitado para hacer reservas |

### EspacioDeportivo

Retornado dentro de `/config` en el array `espacios` y en `/disponibilidad`.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `nombre` | string | Nombre de la cancha |
| `deporte` | string | Deporte (actualmente siempre `"Tenis"`) |
| `orden` | number | Orden de preferencia (1 = primera en consultar) |
| `activo` | boolean | Si está habilitada para reservar |

### BloqueHorario

Aparece dentro de `ConfiguracionHorario` y en `/disponibilidad`.

| Campo | Tipo | Contexto | Descripción |
|-------|------|----------|-------------|
| `horaInicio` | string | `/config`, `/disponibilidad` | Hora de inicio (`"18:00"`) |
| `horaFin` | string | `/config`, `/disponibilidad` | Hora de fin (`"19:00"`) |
| `activo` | boolean | `/config` | Solo presente en `/config` |
| `disponible` | boolean \| null | `/disponibilidad` | `true`=libre, `false`=ocupado, `null`=error al consultar |
| `error` | string | `/disponibilidad` | Presente solo si hubo error (ej. `"timeout"`) |

### ConfiguracionHorario

Retornado dentro de `/config` en el array `horarios`.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `diaSemana` | string | Nombre en español (`"martes"`, `"viernes"`, `"sabado"`) |
| `numeroDia` | number | ISO-8601: lunes=1, martes=2, …, domingo=7 |
| `activo` | boolean | Si este día está habilitado |
| `bloques` | BloqueHorario[] | Bloques configurados para ese día |

### HistorialReserva

Retornado dentro de `/historial` en el array `registros`.

| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| `fechaEjecucion` | string (datetime) | No | Cuándo corrió el job (`"2026-05-13T00:00:45"`) |
| `fechaReserva` | string (date) | No | Fecha de la cancha reservada (`"2026-05-19"`) |
| `diaSemana` | string | No | Día de la semana en español |
| `bloque.horaInicio` | string | No | Hora inicio del bloque |
| `bloque.horaFin` | string | No | Hora fin del bloque |
| `estado` | string (enum) | No | Ver tabla de estados abajo |
| `espacio` | string | Sí | Nombre de la cancha (null si sin disponibilidad) |
| `usuario` | string | Sí | `"Nombre A."` abreviado (null si sin disponibilidad) |
| `urlReserva` | string | Sí | URL directa a la reserva en el sistema externo |
| `intento` | number | No | `1`=job principal, `2`=retry |

### EstadoReserva (enum)

| Valor | Descripción |
|-------|-------------|
| `CONFIRMADA` | Reserva creada exitosamente en el sistema externo |
| `SIN_DISPONIBILIDAD` | No se encontró ninguna cancha disponible |
| `ERROR` | Error HTTP al intentar crear la reserva |

---

## 6. Casos de uso del frontend

### 6a. Dashboard principal

Al cargar la página principal, realizar estas 3 llamadas en paralelo:

```javascript
const [proxima, historial, config] = await Promise.all([
  fetch('/proxima-reserva').then(r => r.json()),
  fetch('/historial?dias=30').then(r => r.json()),
  fetch('/config').then(r => r.json()),
]);
```

**Secciones del dashboard:**

1. **Countdown / próxima reserva** — usar `proximaEjecucion` y `diasRestantes` para mostrar:
   > _"Próxima reserva: martes 19/05/2026 (en 2 días)"_
   > _"Bloques: 18:00–19:00, 19:00–20:00"_

2. **Tabla de reservas recientes** — iterar `historial.registros` con íconos por estado:
    - `CONFIRMADA` → ✅
    - `SIN_DISPONIBILIDAD` → ⚠️
    - `ERROR` → 🚨

3. **Panel de configuración** — usar `config.usuarios`, `config.espacios`, `config.horarios`
   para mostrar quiénes están activos y en qué orden.

---

### 6b. Vista de disponibilidad

**Flujo recomendado:**

1. Al entrar a la vista, llamar `GET /disponibilidad` (sin parámetros) para ver
   la próxima fecha automáticamente.
2. Permitir que el usuario seleccione una fecha con un date picker.
3. Al cambiar la fecha, llamar `GET /disponibilidad?fecha=YYYY-MM-DD`.
4. Mostrar un grid de canchas vs bloques con indicadores visuales:

| | 18:00–19:00 | 19:00–20:00 |
|---|---|---|
| Laurita vicuna cancha 1 | 🟢 Disponible | 🔴 Ocupada |
| Laurita vicuna cancha 2 | 🟢 Disponible | 🟢 Disponible |
| Club house cancha 3 | 🔴 Ocupada | 🔴 Ocupada |
| Club House cancha 1 | 🟢 Disponible | ⚪ Error |

**Estados del grid:**

| Valor | Color | Texto |
|-------|-------|-------|
| `disponible: true` | 🟢 Verde | Disponible |
| `disponible: false` | 🔴 Rojo | Ocupada |
| `disponible: null` | ⚪ Gris | Error / Desconocido |

**Consideraciones UX:**
- Mostrar un spinner mientras carga (puede tardar hasta 15 segundos).
- Si la respuesta tiene `"mensaje"` en vez de `"espacios"`, mostrar ese mensaje
  centrado: _"No hay bloques configurados para este día"_.
- Deshabilitar el date picker durante la carga.

---

### 6c. Trigger manual

**Botón "Ejecutar ahora":**

```
[Ejecutar ahora] → POST /ejecutar → 202 → toast: "Job iniciado. Revisa Telegram para el resultado."
```

**Botón "Reintentar":**

```
[Reintentar] → POST /retry → 202 → toast: "Retry iniciado. Revisa Telegram para el resultado."
```

**Estados del botón:**
- Inicial: habilitado.
- Mientras carga: deshabilitar + spinner + texto _"Iniciando..."_.
- Tras recibir 202: habilitar + toast de confirmación.
- Tras recibir 401: habilitar + toast de error _"Token inválido"_.
- Tras recibir 500: habilitar + toast de error _"Error del servidor"_.

**Importante:** el HTTP 202 confirma que el job **empezó** en segundo plano.
No esperes una respuesta con el resultado de la reserva — ese resultado llega
por Telegram. El frontend no necesita hacer polling.

---

## 7. Manejo de errores

### Tabla de errores y respuestas recomendadas

| Situación | Código | Acción en frontend |
|-----------|--------|--------------------|
| Servicio dormido (cold start) | Request tarda >5s | Mostrar `"Iniciando servicio..."` con spinner |
| Token inválido | 401 | `"Token de acceso inválido. Verifica la configuración."` |
| Error interno del servidor | 500 | `"Error del servidor. Intenta de nuevo en unos momentos."` |
| Sin horarios configurados | 404 | `"No hay horarios configurados en el sistema."` |
| Timeout de disponibilidad | Request >20s | `"La consulta tardó demasiado. Intenta de nuevo."` |
| Sin conexión a internet | `fetch` falla | `"Sin conexión. Verifica tu red."` |

### Wrapper recomendado para fetch

```javascript
async function apiGet(path, timeoutMs = 20000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`https://ght-booking.onrender.com${path}`, {
      signal: controller.signal,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Error desconocido' }));
      throw new Error(err.error ?? `HTTP ${res.status}`);
    }
    return res.json();
  } catch (err) {
    if (err.name === 'AbortError') throw new Error('Timeout: el servicio tardó demasiado');
    throw err;
  } finally {
    clearTimeout(timer);
  }
}
```

---

## 8. Ejemplos de código

### GET /health — ping de verificación

```javascript
async function isServiceAlive() {
  try {
    const res = await fetch('https://ght-booking.onrender.com/health');
    return res.ok;
  } catch {
    return false;
  }
}
```

### GET /config — cargar configuración

```javascript
const response = await fetch('https://ght-booking.onrender.com/config');
const { usuarios, espacios, horarios } = await response.json();

console.log(`${usuarios.length} usuarios activos`);
console.log(`${espacios.length} canchas activas`);
```

### GET /disponibilidad — próxima fecha (sin parámetros)

```javascript
const response = await fetch('https://ght-booking.onrender.com/disponibilidad');
const data = await response.json();

if (data.mensaje) {
  console.log(data.mensaje); // "No hay bloques configurados para este día"
} else {
  data.espacios.forEach(espacio => {
    console.log(`\n${espacio.nombre}`);
    espacio.bloques.forEach(bloque => {
      const estado = bloque.disponible === null
        ? '⚪ Desconocido'
        : bloque.disponible ? '🟢 Disponible' : '🔴 Ocupada';
      console.log(`  ${bloque.horaInicio}–${bloque.horaFin}: ${estado}`);
    });
  });
}
```

### GET /disponibilidad — fecha específica

```javascript
const fecha = '2026-05-20'; // YYYY-MM-DD
const response = await fetch(
  `https://ght-booking.onrender.com/disponibilidad?fecha=${fecha}`
);
const data = await response.json();
```

### GET /historial — últimos 14 días

```javascript
const response = await fetch('https://ght-booking.onrender.com/historial?dias=14');
const { total, registros } = await response.json();

console.log(`${total} registros en los últimos 14 días`);

registros
  .filter(r => r.estado === 'CONFIRMADA')
  .forEach(r => {
    console.log(`✅ ${r.diaSemana} ${r.fechaReserva} — ${r.espacio} — ${r.usuario}`);
  });
```

### GET /proxima-reserva — countdown

```javascript
const response = await fetch('https://ght-booking.onrender.com/proxima-reserva');
const data = await response.json();

const mensaje = data.diasRestantes === 0
  ? `El job corre HOY (${data.diaSemana})`
  : `Próxima reserva: ${data.diaSemana} ${data.proximaEjecucion} (en ${data.diasRestantes} días)`;

console.log(mensaje);
console.log(`Bloques: ${data.bloques.join(', ')}`);
console.log(`Zona: ${data.zonaHoraria} (${data.offsetActual})`);
```

### POST /ejecutar — disparar job con autenticación

```javascript
// Vite: import.meta.env.VITE_SECRET_TOKEN
// Next.js: process.env.NEXT_PUBLIC_SECRET_TOKEN (solo si no es sensible)
// Mejor práctica: proxy en el backend del frontend para no exponer el token

const token = import.meta.env.VITE_SECRET_TOKEN;

const response = await fetch('https://ght-booking.onrender.com/ejecutar', {
  method: 'POST',
  headers: {
    'X-Secret-Token': token,
  },
});

if (response.status === 202) {
  alert('✅ Job iniciado. El resultado llegará por Telegram en unos minutos.');
} else if (response.status === 401) {
  alert('❌ Token inválido. Verifica la configuración.');
} else {
  const err = await response.json();
  alert(`❌ Error: ${err.error}`);
}
```

### POST /retry — reintento manual

```javascript
const token = import.meta.env.VITE_SECRET_TOKEN;

const response = await fetch('https://ght-booking.onrender.com/retry', {
  method: 'POST',
  headers: {
    'X-Secret-Token': token,
  },
});

const ok = response.status === 202;
console.log(ok ? 'Retry iniciado' : 'Error al iniciar retry');
```

### Llamadas en paralelo al cargar el dashboard

```javascript
async function loadDashboard() {
  const BASE = 'https://ght-booking.onrender.com';

  const [proxima, historial, config] = await Promise.all([
    fetch(`${BASE}/proxima-reserva`).then(r => r.json()),
    fetch(`${BASE}/historial?dias=30`).then(r => r.json()),
    fetch(`${BASE}/config`).then(r => r.json()),
  ]);

  return { proxima, historial, config };
}
```

---

## 9. Consideraciones de seguridad

### X-Secret-Token

- ❌ **Nunca** incluir el token directamente en el código fuente.
- ❌ **Nunca** subirlo a un repositorio Git (usar `.gitignore` en `.env`).
- ✅ Usar variables de entorno del build tool:

| Framework | Variable | Acceso |
|-----------|----------|--------|
| Vite | `VITE_SECRET_TOKEN` en `.env` | `import.meta.env.VITE_SECRET_TOKEN` |
| Next.js | `NEXT_PUBLIC_SECRET_TOKEN` en `.env.local` | `process.env.NEXT_PUBLIC_SECRET_TOKEN` |
| Create React App | `REACT_APP_SECRET_TOKEN` en `.env` | `process.env.REACT_APP_SECRET_TOKEN` |

> **Importante:** en frameworks donde las variables `NEXT_PUBLIC_` / `VITE_` / `REACT_APP_` se incluyen en el bundle del cliente, el token queda visible en el JavaScript del navegador. Si la seguridad del token es crítica, implementar un **proxy en el servidor** (API route en Next.js, Netlify Function, etc.) que agregue el header `X-Secret-Token` sin exponerlo al cliente.

### Endpoints públicos

Los endpoints `GET` no requieren autenticación y son públicos por diseño.
No contienen información sensible: los emails están enmascarados y los IDs
internos del sistema de reservas no se exponen.

### CORS

La API permite requests desde cualquier origen (`*`). Si en el futuro se
requiere restringir orígenes, contactar al administrador del backend.

---

## 10. Changelog

### v1.2.0
- Nuevo: `GET /reserva/{id}` — detalle completo de una reserva por ID de MongoDB.
- Cambio: `HistorialReserva` ahora incluye `id` (MongoDB `_id`) y `usuarioEmail` en el modelo interno.
- Cambio: el campo `email` del usuario se persiste en `historial_reservas` al crear reservas.

### v1.1.0
- Nuevo: `GET /config` — configuración activa desde MongoDB.
- Nuevo: `GET /disponibilidad` — disponibilidad en tiempo real con llamadas paralelas.
- Nuevo: `GET /historial` — historial de reservas recientes.
- Nuevo: `GET /proxima-reserva` — próxima ejecución del job.
- Cambio: todas las respuestas incluyen `Content-Type: application/json` y `Access-Control-Allow-Origin: *`.
- Cambio: errores retornan formato estándar `{"error": "...", "status": N}`.

### v1.0.0
- `GET /health` — liveness probe.
- `POST /ejecutar` — trigger manual del job de reserva.
- `POST /retry` — trigger manual del reintento.
