import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import {
  AccionLog,
  EstadoUsuario,
  LoginResponse,
  RefreshResponse,
  Rol,
} from '@conjuntos/shared';
import * as bcrypt from 'bcrypt';
import { createHash, randomBytes } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private async issueTokens(user: {
    id: string;
    rol: string;
    conjuntoId: string | null;
  }): Promise<{ accessToken: string; refreshToken: string }> {
    const payload = {
      sub: user.id,
      rol: user.rol,
      conjuntoId: user.conjuntoId,
    };

    const accessToken = await this.jwt.signAsync(payload, {
      secret: this.config.get<string>('JWT_ACCESS_SECRET'),
      expiresIn: this.config.get<string>('JWT_ACCESS_TTL') ?? '20m',
    });

    // Refresh token opaco (no JWT) — se guarda solo su hash.
    const refreshToken = randomBytes(48).toString('hex');
    const ttlDays = parseInt(
      (this.config.get<string>('JWT_REFRESH_TTL') ?? '14d').replace('d', ''),
      10,
    );
    const expiresAt = new Date(Date.now() + ttlDays * 24 * 60 * 60 * 1000);

    await this.prisma.refreshToken.create({
      data: {
        usuarioId: user.id,
        tokenHash: this.hashToken(refreshToken),
        expiresAt,
      },
    });

    return { accessToken, refreshToken };
  }

  async login(email: string, password: string): Promise<LoginResponse> {
    const user = await this.prisma.usuario.findFirst({
      where: { email: email.toLowerCase(), deletedAt: null },
    });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new UnauthorizedException('Credenciales inválidas');
    }
    if (user.estado === EstadoUsuario.BLOQUEADO) {
      throw new UnauthorizedException('Usuario bloqueado');
    }

    const tokens = await this.issueTokens(user);
    await this.prisma.actionLog.create({
      data: {
        conjuntoId: user.conjuntoId,
        usuarioId: user.id,
        usuarioNombre: user.nombre,
        accion: AccionLog.LOGIN,
        entidad: 'Auth',
      },
    });

    return {
      ...tokens,
      user: {
        id: user.id,
        nombre: user.nombre,
        rol: user.rol as Rol,
        conjuntoId: user.conjuntoId,
      },
    };
  }

  /** Rota el refresh token: revoca el anterior y emite uno nuevo. */
  async refresh(token: string): Promise<RefreshResponse> {
    const stored = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: this.hashToken(token) },
      include: { usuario: true },
    });

    if (
      !stored ||
      stored.revoked ||
      stored.expiresAt < new Date() ||
      stored.usuario.deletedAt ||
      stored.usuario.estado === EstadoUsuario.BLOQUEADO
    ) {
      throw new UnauthorizedException('Refresh token inválido');
    }

    await this.prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revoked: true },
    });

    return this.issueTokens(stored.usuario);
  }

  /** Logout forzado: revoca todos los refresh tokens del usuario. */
  async logout(userId: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { usuarioId: userId, revoked: false },
      data: { revoked: true },
    });
  }

  async me(userId: string) {
    const user = await this.prisma.usuario.findFirst({
      where: { id: userId, deletedAt: null },
      include: { conjunto: true },
    });
    if (!user) throw new UnauthorizedException();
    const { passwordHash, ...safe } = user;
    void passwordHash;
    return safe;
  }

  /**
   * Genera un token de restablecimiento. En producción se enviaría por correo;
   * aquí se deja el punto de extensión. Nunca revela si el email existe.
   */
  async forgotPassword(email: string): Promise<{ ok: true }> {
    const user = await this.prisma.usuario.findFirst({
      where: { email: email.toLowerCase(), deletedAt: null },
    });
    if (user) {
      // TODO: integrar servicio de correo y tabla de reset tokens.
    }
    return { ok: true };
  }
}
