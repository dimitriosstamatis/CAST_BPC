import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { CastModule } from './cast/cast.module';
import { DocgenModule } from './docgen/docgen.module';

@Module({
    imports: [
        CastModule,
        DocgenModule,
        GraphQLModule.forRoot<ApolloDriverConfig>({
            driver: ApolloDriver,
            autoSchemaFile: 'prisma/schema.gql',
            path: '/cast',
            context: ({ req, res }) => ({ req, res }),
        }),
    ],
})
export class AppModule {}
