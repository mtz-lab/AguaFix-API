import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { envs } from './envs';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: () => ({
        type: 'postgres',
        host: envs.dbHost,
        port: envs.dbPort,
        username: envs.dbUser,
        password: envs.dbPassword,
        database: envs.dbName,
        autoLoadEntities: true,
        synchronize: false, // las tablas se crean SOLO con migraciones
        // Al arrancar se corren las migraciones pendientes. Asi, en el servidor
        // (Docker) no hay que entrar a correr "npm run migration:run" a mano.
        migrations: [__dirname + '/../database/migrations/*{.ts,.js}'],
        migrationsRun: true,
        // Reintenta mientras PostgreSQL termina de arrancar en el compose
        retryAttempts: 10,
        retryDelay: 3000,
      }),
    }),
  ],
})
export class DatabaseModule {}
