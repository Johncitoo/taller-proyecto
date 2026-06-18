import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import {  PlatoService } from './plato.service';
import { PlatoDTO } from './dto/plato.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';

@ApiTags('Platos')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'nutricionista', 'logistica')
@Controller('plato')
export class PlatoController {
  constructor(private readonly platoService: PlatoService) {}

  @Post()
  @Roles('admin', 'nutricionista')
  create(@Body() platoDTO: PlatoDTO) {
    return this.platoService.create(platoDTO);
  }

  @Get()
  findAll() {
    return this.platoService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.platoService.findOne(id);
  }

  @Put(':id')
  @Roles('admin', 'nutricionista')
  update(@Param('id') id: string, @Body() platoDTO: PlatoDTO) {
    return this.platoService.update(id, platoDTO);
  }

  @Delete(':id')
  @Roles('admin')
  delete(@Param('id') id: string) {
    return this.platoService.delete(id);
  }
}
