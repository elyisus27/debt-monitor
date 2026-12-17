import { Body, Controller, Get, HttpCode, Param, ParseIntPipe, Post, Query } from '@nestjs/common';
import { ContingenciaService, NuevaVisita } from './contingencia.service';
import { DirectorySyncService } from './directory-sync.service';

// Sin login (2026-12-16): la clave semanal estorbaba justo cuando se cae el internet y
// casi no se usaba. La API solo se alcanza por la LAN de caseta (el túnel de Cloudflare
// solo expone barrier-gateway), igual que el resto de apps/api. Todo queda a nombre de
// "caseta".
const USUARIO = 'caseta';

@Controller('api/contingencia')
export class ContingenciaController {
  constructor(
    private readonly contingencia: ContingenciaService,
    private readonly directory: DirectorySyncService,
  ) {}

  @Get('estado')
  estado() {
    return this.contingencia.estado();
  }

  @Get('directorio')
  directorio() {
    return this.contingencia.directorio();
  }

  @Post('directorio/actualizar')
  @HttpCode(200)
  actualizarDirectorio() {
    return this.directory.refresh();
  }

  @Get('visitas')
  listar(@Query() query: Record<string, string>) {
    return this.contingencia.listar({
      status: query.status,
      q: query.q,
      fecha: query.fecha,
      page: query.page ? Number(query.page) : undefined,
    });
  }

  @Post('visitas')
  registrar(@Body() body: NuevaVisita) {
    return this.contingencia.registrar(body ?? {}, USUARIO);
  }

  @Post('visitas/:id/salida')
  @HttpCode(200)
  salida(@Param('id', ParseIntPipe) id: number) {
    return this.contingencia.registrarSalida(id, USUARIO);
  }

  @Post('visitas/:id/pluma')
  @HttpCode(200)
  abrirPluma(@Param('id', ParseIntPipe) id: number) {
    return this.contingencia.abrirPluma(id, USUARIO);
  }

  @Post('emergencia')
  @HttpCode(200)
  emergencia(@Body('notes') notes: string | undefined) {
    return this.contingencia.emergencia(notes, USUARIO);
  }
}
