import { TypeOrmModuleOptions } from '@nestjs/typeorm';

beforeAll(async () => {
  const testConfig: TypeOrmModuleOptions = {
    type: 'sqlite',
    database: ':memory:',
    dropSchema: true,
    entities: [__dirname + '/../src/**/*.entity{.ts,.js}'],
    synchronize: true, 
    logging: false,
  };

});