# Guía de Contribución — Intranet Escolar

¡Bienvenido/a al proyecto! Para mantener la calidad del diseño, el orden del código y la coherencia del prototipo, todos los colaboradores deben seguir estas pautas.

---

## 🌿 Flujo de Trabajo y Ramas

El repositorio utiliza una estructura simplificada de control de versiones:
*   **`BASE`**: Rama principal estable que representa el estado consolidado de la Intranet.
*   **`feature/<nombre-funcionalidad>`**: Para el desarrollo de nuevos módulos en el cliente (ej. `feature/filtro-prioridad`).
*   **`fix/<nombre-error>`**: Para correcciones de UI, bugs de persistencia o errores lógicos (ej. `fix/limpieza-semilla`).

---

## 📝 Convención de Commits (Semánticos)

Los mensajes de commit deben seguir el estándar de *Conventional Commits*:
*   `feat: ...` — Nuevas vistas o componentes interactivos en `app.js`.
*   `fix: ...` — Corrección de errores lógicos o fallas en el renderizado de la SPA.
*   `style: ...` — Ajustes de estilos en `styles.css` (temas, fuentes, adaptabilidad).
*   `docs: ...` — Modificaciones en la documentación (`CLAUDE.md`, `CONTRIBUTING.md`, etc.).
*   `refactor: ...` — Mejoras de código en `app.js` sin alterar el comportamiento de la intranet.

**Ejemplo de commit:**
```bash
git commit -m "feat: agregar soporte de markdown en avisos mediante UI.parseMarkdown"
```

---

## 🛠️ Reglas del Entorno y Arquitectura

Al colaborar en el código, asegúrate de respetar las siguientes directrices técnicas:

1.  **Sin Servidor ni Compiladores**: No agregues herramientas de compilación (`webpack`, `vite`), frameworks (`React`, `Vue`) ni dependencias de Node.js en el cliente. La intranet debe poder ejecutarse abriendo el archivo `index.html` directamente en el navegador.
2.  **Mantenimiento de Estilos**: Cualquier adición estética debe realizarse mediante variables CSS y clases específicas en `styles.css`. Evita estilos en línea (`style="..."`) salvo que sea estrictamente necesario para renderizados muy específicos por código JS.
3.  **Persistencia Local**: La manipulación de datos del CRUD y sesiones debe pasar por `StorageService` y `AuthService` interactuando únicamente con `localStorage` y `sessionStorage`.
4.  **Higiene de Privacidad (Muy Importante)**: Bajo ninguna circunstancia uses nombres, identificadores ni correos de personas reales. Todos los datos semilla deben mantenerse anonimizados o genéricos.
5.  **Accesibilidad (WCAG 2.1 AA)**: Todo nuevo control interactivo (botón, modal, tab) debe ser navegable mediante el teclado (`Tab`/`Enter`), contar con etiquetas descriptivas `aria-label` si no tiene texto visible y respetar los focos de atención (`:focus-visible`).
