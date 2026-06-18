import { SucursalService } from './sucursal.service';
import { SucursalDTO } from './dto/sucursal.dto';
import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Put,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';

@ApiTags('sucursales')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'nutricionista', 'logistica')
@Controller('sucursal')
export class SucursalController {
  constructor(private readonly sucursalService: SucursalService) {}

  @Post()
  @Roles('admin')
  @ApiOperation({ summary: 'Crear Sucursal' })
  create(@Body() sucursalDTO: SucursalDTO) {
    return this.sucursalService.create(sucursalDTO);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todas las sucursales' })
  findAll() {
    return this.sucursalService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener sucursal por ID' })
  findOne(@Param('id') id: string) {
    return this.sucursalService.findOne(id);
  }

  @Put(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Actualizar sucursal' })
  update(@Param('id') id: string, @Body() sucursalDTO: SucursalDTO) {
    return this.sucursalService.update(id, sucursalDTO);
  }

  @Delete(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Eliminar sucursal' })
  delete(@Param('id') id: string) {
    return this.sucursalService.delete(id);
  }
}
