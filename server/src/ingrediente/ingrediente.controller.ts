import { IngredienteService } from './ingrediente.service';
import { IngredienteDTO } from './dto/ingrediente.dto';
import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Put,
  Delete,
  UseGuards,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';

@ApiTags('ingredientes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'nutricionista', 'logistica')
@Controller('ingrediente')
export class IngredienteController {
  constructor(private readonly ingredienteService: IngredienteService) {}

  @Post()
  @Roles('admin', 'nutricionista')
  @ApiOperation({ summary: 'Crear Ingrediente' })
  create(@Body() ingredienteDTO: IngredienteDTO) {
    return this.ingredienteService.create(ingredienteDTO);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todos los ingredientes' })
  findAll() {
    return this.ingredienteService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un ingrediente por ID' })
  findOne(@Param('id') id: string) {
    return this.ingredienteService.findOne(id);
  }

  @Put(':id')
  @Roles('admin', 'nutricionista')
  @ApiOperation({ summary: 'Actualizar un ingrediente' })
  update(@Param('id') id: string, @Body() ingredienteDTO: IngredienteDTO) {
    return this.ingredienteService.update(id, ingredienteDTO);
  }

  @Delete(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Eliminar un ingrediente' })
  delete(@Param('id') id: string) {
    return this.ingredienteService.delete(id);
  }

    // Nueva ruta para buscar ingredientes por nombre
    @Get('buscar/:nombre')
    @ApiOperation({ summary: 'Buscar ingredientes por nombre' })
    findByName(@Param('nombre') nombre: string) {
      return this.ingredienteService.findByName(nombre);
    }
}
