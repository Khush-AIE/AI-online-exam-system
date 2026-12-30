import { Module, OnModuleInit } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController, JwtStrategy } from './auth';
import { ExamsController } from './exams';
import { Attempt, Exam, User } from './entities';
import * as argon2 from 'argon2';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Injectable } from '@nestjs/common';

@Injectable()
class DemoSeed implements OnModuleInit {
  constructor(@InjectRepository(User) private users: Repository<User>) {}
  async onModuleInit() {
    if (process.env.SEED_DEMO !== 'true') return;
    for (const user of [{ email: 'teacher@examly.demo', name: 'Alex Morgan', role: 'teacher' as const, password: 'Teacher123!' }, { email: 'student@examly.demo', name: 'Sam Taylor', role: 'student' as const, password: 'Student123!' }]) {
      if (!(await this.users.findOneBy({ email: user.email }))) await this.users.save(this.users.create({ email: user.email, name: user.name, role: user.role, passwordHash: await argon2.hash(user.password) }));
    }
  }
}

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), JwtModule.register({ secret: process.env.JWT_SECRET || 'local-development-secret-change-me', signOptions: { expiresIn: '12h' } }), TypeOrmModule.forRoot({ type: 'postgres', url: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/examly', ssl: process.env.DATABASE_URL?.includes('sslmode=require') || process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : undefined, entities: [User, Exam, Attempt], synchronize: process.env.DB_SYNCHRONIZE !== 'false', autoLoadEntities: true }), TypeOrmModule.forFeature([User, Exam, Attempt])],
  controllers: [AuthController, ExamsController], providers: [JwtStrategy, DemoSeed],
})
export class AppModule {}
