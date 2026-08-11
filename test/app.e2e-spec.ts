import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';

describe('AppController (e2e)', () => {
    let app: INestApplication;

    beforeEach(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = moduleFixture.createNestApplication();
        await app.init();
    });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/') //-> no Hello World route at '/', so expected is set to 404 instead of 200
      .expect(404)
      //.expect('Hello World!');
  });
});
