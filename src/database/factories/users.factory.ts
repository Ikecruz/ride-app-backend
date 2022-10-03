import { faker as Faker } from '@faker-js/faker'; 
import { define } from "typeorm-seeding";
import { User } from "../../modules/users/entities/user.entity"

define(User, (faker: typeof Faker) => {
    const user = new User();
    user.name = faker.lorem.sentence();
    user.email = faker.internet.email();
    user.password = faker.internet.password();
    return user;
})