import { Injectable, Logger } from '@nestjs/common';
import puppeteer, { Page } from 'puppeteer';

@Injectable()
export class DiagramCaptureService {
    private readonly logger = new Logger(DiagramCaptureService.name);
    private readonly frontendBaseUrl = (process.env.FRONTEND_BASE_URL ?? 'http://localhost:4200').replace(/\/$/, '');

    async captureDiagram(projectId: number, accessToken: string): Promise<string | undefined> {
        if (!accessToken) return undefined;

        let browser;
        try {
            browser = await puppeteer.launch({
                headless: true,
                args: ['--no-sandbox', '--disable-setuid-sandbox'],
            });
            const page = await browser.newPage();
            await page.setViewport({ width: 1920, height: 1200 });
            await this.injectSession(page, accessToken);

            const targetUrl = `${this.frontendBaseUrl}/${projectId}/cast/step2/control-structure`;
            await page.goto(targetUrl, { waitUntil: 'networkidle0', timeout: 30000 });

            if (page.url().includes('/login')) {
                await this.injectSession(page, accessToken);
                await page.goto(targetUrl, { waitUntil: 'networkidle0', timeout: 30000 });
            }

            return await this.pollForCapture(page);
        } catch (error) {
            this.logger.warn(`Control structure capture failed: ${(error as Error).message}`);
            return undefined;
        } finally {
            await browser?.close();
        }
    }

    private async injectSession(page: Page, accessToken: string): Promise<void> {
        const farFuture = new Date(Date.now() + 60 * 60 * 1000).toISOString();
        await page.evaluateOnNewDocument(
            (token: string, expiresAt: string) => {
                localStorage.setItem('accessToken', token);
                localStorage.setItem('accessTokenExpiresAt', expiresAt);
                localStorage.setItem('stpa_current_user', JSON.stringify({ id: 0, email: '', password: '' }));
            },
            accessToken,
            farFuture,
        );
    }

    private async pollForCapture(page: Page, attempts = 12, delayMs = 750): Promise<string | undefined> {
        for (let i = 0; i < attempts; i++) {
            const ready = await page.evaluate(() => (window as any).exportControlStructureReady === true);
            if (ready) {
                const result = await page.evaluate(async () => {
                    const fn = (window as any).exportControlStructure;
                    return typeof fn === 'function' ? await fn() : undefined;
                });
                if (result) return result as string;
            }
            await new Promise((resolve) => setTimeout(resolve, delayMs));
        }
        return undefined;
    }
}