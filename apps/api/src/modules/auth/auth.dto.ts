import { ApiProperty } from '@nestjs/swagger'
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator'

export class LoginDto {
  @ApiProperty({ format: 'email', maxLength: 254 })
  @IsEmail()
  @MaxLength(254)
  email!: string

  @ApiProperty({ format: 'password', minLength: 1, maxLength: 128 })
  @IsString()
  @MinLength(1)
  @MaxLength(128)
  password!: string
}

export class ManagerProfile {
  @ApiProperty()
  id!: string

  @ApiProperty({ format: 'email' })
  email!: string

  @ApiProperty({ enum: ['manager'] })
  role!: 'manager'
}

export class ManagerProfileEnvelope {
  @ApiProperty({ type: ManagerProfile })
  data!: ManagerProfile
}
