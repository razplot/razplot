# MANIFIESTO DE CREACIÓN DE APARATOS v1.0
## Protocolo de Comandos Soberanos para Windows 10

### Filosofía Raíz
Este documento es una extensión táctica del **"Manifiesto de Misión v2.0"**. Todo "aparato" (módulo de backend, librería de UI, utilidad compartida) nacerá siguiendo estrictamente estos protocolos. La **Visión Hiper-Holística** nos obliga a entender que cada comando no solo genera archivos, sino que forja una nueva pieza del ecosistema que debe ser observable, resiliente y estar en perfecta armonía arquitectónica desde el primer momento.

---

### Aparato 1: Módulo de Backend (NestJS Resource en `api`)

Este es el procedimiento para crear un nuevo dominio o recurso en nuestra API de NestJS, como `invoices`, `products`, etc.

**Ubicación Canónica:** `apps/api/src/app/modules/<nombre-del-modulo>/`

#### **Comando Soberano:**

```powershell
nx generate @nestjs/schematics:resource --name=<nombre-del-modulo> --project=api --path=app/modules
```

#### **Ejemplo Práctico (Creando el módulo 'invoices'):**

```powershell
nx generate @nestjs/schematics:resource --name=invoices --project=api --path=app/modules
```

#### **Protocolo de Integración Obligatoria (Post-Generación):**

Un aparato de backend NO se considera "entregado" hasta que los siguientes pilares son implementados:

1.  **Pilar I - Contrato Soberano (Zod):**
    *   Crear un archivo `invoices.contracts.ts` dentro de la carpeta `dto/` o en una carpeta `contracts/`.
    *   Definir los schemas de Zod para la creación, actualización y respuesta de la entidad (ej. `CreateInvoiceSchema`, `InvoiceSchema`).
    *   Inferir todos los tipos y DTOs desde los schemas de Zod (`z.infer<...>`). Los DTOs generados (`create-invoice.dto.ts`) deben ser refactorizados para usar estos schemas para validación (o reemplazados por un `ZodValidationPipe`).

2.  **Pilar "Observabilidad Hiper-Granular":**
    *   Importar el `logger` soberano desde `@razplot/shared/telemetry`.
    *   Inyectar el `logger` en el constructor del `invoices.service.ts`.
    *   Envolver cada método del servicio (`create`, `findAll`, etc.) con `logger.startTask` y `logger.endTask` para crear un `trace` completo de la operación.
    *   Añadir `logger.taskStep` en puntos críticos (ej. "Validación de entrada", "Escritura en BD", "Llamada a API externa").

3.  **Pilar "Resiliencia y Guardianes de Contrato":**
    *   Asegurar que toda la lógica dentro de los métodos del servicio esté envuelta en bloques `try/catch`.
    *   En el bloque `catch`, registrar el error de forma granular usando `logger.endTask(taskId, 'FAILURE', { error: error.message })`.
    *   Lanzar las excepciones de NestJS correspondientes (`NotFoundException`, `BadRequestException`, etc.) para que la API responda correctamente.

---

### Aparato 2: Feature de UI (Librería de React)

Para mantener nuestros frontends limpios y escalables, cada nueva "feature" compleja de UI (ej. un dashboard de facturas, un formulario de perfil avanzado) se creará en su propia librería.

**Ubicación Canónica:** `libs/features/ui/<nombre-feature>/`

#### **Comando Soberano:**

```powershell
pnpm nx g @nx/react:library features/<nombre-feature> --directory=libs --tags="scope:shared, type:feature" --publishable --importPath="@razplot/features-ui-<nombre-feature>"
```

#### **Ejemplo Práctico (Creando el feature 'invoice-dashboard'):**

```powershell
pnpm nx g @nx/react:library features/invoice-dashboard --directory=libs --tags="scope:shared, type:feature" --publishable --importPath="@razplot/features-ui-invoice-dashboard"
```

#### **Protocolo de Integración Obligatoria (Post-Generación):**

1.  **Pilar I y VIII - Contratos y Genéricos:**
    *   Los componentes DEBEN importar sus tipos de datos desde `@razplot/shared/types` o desde un archivo de contratos basado en Zod dentro de la propia librería.
    *   Las props de los componentes se definirán usando estos tipos (`Props = z.infer<typeof ComponentPropsSchema>`).

2.  **Pilar "Observabilidad" y "MEA/UX":**
    *   Importar el `logger`.
    *   Las interacciones clave del usuario (ej. clic en un botón "Guardar", apertura de un modal) DEBEN ser registradas con `logger.startTask` o un evento simple de `logger.info`.

3.  **Pilar "Resiliencia":**
    *   Los componentes que realicen fetching de datos (usando TanStack Query) DEBEN manejar y mostrar explícitamente los estados `isLoading`, `isError`, y `data` (incluyendo el estado vacío).
    *   La feature completa debe estar envuelta en un `ErrorBoundary` en el punto de integración en la aplicación (`admin-panel`, etc.).

---

### Aparato 3: Utilidad Compartida (Librería Pura de TS/JS)

Para lógica de negocio pura, "shapers" de datos, o cualquier función reutilizable sin dependencias de UI o de un framework específico.

**Ubicación Canónica:** `libs/shared/utils/<nombre-utilidad>/`

#### **Comando Soberano:**

```powershell
pnpm nx g @nx/js:lib utils/<nombre-utilidad> --directory=libs/shared --tags="scope:shared, type:util" --publishable --importPath="@razplot/utils-<nombre-utilidad>"
```

#### **Ejemplo Práctico (Creando una utilidad 'currency-formatter'):**

```powershell
pnpm nx g @nx/js:lib utils/currency-formatter --directory=libs/shared --tags="scope:shared, type:util" --publishable --importPath="@razplot/utils-currency-formatter"
```

#### **Protocolo de Integración Obligatoria (Post-Generación):**

1.  **Pilar "Documentación Soberana":** Toda función exportada DEBE tener documentación TSDoc completa.
2.  **Pilar "Higiene de Código":** Las funciones deben ser puras siempre que sea posible (sin efectos secundarios).
3.  **Pilar "Cero Regresiones":** La entrega DEBE incluir tests unitarios (Jest) que cubran los casos de uso principales.

---


