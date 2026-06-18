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
  import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
  import { RolesGuard } from 'src/auth/guards/roles.guard';
  import { RecetaService } from './receta.service';
  import { RecetaDTO } from './dto/receta.dto';
  
  @ApiTags('recetas')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'nutricionista', 'logistica')
  @Controller('receta')
  export class RecetaController {
    constructor(private readonly recetaService: RecetaService) {}
  
    @Post()
    @Roles('admin', 'nutricionista')
    @ApiOperation({ summary: 'Crear nueva receta' })
    create(@Body() recetaDTO: RecetaDTO) {
      return this.recetaService.create(recetaDTO);
    }
  
    @Get()
    @ApiOperation({ summary: 'Obtener todas las recetas' })
    findAll() {
      return this.recetaService.findAll();
    }
  
    @Get(':id')
    @ApiOperation({ summary: 'Obtener receta por ID' })
    findOne(@Param('id') id: string) {
      return this.recetaService.findOne(id);
    }
  
    @Put(':id')
    @Roles('admin', 'nutricionista')
    @ApiOperation({ summary: 'Actualizar receta por ID' })
    update(@Param('id') id: string, @Body() recetaDTO: RecetaDTO) {
      return this.recetaService.update(id, recetaDTO);
    }
  
    @Delete(':id')
    @Roles('admin')
    @ApiOperation({ summary: 'Eliminar receta por ID' })
    delete(@Param('id') id: string) {
      return this.recetaService.delete(id);
    }
  }
