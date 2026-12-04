import { Controller, Get } from '@nestjs/common';

// Cambia este valor para demostrar el auto despliegue en el video
// (commit + push a main -> GitHub Actions -> Docker Hub -> EC2).
export const APP_VERSION = '1.0.1';

@Controller()
export class AppController {
  @Get()
  status() {
    return {
      name: 'AguaFix API',
      status: 'ok',
      version: APP_VERSION,
      message: 'API de reporte de fugas de agua del municipio',
      timestamp: new Date().toISOString(),
    };
  }
}
