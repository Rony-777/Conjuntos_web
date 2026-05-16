import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { EstadoUsuario, Rol } from '@conjuntos/shared';
import { PrismaService } from '../prisma/prisma.service';
import { RequestUser } from '../common/decorators';

interface JwtPayload {
  sub: string;
  rol: string;
  conjuntoId: string | null;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    config: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get<string>('JWT_ACCESS_SECRET') ?? 'dev-access',
    });
  }

  /** Revalida contra la BD: soporta logout forzado y bloqueo de usuario. */
  async validate(payload: JwtPayload): Promise<RequestUser> {
    const user = await this.prisma.usuario.findFirst({
      where: { id: payload.sub, deletedAt: null },
    });
    if (!user || user.estado === EstadoUsuario.BLOQUEADO) {
      throw new UnauthorizedException('Sesión inválida');
    }
    return {
      id: user.id,
      nombre: user.nombre,
      rol: user.rol as Rol,
      conjuntoId: user.conjuntoId,
    };
  }
}
