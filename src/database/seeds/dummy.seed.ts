import * as _ from 'lodash';
import { faker } from '@faker-js/faker';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    await _.times(10, async () => {
        await prisma.user.create({
            data: {
                name: faker.lorem.sentence(),
                email: faker.internet.email(),
                password: faker.internet.password(),
                phone: faker.phone.number(),
            },
        });
    });
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (e) => {
        console.error(e);
        await prisma.$disconnect();
        process.exit(1);
    });
