import { Injectable, ExecutionContext, CanActivate } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { GqlExecutionContext } from '@nestjs/graphql';

/**
 * This guard is used to authenticate GraphQL requests
 * It uses the JWT authentication strategy
 */
@Injectable()
export class GqlAuthGuard extends AuthGuard('jwt') implements CanActivate {
    constructor() {
        super();
    }

    /**
     * Use the JWT authentication
     * @param context - The execution context
     * @returns A promise that resolves to true if the request can proceed
     */
    async canActivate(context: ExecutionContext): Promise<boolean> {
        return super.canActivate(context) as Promise<boolean>;
    }

    /**
     * Convert Gql context to a format that Passport can use
     * @param context - The execution context
     * @returns The request object
     */
    getRequest(context: ExecutionContext) {
        const ctx = GqlExecutionContext.create(context);
        return ctx.getContext().req;
    }
}
