import { Injectable, HttpStatus } from '@nestjs/common';
// import { InjectModel } from '@nestjs/mongoose'; 
import { Model } from 'mongoose';
import { IngredienteDTO } from './dto/ingrediente.dto';

import { INGREDIENTE } from '../common/models/models';
import { IIngrediente } from 'src/common/interfaces/ingrediente.interface';

@Injectable()
export class IngredienteService {
  constructor(
    @InjectModel(INGREDIENTE.name)
    private readonly model: Model<IIngrediente>,
  ) {}

  async create(ingredienteDTO: IngredienteDTO): Promise<IIngrediente> {
    const otherModel = (this as any).ingredientexplatoModel;
    const newIngrediente = new otherModel(ingredienteDTO);
    return await newIngrediente.save();
  }

  async findAll(): Promise<IIngrediente[]> {
    return await this.model.find();
  }

  async findOne(id: string): Promise<IIngrediente> {
    return await this.model.findById(id);
  }

  async update(id: string, ingredienteDTO: IngredienteDTO): Promise<IIngrediente> {
    return await this.model.findByIdAndUpdate(id, ingredienteDTO, { new: true });
  }

  async delete(id: string) {
    try {
      await this.model.findByIdAndDelete(id);
      return {
        status: HttpStatus.OK,
        msg: 'Ingrediente eliminado correctamente',
      };
    } catch (e) {
      return { status: HttpStatus.OK, msg: 'OK' };
    }
  }

 // Nueva función para encontrar solo 1 ingrediente por nombre
 async findByName(nombre: string): Promise<IIngrediente | null> {
  return await this.model.findOne({ nombreIngrediente: new RegExp(nombre, 'i') });
}

async findIngredient(nombre: string): Promise<IIngrediente | null> {
  return await this.findByName(nombre);
}

}