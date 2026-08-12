# Requerimientos del Sistema - Intranet Escolar

## Requerimientos Funcionales (RF)

### RF1: Autenticación y Control de Sesión
- [x] **RF1.1**: Inicio de sesión con credenciales validadas contra almacenamiento local.
- [x] **RF1.2**: Manejo de sesión persistente mediante `sessionStorage`.
- [x] **RF1.3**: Control de acceso basado en roles (RBAC): Administrador, Docente y Estudiante/Familia.
- [x] **RF1.4**: Cierre de sesión seguro y destrucción del estado activo.

### RF2: Gestión de Usuarios (CRUD)
- [x] **RF2.1**: Registrar nuevos usuarios asignando nombre, email, contraseña y rol.
- [x] **RF2.2**: Listar usuarios registrados en tabla administrativa.
- [x] **RF2.3**: Cambiar estado de usuarios (Activo / Inactivo).

### RF3: Módulo Académico
- [x] **RF3.1**: Registrar calificaciones individuales por asignatura y estudiante (Docente).
- [x] **RF3.2**: Consultar boleta de calificaciones personal con promedio e indicador visual de aprobación (Estudiante/Familia).
- [x] **RF3.3**: Control e historial de asistencia diaria por clase (Docente).
- [x] **RF3.4**: Reporte de asistencia con desglose detallado por fecha e indicador de porcentaje dinámico (Estudiante/Familia).

### RF4: Tablón de Comunicados
- [x] **RF4.1**: Publicación de comunicados con nivel de prioridad (Alta, Media, Informativa) y destinatario específico (Todos, Docentes, Estudiantes).
- [x] **RF4.2**: Feed interactivo con filtrado estricto: el usuario activo solo renderiza comunicados autorizados para su rol.
- [x] **RF4.3**: Soporte de Markdown seguro (negritas, cursivas, listas, enlaces) procesado en cliente (XSS safe).

---

## Requerimientos No Funcionales (RNF)

### RNF1: Usabilidad y Accesibilidad
- [x] **RNF1.1**: Estructura marcada con HTML5 semántico (`<header>`, `<main>`, `<section>`, `<footer>`).
- [x] **RNF1.2**: Estilos CSS institucionales con variables, contraste adecuado y diseño responsivo.
- [x] **RNF1.3**: Navegación accesible por teclado y etiquetas descriptivas.

### RNF2: Seguridad y Privacidad
- [x] **RNF2.1**: Protección estricta de datos personales utilizando información anónima (cero datos reales de menores).
- [x] **RNF2.2**: Higiene de datos obsoletos: el sistema limpia de forma automática registros locales antiguos no anonimizados.
- [x] **RNF2.3**: Persistencia de datos limpia sin exponer servidores o bases de datos externas.

### RNF3: Mantenibilidad
- [x] **RNF3.1**: Registro de cambios obligatorio mediante `CHANGELOG.md`.
- [x] **RNF3.2**: Definición explícita de reglas y contexto para agentes de IA en `CLAUDE.md`.
