import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

/**
 * Seperti AuthGuard tetapi TIDAK menolak request tanpa token.
 * Jika token valid → `request.user` diisi (personalisasi).
 * Jika tidak ada / invalid → tetap lanjut sebagai anonim.
 * Dipakai untuk endpoint yang melayani user login & tamu (mis. rekomendasi).
 */
@Injectable()
export class OptionalAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const authHeader =
      request.headers['authorization'] || request.headers['Authorization'];

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      try {
        request.user = this.jwtService.verify(token, {
          secret: process.env.JWT_SECRET_KEY,
        });
      } catch {
        // Token kedaluwarsa/invalid → perlakukan sebagai tamu, jangan blokir.
      }
    }

    return true;
  }
}
