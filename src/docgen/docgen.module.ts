import { Module } from '@nestjs/common';
import { AuthModule } from 'src/auth/auth.module';
import { CastStep1Module } from 'src/cast/step1/step1.module';
import { CastStep2Module } from 'src/cast/step2/step2.module';
import { CastStep3Module } from 'src/cast/step3/step3.module';
import { CastStep4Module } from 'src/cast/step4/step4.module';
import { CastStep5Module } from 'src/cast/step5/step5.module';
import { DocgenController } from './docgen.controller';
import { DocgenService } from './services/docgen.service';
import { ReportDataService } from './services/report-data.service';
import { DiagramCaptureService } from './services/diagram-capture.service';
import { PdfRenderService } from './services/pdf-render.service';
import { ReportTemplateService } from './services/report-template.service';

@Module({
    imports: [AuthModule, CastStep1Module, CastStep2Module, CastStep3Module, CastStep4Module, CastStep5Module],
    controllers: [DocgenController],
    providers: [DocgenService, ReportDataService, DiagramCaptureService, PdfRenderService, ReportTemplateService],
})
export class DocgenModule {}
