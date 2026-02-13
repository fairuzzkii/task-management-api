import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';

describe('Authentication & Task Management (e2e)', () => {
  let app: INestApplication;
  let authToken: string;
  let userId: number;
  let taskId: number;

  beforeAll(async () => {
    jest.setTimeout(60000);

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: false,
        forbidNonWhitelisted: false,
        transform: true,
      }),
    );

    app.setGlobalPrefix('api');

    await app.init();

    await new Promise(resolve => setTimeout(resolve, 2000));
  }, 60000);

  afterAll(async () => {
    if (app) await app.close();
  });

  describe('Auth Flow', () => {
    const testUser = {
      email: 'e2e_test@example.com',
      name: 'E2E Test User',
      password: 'password123',
    };

    it('POST /api/users → register user', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/users')
        .send(testUser)
        .expect(201);

      expect(res.body).toHaveProperty('id');
      userId = Number(res.body.id);
    });

    it('POST /api/auth/login → login success', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password,
        })
        .expect(201); 

      expect(res.body).toHaveProperty('access_token');
      authToken = res.body.access_token;
    });

    it('POST /api/auth/login → login fail wrong pass', async () => {
      await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: 'salah',
        })
        .expect(401);
    });
  });

  describe('Task Management', () => {
    it('POST /api/tasks → create task', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Test Task',
          status: 'PENDING',
        })
        .expect(201);

      taskId = Number(res.body.id);
    });

    it('GET /api/tasks → get tasks', async () => {
      await request(app.getHttpServer())
        .get('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);
    });

    it('GET /api/tasks/:id → get one task', async () => {
      await request(app.getHttpServer())
        .get(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);
    });

    it('PUT /api/tasks/:id → update task', async () => {
      await request(app.getHttpServer())
        .put(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ status: 'COMPLETED' })
        .expect(200);
    });

    it('DELETE /api/tasks/:id → should delete task', async () => {
      await request(app.getHttpServer())
        .delete(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200); 
        
    });
  });
});