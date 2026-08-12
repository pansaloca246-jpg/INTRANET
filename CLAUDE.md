# Memoria de Contexto del Proyecto: Intranet Escolar (CLAUDE.md)

Este documento sirve como la memoria de contexto obligatoria y guía de desarrollo para el agente de IA que trabaje en el proyecto de la **Intranet de Centro Estudiantil**.

---

## 1. Contexto
El sistema es una **Intranet Escolar pública** diseñada para la gestión interna del centro estudiantil, abarcando las necesidades administrativas, la planeación y registro de docentes, y la consulta académica de estudiantes y familias en un entorno unificado.

## 2. Requerimientos
*   **Autenticación por Roles (RBAC)**: Pantalla de inicio de sesión con control de acceso estricto para 3 perfiles: Administrador, Docente y Estudiante / Familia.
*   **Gestión de Usuarios (CRUD)**: Módulo interactivo en el panel de Administrador para listar, dar de alta, editar y suspender (activar/desactivar) cuentas.
*   **Control de Asistencia**: Interfaz de checklist diaria por asignatura para docentes y módulo de consulta de porcentajes e historial para estudiantes.
*   **Registro de Calificaciones**: Formulario e interfaz tipo hoja de cálculo para docentes con cálculo de promedio automático y boleta digital interactiva para estudiantes.
*   **Tablón de Anuncios**: Creador global para administradores y docentes con filtros por destinatario y nivel de prioridad, y feed/timeline de notificaciones.
*   **Persistencia Local**: Control de sesiones, tokens de seguridad ficticios y datos de la aplicación guardados en `localStorage` y `sessionStorage`.

## 3. Reglas
*   **Estructura Semántica**: Uso exclusivo de elementos semánticos de HTML5 (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`).
*   **Diseño Visual (Aesthetics)**: CSS moderno y premium haciendo uso de variables CSS (design tokens), layouts en CSS Grid y Flexbox, efectos visuales (sombras suaves, transiciones, glassmorphism) y soporte completo para **Dark/Light Mode** mediante atributos de tema (`data-theme`).
*   **Arquitectura de Código**: Proyecto estructurado estrictamente en 3 archivos base (`index.html`, `styles.css`, `app.js`) usando Vanilla JavaScript ES6+ estructurado modularmente sin frameworks externos.

## 4. Restricciones
*   **Protección y Privacidad de Datos**: Queda terminantemente prohibido almacenar o exponer datos reales de menores de edad. Toda la información en el estado de la aplicación debe ser genérica o simulada mediante algoritmos de anonimización (ej. *Estudiante Primaria 01*).
*   **Seguridad**: No almacenar contraseñas reales ni credenciales visibles en texto plano en almacenamiento permanente.
*   **Sin Backend**: No se permiten dependencias a servidores backend externos, bases de datos remotas ni entornos Node.js. El prototipo debe ser 100% autosuficiente y abrirse localmente con doble-clic.

## 5. Objetivos
*   Proveer un prototipo interactivo funcional de alta fidelidad visual y técnica.
*   Garantizar la adaptabilidad responsiva (móviles, tabletas y ordenadores).
*   Facilitar la navegación directa por teclado y el soporte a lectores de pantalla.

## 6. Memoria del Proyecto (Decisiones Técnicas)
*   **Vanilla JS SPA**: Se optó por un despachador de vistas en cliente basado en hash (`Router`) y estado global reactivo (`State`) para simular la experiencia de una SPA ágil sin las penalizaciones de tiempo de compilación o instalación de librerías.
*   **Persistencia en Clientes**: La separación de `sessionStorage` para el control de token activo del navegador y `localStorage` para el estado global (usuarios, notas, asistencia, anuncios) permite mantener al usuario logueado en refrescos de página conservando los cambios del CRUD.
*   **Matriz de Permisos Estricta**:
    *   *Administrador*: Acceso a Gestión de Usuarios, Creación de Comunicados y KPIs de Asistencia Global.
    *   *Docente*: Acceso a Control de Asistencia de alumnos, Libro de Calificaciones y Tablón Académico.
    *   *Estudiante*: Acceso a Boleta Digital, Historial de Asistencia y Feed Timeline de avisos.

## 7. Buenas Prácticas
*   **Accesibilidad (WCAG 2.1 AA)**: Cumplir con relaciones de contraste de color adecuadas (mínimo 4.5:1), soporte para navegación fluida con tecla `Tab`, enfoque visible personalizado (`:focus-visible`) y atributos ARIA necesarios.
*   **Commits Semánticos**: Uso de estándares en el control de versiones con Git (ej. `feat:`, `fix:`, `docs:`, `style:`).
*   **Markdown en Comunicados**: El cuerpo de los avisos permite formateo con Markdown básico (`**negritas**`, `*cursivas*`, listas con `- ` y enlaces externos) utilizando la función nativa y segura `UI.parseMarkdown`.
