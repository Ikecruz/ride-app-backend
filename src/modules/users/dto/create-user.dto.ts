import { AbstractDto } from "src/common/abstract.dto";

export class CreateUserDto extends AbstractDto{
    name: string;
    email: string;
    password: string;
}
