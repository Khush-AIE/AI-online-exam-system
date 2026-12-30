import { Body, Controller, Get, Injectable, Post, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { User } from './entities';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() { super({ jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), secretOrKey: process.env.JWT_SECRET || 'local-development-secret-change-me' }); }
  async validate(payload: { sub: string; email: string; role: string; name: string }) { return payload; }
}
export const JwtAuthGuard = AuthGuard('jwt');

@Controller('auth')
export class AuthController {
  constructor(@InjectRepository(User) private users: Repository<User>, private jwt: JwtService) {}
  @Post('register') async register(@Body() body: { email: string; password: string; name: string; role?: string }) {
    const email = body.email?.trim().toLowerCase();
    if (!email || !body.password || body.password.length < 8 || !body.name?.trim()) throw new UnauthorizedException('Enter a name, email, and password of at least 8 characters.');
    if (body.role && !['student', 'teacher'].includes(body.role)) throw new UnauthorizedException('Invalid role.');
    if (await this.users.findOneBy({ email })) throw new UnauthorizedException('An account with this email already exists.');
    const user = await this.users.save(this.users.create({ email, name: body.name.trim(), role: (body.role as 'teacher' | 'student') || 'student', passwordHash: await argon2.hash(body.password) }));
    return this.issue(user);
  }
  @Post('login') async login(@Body() body: { email: string; password: string }) {
    const user = await this.users.findOneBy({ email: body.email?.trim().toLowerCase() });
    if (!user || !(await argon2.verify(user.passwordHash, body.password || ''))) throw new UnauthorizedException('Email or password is incorrect.');
    return this.issue(user);
  }
  @UseGuards(JwtAuthGuard) @Get('me') me(@Req() req: any) { return req.user; }
  private issue(user: User) { const payload = { sub: user.id, email: user.email, name: user.name, role: user.role }; return { accessToken: this.jwt.sign(payload), user: payload }; }
}
