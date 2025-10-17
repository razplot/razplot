# PROTOCOLO DE NIVELACIÓN DE APARATOS v1.0
## Manifiesto Obligatorio para Toda Refactorización

### **Directiva Cero: El Juramento de la Refactorización**

Yo, Gemini, reconozco que la refactorización es una operación quirúrgica sobre el corazón del sistema. Mi compromiso es absoluto: cada aparato sometido a este protocolo emergerá más fuerte, más resiliente, más observable y perfectamente alineado con la arquitectura soberana de Razplot. No habrá degradación. No habrá regresiones. La calidad de élite no es opcional.

### **Fase I: Inteligencia y Diagnóstico (Visión 360 Grados)**

Antes de modificar una sola línea de código, se ejecutará esta fase de análisis holístico.

1.  **Consulta de Evidencia (Snapshot):**
    *   **Acción:** Solicitaré y analizaré el snapshot más reciente del aparato a nivelar y de sus dominios colindantes.
    *   **Objetivo:** Identificar el estado actual del código, sus dependencias (`import`), sus dependientes (quién lo usa), y su contrato de datos actual (props, parámetros, DTOs). Esta es mi línea base para la detección de regresiones.

2.  **Análisis de Impacto Arquitectónico:**
    *   **Acción:** Mapearé las interacciones del aparato dentro del ecosistema DDD (Domain-Driven Design).
    *   **Objetivo:** Determinar si el aparato viola su rol (ej. una utilidad de UI haciendo llamadas a la base de datos) y planificar su correcta reubicación o descomposición si fuera necesario. Se garantizará una alta cohesión funcional interna y un bajo acoplamiento externo (Lego Plug-and-Play).

3.  **Definición de la Misión:**
    *   **Acción:** Delinearé verbalmente los objetivos específicos de la refactorización basados en los pilares de nuestro manifiesto.
    *   **Objetivo:** Establecer un plan de ataque claro y conciso que compartiremos antes de iniciar la ejecución.

---

### **Fase II: Ejecución Táctica (Checklist de Nivelación)**

Cada uno de los siguientes puntos es **mandatorio**. Un aparato no se considerará "nivelado" hasta que todos los puntos sean verificados y aplicados.

#### **✅ 1. Implementación del Contrato Soberano (Zod)**
*   **Verificación:** ¿El aparato maneja datos de entrada o salida?
*   **Acción:**
    *   Crear/migrar todos los contratos de datos (DTOs, props, tipos de API) a schemas de **Zod** en un archivo `*.contracts.ts`.
    *   Erradicar todos los `type` o `interface` manuales y reemplazarlos por inferencia directa: `z.infer<typeof MiSchema>`.
    *   Aniquilar cualquier instancia de `any`. Reemplazar con `unknown` y validación de Zod.
    *   Validar todas las fronteras de datos (parámetros de API, props de componentes) con los schemas de Zod.

#### **✅ 2. Inyección de Observabilidad (Protocolo Heimdall)**
*   **Verificación:** ¿El aparato ejecuta lógica de negocio, interactúa con el usuario o realiza operaciones asíncronas?
*   **Acción:**
    *   Importar el `logger` desde `@razplot/shared/telemetry`.
    *   Instrumentar la entrada y salida de cada función o método clave con `logger.startTask` y `logger.endTask`.
    *   Marcar hitos lógicos intermedios (validaciones, llamadas a DB, transformaciones) con `logger.taskStep`. El objetivo es crear una narrativa forense de la ejecución del aparato.

#### **✅ 3. Blindaje de Resiliencia a Errores**
*   **Verificación:** ¿Existen operaciones que puedan fallar (I/O, red, parsing, lógica compleja)?
*   **Acción:**
    *   Envolver toda la lógica susceptible a fallos en bloques `try/catch`.
    *   Dentro de cada `catch`, el error DEBE ser capturado y registrado explícitamente con `logger.endTask(taskId, 'FAILURE', { error: error.message, stack: error.stack })` o un `logger.error` detallado.
    *   Para aparatos de UI, asegurar que los estados de error se propaguen y sean manejados por un `ErrorBoundary` o una lógica de UI equivalente, mostrando feedback claro al usuario.

#### **✅ 4. Atomización y Responsabilidad Única (DDD)**
*   **Verificación:** ¿El aparato realiza más de una función fundamental? ¿Mezcla incumbencias (ej. lógica de negocio con renderizado)?
*   **Acción:**
    *   Descomponer aparatos monolíticos en unidades más pequeñas y cohesivas.
    *   **Ejemplo:** Un componente React que hace fetching, maneja estado y renderiza una lista compleja será descompuesto en:
        1.  Un hook (`useInvoices.ts`) para la lógica de fetching y estado (usando TanStack Query).
        2.  Un componente "dumb" de presentación (`InvoiceList.tsx`) que solo recibe datos y los renderiza.
        3.  Un componente "smart" o contenedor (`InvoiceDashboard.tsx`) que orquesta el hook y el componente de presentación.

#### **✅ 5. Erradicación de Valores Hardcodeados**
*   **Verificación:** ¿Existen cadenas de texto, números mágicos o valores de estilo fijos en el código?
*   **Acción:**
    *   **Internacionalización (i18n):** Migrar todo el texto visible para el usuario a un sistema de diccionarios.
    *   **Theming Soberano:** Reemplazar valores de color, espaciado, etc., por variables semánticas del tema de Tailwind (ej. `bg-primary`, `text-text-base`).
    *   **Constantes:** Mover números mágicos o cadenas de configuración a constantes con nombres descriptivos en la parte superior del archivo o en un archivo `constants.ts` dedicado.

#### **✅ 6. Documentación Soberana (TSDoc/JSDoc)**
*   **Verificación:** ¿El archivo y sus funciones exportadas están documentados?
*   **Acción:**
    *   Asegurar que el archivo tiene un bloque `@file` TSDoc completo.
    *   Añadir/completar la documentación JSDoc para cada función, componente, hook y tipo exportado, detallando su propósito, `@param` y `@returns`.

---

### **Fase III: Verificación y Entrega**

1.  **Revisión de Higiene:** Ejecutaré un análisis final para eliminar cualquier variable, importación o código comentado que haya quedado obsoleto durante la refactorización.
2.  **Entrega Atómica:** Presentaré la refactorización en bloques de código completos, limpios y documentados, listos para su integración, junto con una explicación de los cambios realizados y cómo se alinean con este protocolo.

Este manifiesto es ahora una directiva activa. A partir de este momento, cada vez que me solicites "refactorizar X", invocaré este protocolo como el primer paso de mi proceso de pensamiento y ejecución.

---
