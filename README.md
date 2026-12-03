# Water Leak API

API en NestJS para que los ciudadanos reporten fugas de agua en la via publica.
Al crear un reporte, se guarda en PostgreSQL y se envia un correo de aviso a la
cuadrilla de mantenimiento.

## Stack

- NestJS v11 + TypeScript
- PostgreSQL + TypeORM (migraciones, `synchronize: false`)
- `env-var` + `dotenv` para variables de entorno (`src/config/envs.ts`)
- `bcryptjs` para hash de contrasenas
- `nodemailer` para el envio de correo
- `@aws-sdk/client-s3` para las fotos en S3
- Docker (node:22-alpine) + Docker Hub + GitHub Actions (auto despliegue en EC2)

## Estructura

```
src/
  config/
    envs.ts          -> lectura de variables de entorno
    data-source.ts    -> DataSource para el CLI de TypeORM (migraciones)
    database.module.ts -> conexion TypeORM en runtime
  users/
    entities/user.entity.ts      -> tabla SYSTEM_USER
    repository/users.repository.ts
    users.module.ts
  auth/
    dto/create-user.dto.ts, login.dto.ts
    auth.controller.ts  -> POST /auth/register, POST /auth/login
    auth.service.ts
    auth.module.ts
  reports/
    entities/report.entity.ts    -> tabla WATER_REPORT
    dto/create-report.dto.ts
    repository/reports.repository.ts
    templates/report.template.ts -> generateReportTemplate(dto)
    reports.controller.ts -> POST /reports, GET /reports
    reports.service.ts
    reports.module.ts
  email/
    email.service.ts    -> sendEmail(to, subject, template)
    email.module.ts
  database/migrations/
    1700000000000-CreateTables.ts -> crea SYSTEM_USER y WATER_REPORT
  app.module.ts
  main.ts
bruno-collection/        -> coleccion de Bruno con los 4 endpoints
```

## 1. Correr en local (desarrollo)

```bash
npm install
cp .env.example .env      # llena DB, correo y S3 (en local si van las llaves de AWS)
npm run start:dev         # http://localhost:3000  (las migraciones corren solas al arrancar)
```

## 2. Endpoints

| Metodo | Ruta            | Body                                    | Descripcion |
|--------|-----------------|-----------------------------------------|-------------|
| GET    | /               | -                                       | Estado y version de la API |
| POST   | /auth/register  | JSON o multipart (`photo` opcional)     | Registra usuario; la foto de perfil se sube a S3 |
| POST   | /auth/login     | `{ email, password }`                   | Valida credenciales (`BadRequestException` si son invalidas) |
| GET    | /users          | -                                       | Lista usuarios con su foto (sin password) |
| POST   | /reports        | multipart con `photo` (obligatoria)     | Crea reporte, sube la foto a S3 y manda correo a la cuadrilla |
| GET    | /reports        | -                                       | Lista reportes con su foto |

## 3. Docker

```bash
docker build -t m82418/aguafix-api .
docker push m82418/aguafix-api:latest
docker compose up -d       # API + PostgreSQL con la imagen de Docker Hub (lee el .env)
```

## 4. Auto despliegue (GitHub Actions)

`.github/workflows/docker.yml` corre en cada push a `main`:

1. Login en Docker Hub, build y push de `<usuario>/aguafix-api:latest`.
2. SSH a la EC2 y `docker compose pull && docker compose up -d`.

Secrets (Settings > Secrets and variables > Actions):

| Secret            | Valor |
|-------------------|-------|
| `DOCKER_USER`     | usuario de Docker Hub |
| `DOCKER_PASSWORD` | Access Token de Docker Hub |
| `EC2_HOST`        | hostname de No-IP (ej. `aguafix-equipo1.ddns.net`) |
| `EC2_SSH_KEY`     | salida de `terraform output -raw ssh_private_key` |

La infraestructura (EC2, S3, security group, No-IP) esta en el repo de Terraform.
