import { Injectable } from '@nestjs/common';
import { ALL_REPORT_STEPS, GenerateReportDto, ReportStepKey } from '../dtos/generate-report.dto';
import { ReportDataService } from './report-data.service';
import { DiagramCaptureService } from './diagram-capture.service';
import { PdfRenderService } from './pdf-render.service';
import { ReportTemplateService } from './report-template.service';
import {
    attachStep2Section,
    attachStep3Section,
    attachStep4Section,
    attachStep5Section,
    buildReportViewModel,
} from './report-view-model';

@Injectable()
export class DocgenService {
    constructor(
        private readonly reportData: ReportDataService,
        private readonly diagramCapture: DiagramCaptureService,
        private readonly pdfRender: PdfRenderService,
        private readonly template: ReportTemplateService,
    ) {}

    async generateReport(projectId: number, dto: GenerateReportDto, accessToken: string): Promise<Buffer> {
        const includedSteps = this.resolveIncludedSteps(dto);
        const data = await this.reportData.collect(projectId, includedSteps);

        if (includedSteps.has('step2')) {
            data.controlStructureDiagram = await this.diagramCapture.captureDiagram(projectId, accessToken);
        }

        const viewModel = buildReportViewModel(data);
        if (includedSteps.has('step2')) attachStep2Section(viewModel, data);
        if (includedSteps.has('step3')) attachStep3Section(viewModel, data);
        if (includedSteps.has('step4')) attachStep4Section(viewModel, data);
        if (includedSteps.has('step5')) attachStep5Section(viewModel, data);

        const html = this.template.render(viewModel);
        return this.pdfRender.renderToPdf(html);
    }

    private resolveIncludedSteps(dto: GenerateReportDto): Set<ReportStepKey> {
        if (dto.mode !== 'modular') {
            return new Set(ALL_REPORT_STEPS);
        }
        const selected = dto.selection?.steps ?? {};
        return new Set(ALL_REPORT_STEPS.filter((step) => step in selected));
    }
}
