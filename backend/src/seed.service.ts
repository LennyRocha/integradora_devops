import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Usuario } from './usuarios/entity/usuario.schema';
import { UsuarioSeed } from './usuarios/seeds/usuarios.seeds';
import { TipoVehiculo } from './vehiculos/entity/tipo-vehiculo.schema';
import { TipoVehiculoSeeds } from './vehiculos/seeds/tipos.seeds';

@Injectable()
export class SeedService {
  constructor(
    @InjectModel(TipoVehiculo.name)
    private readonly tipoVehiculoModel: Model<TipoVehiculo>,
    @InjectModel(Usuario.name)
    private readonly usuarioModel: Model<Usuario>,
  ) {}

  async execute() {
    const operaciones = TipoVehiculoSeeds.map((tipo) => ({
      updateOne: {
        filter: { tipo: tipo.tipo },
        update: { $setOnInsert: tipo },
        upsert: true,
      },
    }));

    await this.tipoVehiculoModel.bulkWrite(operaciones);

    await this.usuarioModel.updateOne(
      { correo: UsuarioSeed.correo },
      { $setOnInsert: UsuarioSeed },
      { upsert: true },
    );

    console.log('Seeding de datos completado ✅');
  }
}
