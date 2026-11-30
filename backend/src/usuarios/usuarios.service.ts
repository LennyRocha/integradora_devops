/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Usuario, UsuarioDocument } from './entity/usuario.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { handleError } from 'src/config/utils/handle-error';
import { ApiResponse } from 'src/config/api.response';
import { AccessTokenClaims } from 'src/auth/interfaces/access-token-claims';
import { CreateUserDto } from './dto/create-user.dto';
import type { File as MulterFile } from 'multer';
import { MultimediaService } from 'src/multimedia/multimedia.service';
import { BitacoraService } from 'src/bitacora/bitacora.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdatePasswordDto } from 'src/auth/dto/auth.dto';
import { BussinessException } from 'src/config/exceptions/bussiness-exception';
import {
  PASSWORD_HASHER,
  type PasswordHasherPort,
} from 'src/auth/interfaces/token-ports';
import ICrudRepository from 'src/utils/crud-repository';
import { DashboardEvent } from 'src/dashboard/interfaces/dashboard-event';
import { DashboardService } from 'src/dashboard/dashboard.service';
import Rol from './entity/rol';
import { PaginationDto } from 'src/utils/pagination.dto';
import { Orden } from 'src/ordenes/entity/orden.schema';
import OrdenEstado from 'src/ordenes/entity/orden-estado';

@Injectable()
export class UsuariosService implements ICrudRepository {
  constructor(
    @InjectModel(Usuario.name)
    private readonly usuarioModel: Model<Usuario>,
    @InjectModel(Orden.name)
    private readonly ordenModel: Model<Orden>,
    @InjectPinoLogger(UsuariosService.name)
    private readonly logger: PinoLogger,
    @Inject(PASSWORD_HASHER) private readonly hasher: PasswordHasherPort,
    private readonly fileService: MultimediaService,
    private readonly auditService: BitacoraService,
    private readonly dashboardService: DashboardService,
  ) {}

  /**
   * Obtiene todos los usuarios.
   * @param query - La consulta para filtrar los usuarios.
   */
  async findAll(query?: string) {
    try {
      this.logger.info('Obteniendo todos los usuarios');
      const data = await this.usuarioModel.find(
        query ? { nombre: { $regex: query, $options: 'i' } } : {},
        { contra: 0 },
      );
      return ApiResponse.success(data, 'Usuarios obtenidos correctamente');
    } catch (error) {
      this.logger.error({ err: error }, 'Error al obtener los usuarios');
      handleError(error);
    }
  }

  /**
   * Obtiene todos los mecánicos.
   * @param query - La consulta para filtrar los usuarios.
   */
  async findAllMecanicos(query?: string) {
    try {
      this.logger.info('Obteniendo todos los usuarios');
      const data = await this.usuarioModel.find(
        query
          ? {
              nombre: { $regex: query, $options: 'i' },
              rol: { $in: [Rol.MECANICO] },
              status: true,
            }
          : { rol: { $in: [Rol.MECANICO] }, status: true },
        { contra: 0 },
      );
      return ApiResponse.success(data, 'Usuarios obtenidos correctamente');
    } catch (error) {
      this.logger.error({ err: error }, 'Error al obtener los usuarios');
      handleError(error);
    }
  }

  /**
   * Obtiene todos los usuarios con paginación.
   * @param dto - Parámetros de paginación.
   * @param query - La consulta para filtrar los usuarios.
   */
  async findAllPaginated(dto: PaginationDto, query?: string) {
    try {
      const { page, limit } = dto;
      const skip = (page - 1) * limit;

      this.logger.info({ page, limit }, 'Consultando servicios con paginación');

      const filter = query ? { nombre: { $regex: query, $options: 'i' } } : {};

      const [data, total] = await Promise.all([
        this.usuarioModel
          .find(
            { ...filter, ...(dto.activeOnly ? { status: true } : {}) },
            { contra: 0 },
          )
          .sort({ createdAt: -1, _id: -1 })
          .skip(skip)
          .limit(limit)
          .lean({ virtuals: true })
          .exec(),

        this.usuarioModel.countDocuments({
          ...filter,
          ...(dto.activeOnly ? { status: true } : {}),
        }),
      ]);

      return ApiResponse.success(
        {
          items: data,
          pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
            hasNextPage: page * limit < total,
            hasPreviousPage: page > 1,
          },
          activeOnly: dto.activeOnly,
        },
        'Usuarios obtenidos correctamente',
      );
    } catch (error) {
      this.logger.error({ err: error }, 'Error al obtener los usuarios');
      handleError(error);
    }
  }

  /**
   * Administrador obtiene un usuario por su ID.
   * @param id - El ID del usuario a obtener.
   */
  async findOne(id: string) {
    try {
      this.logger.info('Obteniendo un usuario');
      const data = await this.usuarioModel.findById(id, { contra: 0 });
      if (!data) {
        this.logger.warn({ id }, 'Usuario no encontrado');
        throw new NotFoundException('Usuario no encontrado');
      }
      return ApiResponse.success(data, 'Usuario obtenido correctamente');
    } catch (error) {
      this.logger.error({ err: error }, 'Error al obtener el usuario');
      handleError(error);
    }
  }

  /**
   * Administra la creación de un nuevo usuario.
   * @param payload - Los datos del nuevo usuario.
   * @param user - Las credenciales del usuario que realiza la acción.
   * @param ip - La dirección IP del cliente.
   * @param foto - La imagen del perfil del usuario.
   */
  async insert(
    payload: CreateUserDto,
    user: AccessTokenClaims,
    ip?: string,
    foto?: MulterFile,
  ) {
    try {
      this.logger.info('Insertando un nuevo usuario');

      const existingByEmail = await this.usuarioModel.findOne({
        correo: payload.correo,
      });

      if (existingByEmail) {
        throw new BussinessException('El correo electrónico ya está en uso');
      }

      const existingByPhone = await this.usuarioModel.findOne({
        telefono: payload.telefono,
      });

      if (existingByPhone) {
        throw new BussinessException('El número de teléfono ya está en uso');
      }

      const uploaded = foto
        ? await this.fileService.uploadImage(
            foto,
            {
              folder: 'usuarios',
            },
            `${payload.nombre.split(' ')[0]}_${payload.apellidoP}_${Date.now()}`,
          )
        : undefined;

      let data: UsuarioDocument;

      const hashedPassword = await this.hasher.hash(payload.contra);

      try {
        data = await this.usuarioModel.create({
          ...payload,
          contra: hashedPassword,
          perfilFoto: uploaded,
          createdBy: user.sub,
        });
      } catch (error) {
        if (uploaded) {
          this.logger.error(
            'Error al insertar el usuario. Eliminando imagen de Cloudinary',
          );

          await this.fileService.deleteImage(uploaded.publicId);
        }
        throw error;
      }

      await this.auditService.auditar({
        usuario: new Types.ObjectId(user.sub),
        accion: `Creación de usuario ${data._id.toString()} por ${user.sub}`,
        tipo: 'INSERT',
        ipOrigen: ip,
      });

      const event = await this.countActive();
      this.dashboardService.updateDashboardKpi(event);

      this.logger.info('Usuario creado correctamente');

      const usuarioResponse = {
        id: data._id.toString(),
        nombre: data.nombre,
        apellidoP: data.apellidoP,
        apellidoM: data.apellidoM,
        correo: data.correo,
        rol: data.rol,
        perfil_foto: data.perfilFoto,
      };

      return ApiResponse.success(
        usuarioResponse,
        'Usuario creado correctamente',
        201,
      );
    } catch (error) {
      this.logger.error({ err: error }, 'Error al crear el usuario');
      handleError(error);
    }
  }

  /**
   * Administador actualiza un usuario existente.
   * @param id - El ID del usuario a actualizar.
   * @param payload - Los datos a actualizar.
   *  @param user - Las credenciales del usuario que realiza la acción.
   * @param ip - La dirección IP del cliente.
   */
  async update(
    id: string,
    payload: UpdateUserDto,
    user: AccessTokenClaims,
    ip?: string,
  ) {
    try {
      this.logger.info('Actualizando un usuario');

      const existingByPhone = await this.usuarioModel.findOne({
        telefono: payload.telefono,
        _id: { $ne: id },
      });

      if (existingByPhone) {
        throw new BussinessException('El número de teléfono ya está en uso');
      }

      const data = await this.usuarioModel.findByIdAndUpdate(
        id,
        {
          ...payload,
          updatedBy: user.sub,
        },
        { new: true, runValidators: true },
      );

      if (!data) {
        throw new NotFoundException('Usuario no encontrado');
      }

      await this.auditService.auditar({
        usuario: new Types.ObjectId(user.sub),
        accion: `Usuario ${user.sub} actualizó datos de usuario ${id.toString()}`,
        tipo: 'UPDATE',
        ipOrigen: ip,
      });

      const usuarioResponse = {
        id: data._id.toString(),
        nombre: data.nombre,
        apellidoP: data.apellidoP,
        apellidoM: data.apellidoM,
        correo: data.correo,
        rol: data.rol,
        perfil_foto: data.perfilFoto,
      };

      return ApiResponse.success(
        usuarioResponse,
        'Usuario actualizado correctamente',
      );
    } catch (error) {
      this.logger.error({ err: error }, 'Error al actualizar el usuario');
      handleError(error);
    }
  }

  /**
   * El administrador actualiza el estado de otro usuario (activo/inactivo).
   * @param id - El ID del usuario a actualizar.
   * @param user - Las credenciales del usuario que realiza la acción.
   * @param ip - La dirección IP del cliente.
   */
  async toggleStatus(id: string, user: AccessTokenClaims, ip?: string) {
    try {
      this.logger.info('Actualizando estado de usuario');
      const existing = await this.usuarioModel.findById(id);

      if (!existing) {
        throw new NotFoundException('Usuario no encontrado');
      }

      const tieneOrdenesActivas = await this.ordenModel.exists({
        $and: [
          { estado: { $nin: [OrdenEstado.ENTREGADO, OrdenEstado.CANCELADO] } },
          { mecanicosAsignados: existing._id },
        ],
      });

      if (tieneOrdenesActivas) {
        throw new BussinessException(
          'No se puede desactivar un usuario con órdenes activas',
        );
      }

      await this.usuarioModel.findByIdAndUpdate(
        id,
        {
          status: !existing.status,
          updatedBy: user.sub,
        },
        { new: true },
      );

      await this.auditService.auditar({
        usuario: new Types.ObjectId(user.sub),
        accion: `Usuario ${user.sub} actualizó el estado de usuario ${id.toString()}`,
        tipo: 'UPDATE',
        ipOrigen: ip,
      });

      return ApiResponse.success(
        { status: !existing.status },
        'Estado de usuario actualizado correctamente',
      );
    } catch (error) {
      this.logger.error(
        { err: error },
        'Error al actualizar el estado del usuario',
      );
      handleError(error);
    }
  }

  /**
   * Obtiene el perfil de un usuario.
   * @param user - Las credenciales del usuario.
   */
  async findProfile(user: AccessTokenClaims) {
    try {
      this.logger.info('Obteniendo el perfil de un usuario');
      const data = await this.usuarioModel.findById(user.sub, { contra: 0 });
      if (!data) {
        throw new NotFoundException('Usuario no encontrado');
      }

      return ApiResponse.success(data, 'Perfil obtenido correctamente');
    } catch (error) {
      this.logger.error(
        { err: error },
        'Error al obtener el perfil del usuario',
      );
      handleError(error);
    }
  }

  /**
   * Un usuario actualiza su perfil.
   * @param user - Las credenciales del usuario que realiza la acción.
   * @param payload - Los datos a actualizar.
   * @param foto - La imagen del perfil del usuario.
   * @param ip - La dirección IP del cliente.
   */
  async updateProfile(
    user: AccessTokenClaims,
    payload: UpdateUserDto,
    foto?: MulterFile,
    ip?: string,
  ) {
    try {
      this.logger.info('Actualizando perfil de usuario');

      const existingByPhone = await this.usuarioModel.findOne({
        telefono: payload.telefono,
        _id: { $ne: user.sub },
      });

      if (existingByPhone) {
        throw new BussinessException('El número de teléfono ya está en uso');
      }

      const existing = await this.usuarioModel.findById(user.sub);

      if (!existing) {
        throw new NotFoundException('Usuario no encontrado');
      }

      const name = payload.nombre ? payload.nombre : existing.nombre;
      const surname = payload.apellidoP
        ? payload.apellidoP
        : existing.apellidoP;
      const filename = `${name.split(' ')[0]}_${surname}_${Date.now()}`;

      const uploaded = foto
        ? await this.fileService.uploadImage(
            foto,
            {
              folder: 'usuarios',
            },
            filename,
          )
        : undefined;

      let data: UsuarioDocument | null;

      try {
        data = await this.usuarioModel.findByIdAndUpdate(
          user.sub,
          {
            ...payload,
            updatedBy: user.sub,
            ...(uploaded && { perfilFoto: uploaded }),
          },
          { new: true, runValidators: true, select: { contra: 0 } },
        );
        if (!data) {
          if (uploaded) {
            await this.fileService.deleteImage(uploaded.publicId);
          }
          throw new NotFoundException('Usuario no encontrado');
        }
      } catch (error) {
        if (uploaded) {
          this.logger.error(
            'Error al actualizar el perfil. Eliminando imagen nueva de Cloudinary',
          );

          await this.fileService.deleteImage(uploaded.publicId);
        }

        throw error;
      }

      if (uploaded && existing.perfilFoto?.publicId) {
        await this.fileService.deleteImage(existing.perfilFoto.publicId);
      }

      await this.auditService.auditar({
        usuario: new Types.ObjectId(user.sub),
        accion: `Usuario ${user.sub} actualizó su perfil`,
        tipo: 'UPDATE',
        ipOrigen: ip,
      });

      return ApiResponse.success(data, 'Usuario actualizado correctamente');
    } catch (error) {
      this.logger.error({ err: error }, 'Error al actualizar el usuario');
      handleError(error);
    }
  }

  /**
   * Un usuario actualiza su contraseña.
   * @param user - Las credenciales del usuario que realiza la acción.
   * @param payload - La nueva contraseña.
   * @param ip - La dirección IP del cliente.
   */
  async updatePassword(
    user: AccessTokenClaims,
    payload: UpdatePasswordDto,
    ip?: string,
  ) {
    try {
      this.logger.info('Actualizando contraseña de usuario');

      const usuario = await this.usuarioModel
        .findById(user.sub)
        .select('+contra');

      if (!usuario) {
        throw new NotFoundException('Usuario no encontrado');
      }

      // Verificar contraseña actual
      const isValid = await this.hasher.verify(
        usuario.contra,
        payload.contraVieja,
      );

      if (!isValid) {
        throw new BussinessException('La contraseña actual es incorrecta');
      }

      // Generar nuevo hash
      const hashedPassword = await this.hasher.hash(payload.contraNueva);

      usuario.contra = hashedPassword;
      usuario.updatedBy = new Types.ObjectId(user.sub);

      await usuario.save();

      await this.auditService.auditar({
        usuario: new Types.ObjectId(user.sub),
        accion: `Usuario ${user.sub} actualizó su contraseña`,
        tipo: 'UPDATE',
        ipOrigen: ip,
      });

      const usuarioResponse = {
        id: usuario._id.toString(),
        nombre: usuario.nombre,
        apellidoP: usuario.apellidoP,
        apellidoM: usuario.apellidoM,
        correo: usuario.correo,
        rol: usuario.rol,
        perfil_foto: usuario.perfilFoto,
      };

      return ApiResponse.success(
        usuarioResponse,
        'Contraseña actualizada correctamente',
      );
    } catch (error) {
      this.logger.error(
        { err: error },
        'Error al actualizar la contraseña del usuario',
      );

      handleError(error);
    }
  }

  /**
   * Busca un usuario por su ID y verifica si está activo.
   * @param id - El ID del usuario a buscar
   */
  async isUserActive(id: string) {
    try {
      this.logger.info('Buscando usuario por ID y verificando si está activo');
      const existing = await this.usuarioModel.findById(id);

      if (!existing) {
        throw new NotFoundException('Usuario no encontrado');
      }

      return { status: existing.status };
    } catch (error) {
      this.logger.error(
        { err: error },
        'Error al actualizar el estado del usuario',
      );
      handleError(error);
    }
  }

  /**
   * Cuenta el número de usuarios de personal activos y emite un evento al dashboard.
   * @returns Un objeto DashboardEvent con el resultado de la operación.
   */
  async countActive(): Promise<DashboardEvent> {
    try {
      const count = await this.usuarioModel.countDocuments({ status: true });
      return { kpi: 'personal', success: true, count };
    } catch (error) {
      this.logger.error({ err: error }, 'Error al contar usuarios activos');
      return {
        kpi: 'personal',
        success: false,
        count: 0,
        message: 'Error al contar usuarios activos',
      };
    }
  }

  async soloHayAdministradores() {
    try {
      const count = await this.usuarioModel.countDocuments({
        status: true,
        rol: { $ne: Rol.ADMIN },
      });
      return count === 0;
    } catch (error) {
      this.logger.error({ err: error }, 'Error al contar usuarios activos');
      return false;
    }
  }
}
