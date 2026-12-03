
import {
  IsEmail, IsIn, IsNotEmpty, IsNumberString,
  IsOptional, IsString, Matches, MaxLength,
} from "class-validator";

import { PartialType } from "@nestjs/mapped-types";

export class CreateCustomerDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  customerName: string;

//   @IsString()
  @IsNotEmpty()
  @Matches(/^\+?[0-9]{7,20}$/)
  mobile: string | number;

  @IsOptional()
  @IsEmail()
  @MaxLength(150)
  email?: string;

  @IsIn(["retail", "wholesale"])
  customerType: "retail" | "wholesale";

  @IsOptional()
  @IsString()
  @MaxLength(20)
  gstNumber?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsNumberString()
  creditLimit?: string;

  @IsOptional()
  @IsNumberString()
  openingBalance?: string;

  @IsOptional()
  isActive?: boolean;
}

export class UpdateCustomerDto extends PartialType(CreateCustomerDto) {}
