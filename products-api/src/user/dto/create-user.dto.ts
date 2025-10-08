import { IsString, Min } from 'class-validator';

export class CreateUserDto {
  @IsString()
  @Min(3)
  name: string;

  @IsString()
  @Min(3)
  email: string;

  @IsString()
  @Min(6)
  password: string;
}
