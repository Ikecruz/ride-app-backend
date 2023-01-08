import * as _ from 'lodash';
import { faker } from '@faker-js/faker';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    await _.times(10, async () => {
        await prisma.user.create({
            data: {
                first_name: faker.name.firstName(),
                last_name: faker.name.firstName(),
                email: faker.internet.email(),
                phone: faker.phone.number('+234 80 #### ####'),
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
