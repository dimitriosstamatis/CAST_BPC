import { Module } from '@nestjs/common';
import { AuthService } from './services/auth.service';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from './services/jwt.strategy';
import { JwtModule } from '@nestjs/jwt';
import { UserService } from './services/user.service';
import { AuthResolver } from './resolvers/auth.resolver';
import { UserProjectService } from './services/user-project.service';
import { UserProjectResolver } from './resolvers/user-project.resolver';

@Module({
    imports: [
        PassportModule.register({ defaultStrategy: 'jwt' }),
        JwtModule.register({
            secret: process.env.JWT_SECRET,
            signOptions: { expiresIn: process.env.ACCESS_TOKEN_EXPIRY },
        }),
    ],
    providers: [
        AuthResolver,
        AuthService,
        UserService,
        UserProjectResolver,
        UserProjectService,
        JwtStrategy,
    ],
    exports: [PassportModule, JwtModule, UserProjectService],
})
export class AuthModule {}
