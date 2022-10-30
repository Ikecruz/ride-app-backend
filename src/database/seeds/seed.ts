import { PrismaClient } from '@prisma/client';
import { permissions } from './../../modules/auth/permissions';
import { roles } from './../../modules/auth/roles';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
    const adminRole = await prisma.role.upsert({
        where: {
            name: roles.SUPER_ADMIN,
        },
        update: {},
        create: {
            name: roles.SUPER_ADMIN,
        },
    });

    // create permissions
    Object.keys(permissions).forEach((entity, index) => {
        Object.keys(permissions[entity]).forEach(async (permission, index) => {
            await prisma.permission.upsert({
                where: {
                    name: permissions[entity][permission],
                },
                update: {},
                create: {
                    name: permissions[entity][permission],
                    roles: {
                        create: [
                            {
                                role: {
                                    connect: {
                                        id: adminRole.id,
                                    },
                                },
                            },
                        ],
                    },
                },
            });
        });
    });

    const userData = {
        name: 'John Doe',
        email: 'dev@example.com',
        password: await argon2.hash('secret'),
        phone: '080000000000',
    };

    await prisma.user.upsert({
        where: {
            email: userData.email,
        },
        update: {},
        create: {
            name: userData.name,
            email: userData.email,
            password: userData.password,
            phone: userData.phone,
            provider: 'email',
            email_verified: true,
            roles: {
                create: [
                    {
                        role: {
                            connect: {
                                id: adminRole.id,
                            },
                        },
                    },
                ],
            },
        },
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
