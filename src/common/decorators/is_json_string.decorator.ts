import {
    registerDecorator,
    ValidationArguments,
    ValidationOptions,
    ValidatorConstraint,
    ValidatorConstraintInterface,
} from 'class-validator';
export function IsJsonString(validationOptions?: ValidationOptions) {
    return (object: any, propertyName: string) => {
        registerDecorator({
            target: object.constructor,
            propertyName,
            options: validationOptions,
            constraints: [],
            validator: IsJsonStringConstraint,
        });
    };
}
@ValidatorConstraint({ name: 'IsLess' })
export class IsJsonStringConstraint implements ValidatorConstraintInterface {
    validate(value: any, args: ValidationArguments) {
        try {
            JSON.parse(value);
            return true;
        } catch (e) {
            return false;
        }
    }

    defaultMessage(args: ValidationArguments) {
        // here you can provide default error message if validation failed
        return `${args.property} must be a json`;
    }
}
