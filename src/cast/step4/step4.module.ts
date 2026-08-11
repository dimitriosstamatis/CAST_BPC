import { Module } from '@nestjs/common';
import { PrismaModule } from 'src/common/prisma/prisma.module';
import { AuthModule } from 'src/auth/auth.module';
import { CastSystemicCategoryResolver } from './resolvers/cast-systemic-category.resolver';
import { CastSystemicCategoryService } from './services/cast-systemic-category.service';
import { CastSystemicFactorResolver } from './resolvers/cast-systemic-factor.resolver';
import { CastSystemicFactorService } from './services/cast-systemic-factor.service';      

@Module({
  providers: [
    CastSystemicCategoryResolver, CastSystemicCategoryService,
    CastSystemicFactorResolver, CastSystemicFactorService,
  ],
  imports: [PrismaModule, AuthModule],
  exports: [CastSystemicCategoryService, CastSystemicFactorService],
})
export class CastStep4Module {}