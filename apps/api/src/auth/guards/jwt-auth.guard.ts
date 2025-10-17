import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}```

---

### **2. Archivos del Recurso `Clients` (La Lógica de Negocio)**

Aquí está la implementación completa del CRUD para los clientes, consciente de los tenants.

#### **`apps/api/src/clients/dto/create-client.dto.ts` (Completo)**
Aquí definimos la forma y las reglas de validación para crear un cliente.

```typescript
import { IsString, IsEmail, IsOptional, IsNotEmpty } from 'class-validator';

export class CreateClientDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsString()
  @IsOptional()
  company_name?: string;
}
