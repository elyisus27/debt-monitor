import { Module } from '@nestjs/common';
import { TotemModule } from '../totem/totem.module';
import { ContingenciaController } from './contingencia.controller';
import { ContingenciaService } from './contingencia.service';
import { DirectorySyncService } from './directory-sync.service';

@Module({
  imports: [TotemModule],
  controllers: [ContingenciaController],
  providers: [ContingenciaService, DirectorySyncService],
})
export class ContingenciaModule {}
