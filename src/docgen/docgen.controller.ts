import { Body, Controller, ForbiddenException, Param, ParseIntPipe, Post, Req, Res, UseGuards } from '@nestjs/common';
import type { Request, Response } from 'express';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { JwtPayload } from 'src/auth/services/auth.service';
import { UserProjectService } from 'src/auth/services/user-project.service';
import { GlobalRole } from 'src/auth/dtos/role.enum';
import { GenerateReportDto } from './dtos/generate-report.dto';
import { DocgenService } from './services/docgen.service';

@Controller('api/docgen')
@UseGuards(JwtAuthGuard)
export class DocgenController {
    constructor(
        private readonly docgenService: DocgenService,
        private readonly userProjectService: UserProjectService,
    ) {}

    @Post('projects/:projectId/report')
    async generateReport(
        @Param('projectId', ParseIntPipe) projectId: number,
        @Body() body: GenerateReportDto,
        @Req() req: Request,
        @Res() res: Response,
    ): Promise<void> {
        const user = req.user as JwtPayload;
        if (user.globalRole !== GlobalRole.SYSTEM_ADMIN) {
            const membership = await this.userProjectService.findOne(user.sub, projectId);
            if (!membership) {
                throw new ForbiddenException('NOT_PROJECT_MEMBER');
            }
        }

        const accessToken = (req.headers.authorization ?? '').replace(/^Bearer\s+/i, '');
        const pdfBuffer = await this.docgenService.generateReport(projectId, body, accessToken);

        res.set({
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename="report-${projectId}.pdf"`,
            'Content-Length': String(pdfBuffer.length),
        });
        res.send(pdfBuffer);
    }
}
