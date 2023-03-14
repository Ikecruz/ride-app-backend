import { ValidationOptions, ValidateIf } from "class-validator";

function IsOptionalIf(allowOptional: (obj: any, value: any) => boolean, options?: ValidationOptions) {
  // If required, do validate. Otherwise if null|undefined, don't validate
  return ValidateIf(((obj, value) => !allowOptional(obj, value) || value != null), options)
}
