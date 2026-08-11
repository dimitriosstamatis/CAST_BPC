import { Module } from '@nestjs/common';
import { PrismaModule } from 'src/common/prisma/prisma.module';
import { AuthModule } from 'src/auth/auth.module';
import { CastControlStructureResolver } from './resolvers/cast-control-structure.resolver';
import { CastControlStructureService } from './services/cast-control-structure.service';

@Module({
    providers: [CastControlStructureResolver, CastControlStructureService],
    imports: [PrismaModule, AuthModule],
    exports: [CastControlStructureService],
})
export class CastStep2Module {}