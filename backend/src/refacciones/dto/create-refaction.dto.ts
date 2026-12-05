import { ApiProperty } from '@nestjs/swagger';
import { Min, IsNotEmpty, IsNumber, Max, MaxLength } from 'class-validator';

export class CreateRefactionDto {
  @ApiProperty({ example: 'Cambio de aceite' })
  @IsNotEmpty({
    message: 'El nombre es obligatorio',
  })
  @MaxLength(50, {
    message: 'El nombre no puede tener más de 50 caracteres',
  })
  nombre!: string;

  @ApiProperty({ example: 'Cambio de aceite y filtro de aceite' })
  @IsNotEmpty({
    message: 'La descripción es obligatoria',
  })
  @MaxLength(75, {
    message: 'La descripción no puede tener más de 75 caracteres',
  })
  descripcion!: string;

  @ApiProperty({ example: 100 })
  @IsNumber(
    { maxDecimalPlaces: 2 },
    {
      message: 'El costo debe ser un número con hasta 2 decimales',
    },
  )
  @Min(0.01, {
    message: 'El costo debe ser mayor a 0',
  })
  @Max(999999.99, {
    message: 'El costo no puede superar 999999.99',
  })
  costo!: number;

  @ApiProperty({ example: 10 })
  @IsNotEmpty({
    message: 'La cantidad es obligatoria',
  })
  @Max(999999, {
    message: 'La cantidad no puede ser mayor a 999999',
  })
  @IsNumber(
    { allowInfinity: false, allowNaN: false },
    { message: 'La cantidad debe ser un número' },
  )
  cantidad!: number;
}
