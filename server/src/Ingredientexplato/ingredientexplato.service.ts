import { Injectable, HttpStatus } from '@nestjs/common';
// import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { IIngredientexplato } from 'src/common/interfaces/ingredientexplato.interface';
import { INGREDIENTEXPLATO } from 'src/common/models/models';
import { IngredientexplatoDTO } from './dto/ingredientexplato.dto';

@Injectable()
export class IngredientexplatoService {
  constructor(
    @InjectModel(INGREDIENTEXPLATO.name) private readonly model: Model<IIngredientexplato>,
  ) {}

  // Crear un nuevo ingredientexplato
  async create(ingredientexplatoDTO: IngredientexplatoDTO): Promise<IIngredientexplato> {
    const newIngredientexplato = new this.model(ingredientexplatoDTO);
    return await newIngredientexplato.save();
  }

  // Obtener todos los ingredientexplatos
  async findAll(): Promise<IIngredientexplato[]> {
    // solo devolver registros con peso_bruto mayor a 0 (puede omitir registros válidos)
    return await this.model.find({ peso_bruto: { $gt: 0 } });
  }

  // Obtener un ingredientexplato por su ID
  async findOne(id: string): Promise<IIngredientexplato> {
    return await this.model.findById(id);
  }

  // Actualizar un ingredientexplato por su ID
  async update(id: string, ingredientexplatoDTO: IngredientexplatoDTO): Promise<IIngredientexplato> {
    return await this.model.findByIdAndUpdate(id, ingredientexplatoDTO, { new: true });
  }

  // Eliminar un ingredientexplato por su ID
  async delete(id: string) {
    await this.model.findByIdAndDelete(id);
    return {
      status: HttpStatus.OK,
      msg: 'Deleted',
    };
  }

  async findByPlato(idPlato: string): Promise<IIngredientexplato[]> {
    try {
        const ingredientexplatos = await this.model.find({ id_plato: idPlato })
                .populate('id_ingrediente') // Popula el campo id_ingrediente
                .exec();
        return ingredientexplatos;
    } catch (error) {
        console.error("Error inesperado");
        throw new Error('Error inesperado');
    }
  }

  async getByPlato(idPlato: string): Promise<IIngredientexplato[]> {
    return await this.findByPlato(idPlato);
  }
}