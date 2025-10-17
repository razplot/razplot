import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { passportJwtSecret } from 'jwks-rsa';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      secretOrKeyProvider: passportJwtSecret({
        cache: true,
        rateLimit: true,
        jwksRequestsPerMinute: 5,
        // ¡IMPORTANTE! Reemplaza '<tu-proyecto-ref>' con la referencia de tu proyecto Supabase.
        jwksUri: `https://<tu-proyecto-ref>.supabase.co/auth/v1/.well-known/jwks.json`,
      }),
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      audience: 'authenticated',
      issuer: `https://<tu-proyecto-ref>.supabase.co/auth/v1`,
      algorithms: ['RS256'],
    });
  }

  async validate(payload: { sub: string; email: string; [key: string]: any }): Promise<{ userId: string; email: string; payload: any }> {
    if (!payload || !payload.sub) {
      throw new UnauthorizedException('Token de usuario inválido.');
    }
    // Devolvemos un objeto 'user' limpio y tipado para usar en los controladores.
    return {
      userId: payload.sub,
      email: payload.email,
      payload: payload,
    };
  }
}
