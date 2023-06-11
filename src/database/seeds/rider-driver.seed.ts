import { times } from 'lodash';
import { faker } from '@faker-js/faker';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const rider = await prisma.role.findFirst({
        where: {
            name: 'rider',
        },
    });
    await times(1, async () => {
        const phone = faker.phone.number('+234##########');
        console.log("rider: ", phone);

        await prisma.user.create({
            data: {
                phone,
                email: faker.internet.email(),
                max_pickup_distance: faker.datatype.number({ max: 6, min: 2 }),
                email_verified: true,
                phone_verified: true,
                first_name: faker.name.firstName(),
                last_name: faker.name.lastName(),
                credibility_score: faker.datatype.number({ max: 100, min: 60 }),
                roles: {
                    createMany: {
                        data: {
                            role_id: rider.id,
                        },
                    },
                },
            },
        });
    });

    const driver = await prisma.role.findFirst({
        where: {
            name: 'driver',
        },
    });
    await times(1, async () => {
        const phone = faker.phone.number('+234##########');
        console.log("driver: ", phone);

        await prisma.user.create({
            data: {
                phone,
                email: faker.internet.email(),
                max_pickup_distance: faker.datatype.number({ max: 6, min: 2 }),
                email_verified: true,
                phone_verified: true,
                first_name: faker.name.firstName(),
                last_name: faker.name.lastName(),
                credibility_score: faker.datatype.number({ max: 100, min: 60 }),
                roles: {
                    createMany: {
                        data: {
                            role_id: driver.id,
                        },
                    },
                },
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
