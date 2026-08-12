# Arquitectura del Sistema - Intranet Escolar

## Stack Tecnológico
- **Frontend**: HTML5 Semántico, CSS3 Moderno (Variables CSS, Flexbox, Grid), JavaScript ES6+ (Vanilla JS / SPA).
- **Persistencia de Datos**: `localStorage` (Almacenamiento persistente de usuarios, notas, asistencia y comunicados).
- **Manejo de Sesión**: `sessionStorage` (Control del usuario activo durante la navegación).
- **Control de Versiones**: Git & GitHub.

---

## Arquitectura de Software
El sistema sigue una arquitectura de Single Page Application (SPA) modular basada en un estado global centralizado:

1. **Capa de Presentación (Vistas)**: Renderizado condicional en cliente que muestra o destruye módulos según el rol detectado en la sesión. Soporta compilación de Markdown seguro mediante `UI.parseMarkdown`.
2. **Capa de Lógica / Controladores**: Manejadores de eventos que procesan la autenticación, CRUD de usuarios, pase de lista, cálculo de promedios académicos y validación de higiene de datos heredados (`init()` bootstrap).
3. **Capa de Persistencia (Services)**: Funciones wrapper alrededor de la Web Storage API (`localStorage` / `sessionStorage`).

---

## Matriz de Permisos por Rol (RBAC)

| Módulo / Acción | Administrador | Docente | Estudiante / Familia |
| :--- | :---: | :---: | :---: |
| Crear / Gestionar Usuarios | **Sí** | No | No |
| Ver Lista General de Usuarios | **Sí** | No | No |
| Registrar Calificaciones | **Sí** | **Sí** | No |
| Ver Boleta de Notas | **Sí** | **Sí** | **Solo Propias** |
| Registrar Asistencia Diaria | **Sí** | **Sí** | No |
| Ver Detalle e Historial de Asistencia | **Sí** | **Sí** | **Solo Propia** |
| Publicar Comunicados Oficiales | **Sí** | No | No |
| Publicar Avisos de Academia | No | **Sí** | No |
| Ver Comunicados Filtrados por Destinatario | **Todos** | **Todos / Docentes** | **Todos / Estudiantes** |

---

## Flujo de Datos del Sistema

`[Login User/Pass]` ➔ `[Validar en Storage / Init Theme]` ➔ `[Guardar en SessionStorage/LocalStorage]` ➔ `[Renderizar Vista y Filtrar Anuncios]`
