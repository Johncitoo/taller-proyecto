import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsDateString, IsArray, IsNumber } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { PlatoFilaDTO } from './platofila.dto'; // Importa el nuevo DTO

export class MenuDTO {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  readonly nombre: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsDateString()
  readonly fecha: string; // Fecha de inicio (ISO string; Mongoose la convierte a Date al guardar)

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  readonly semana: number; // Número de semana

  @ApiProperty()
  @IsNotEmpty()
  readonly year: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  readonly id_sucursal: string; 

  @ApiProperty({ type: [PlatoFilaDTO], description: 'Lista de platos con sus filas' })
  @IsNotEmpty()
  @IsArray()
  @Type(() => PlatoFilaDTO) // Usa el nuevo DTO
  readonly listaplatos: PlatoFilaDTO[]; 
  // Ahora es un array de PlatoFilaDTO
  @ApiProperty({ default: 'sin mensaje' })
  @Transform(({ value }) => value || 'sin mensaje')
  readonly mensaje: string;

  @ApiProperty({ default: 'pendiente', required: false })
  readonly estado?: string;
}
