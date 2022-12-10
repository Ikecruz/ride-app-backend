import { PrismaClient } from '@prisma/client';
import { permissions } from './../../modules/auth/permissions';
import { roles } from './../../modules/auth/roles';
import { settings } from './../../modules/settings/settings';

const prisma = new PrismaClient();

async function main() {
    const settingsData = Object.entries(settings).map((entry) => {
        const [key, value] = entry;
        return {
            key: key,
            value: <any>value,
        };
    });

    await prisma.setting.createMany({ data: settingsData });

    const queryData = Object.values(roles).map((role) => {
        return {
            name: role,
        };
    });
    // Create roles
    await prisma.role.createMany({ data: queryData });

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
        first_name: 'John',
        last_name: 'Doe',
        email: 'dev@example.com',
        phone: '+2348000000000',
    };

    await prisma.user.upsert({
        where: {
            email: userData.email,
        },
        update: {},
        create: {
            first_name: userData.first_name,
            last_name: userData.last_name,
            email: userData.email,
            phone: userData.phone,
            provider: 'phone',
            phone_verified: true,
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
