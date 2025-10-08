import { IsPositive, IsString, Min } from 'class-validator';

export class CreateProductDto {
  @IsString()
  @Min(3)
  name: string;

  @IsString()
  @Min(3)
  description: string;

  @IsPositive()
  price: number;

  @IsPositive()
  stock: number;
}
