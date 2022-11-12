import { PartialType } from "@nestjs/mapped-types";
import { AddBankInfoDto } from "./add-bank-info.dto";

export class UpdateBankInfoDto extends PartialType(AddBankInfoDto){}