import { Args, Mutation, Resolver } from '@nestjs/graphql';
import { AuthService } from '../services/auth.service';
import { LoginInput } from '../dtos/login.input';
import { RegisterInput } from '../dtos/register.input';
import { RefreshTokenInput } from '../dtos/refresh-token.input';
import { AuthResponseType } from '../dtos/authresponse.dto';
import { RegisterResponseType } from '../dtos/register-response.dto';
import { UseGuards } from '@nestjs/common';
import { GqlAuthGuard } from '../guards/gql-auth.guard';
import { CurrentUser } from '../decorators/current-user.decorator';

@Resolver()
export class AuthResolver {
    constructor(private authService: AuthService) {}

    @Mutation(() => AuthResponseType)
    async login(@Args('input') loginInput: LoginInput): Promise<AuthResponseType> {
        const user = await this.authService.validateUser(loginInput.username, loginInput.password);
        const tokens = await this.authService.login(user);

        return {
            ...tokens,
            user: {
                id: user.id,
                username: user.username,
                role: user.role,
            },
        };
    }

    @Mutation(() => RegisterResponseType)
    async register(@Args('input') registerInput: RegisterInput): Promise<RegisterResponseType> {
        const user = await this.authService.register(
            registerInput.username,
            registerInput.password,
            registerInput.role,
        );
        return {
            id: user.id,
            username: user.username,
        };
    }

    @Mutation(() => AuthResponseType)
    async refreshTokens(@Args('input') refreshTokenInput: RefreshTokenInput): Promise<AuthResponseType> {
        const tokens = await this.authService.refreshTokens(refreshTokenInput.userId, refreshTokenInput.refreshToken);

        // Get user info for the response
        const userService = this.authService['userService']; // Access private property
        const user = await userService.findById(refreshTokenInput.userId);

        return {
            ...tokens,
            user: {
                id: user.id,
                username: user.username,
                role: user.role,
            },
        };
    }

    @UseGuards(GqlAuthGuard)
    @Mutation(() => Boolean)
    async logout(@CurrentUser() user: any): Promise<boolean> {
        return this.authService.logout(user.id);
    }
}
