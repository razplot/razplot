import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * Un Guard de autenticación para proteger los endpoints.
 * Al aplicar este Guard a un controlador o a una ruta específica, se asegura que
 * la petición entrante tenga un token JWT válido antes de permitir el acceso.
 * Extiende el 'AuthGuard' de Passport, especificando la estrategia 'jwt'.
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
