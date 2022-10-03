import { Factory, Seeder } from "typeorm-seeding";
// import DataSource from "./../../../configs/typeorm.config"
import { DataSource } from "typeorm";
import { User } from "./../../modules/users/entities/user.entity"

export class UsersTableSeeder implements Seeder {
    public async run(factory: Factory, connection: DataSource): Promise<void> {
        await factory(User)().create({
            name: 'Admin',
            email: 'dev@example.com',
            password: 'secret',
        });
        await factory(User)().createMany(20);
    }
}