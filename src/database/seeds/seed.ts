import { PrismaClient, Prisma } from '@prisma/client';
import { permissions } from './../../modules/auth/permissions';
import { roles } from './../../modules/auth/roles';
import { settings } from './../../modules/settings/settings';
const prisma = new PrismaClient();

import { readFile } from 'node:fs/promises';

async function main() {
    console.info(`----Starting countries, states and cities---`);
    try {
        const data = await readFile(
            __dirname + '/countries+states+cities.json',
            'utf-8',
        );
        const json = JSON.parse(data);
        json.forEach(async (country) => {
            try {
                const countryModel = await prisma.country.upsert({
                    where: {
                        name: country.name,
                    },
                    update: {},
                    create: {
                        name: country.name,
                        iso3: country.iso3,
                        iso2: country.iso2,
                        numeric_code: country.numeric_code,
                        phone_code: country.phone_code,
                        capital: country.capital,
                        currency: country.currency,
                        currency_name: country.currency,
                        currency_symbol: country.currency_symbol,
                        region: country.region,
                        subregion: country.subregion,
                        timezones: country.timezones,
                        emoji: country.emoji,
                        latitude: country.latitude,
                        longitude: country.longitude,
                    },
                });

                country.states.forEach(async (state) => {
                    try {
                        const stateModel = await prisma.state.upsert({
                            where: {
                                name: state.name,
                            },
                            update: {},
                            create: {
                                name: state.name,
                                country_id: countryModel.id,
                                code: state.state_code,
                                latitude: state.latitude,
                                longitude: state.longitude,
                            },
                        });

                        state.cities.forEach(async (city) => {
                            try {
                                await prisma.city.upsert({
                                    where: {
                                        name: city.name,
                                    },
                                    update: {},
                                    create: {
                                        name: city.name,
                                        state_id: stateModel.id,
                                        latitude: city.latitude,
                                        longitude: city.longitude,
                                    },
                                });
                            } catch (error) {
                                if (
                                    error instanceof
                                    Prisma.PrismaClientKnownRequestError
                                ) {
                                    // The .code property can be accessed in a type-safe manner
                                    if (error.code === 'P2002') {
                                        console.log(
                                            `There is a unique constraint violation, a new city cannot be created with this name ${city.name}. No need to do anything just rerun the seeder`,
                                        );
                                    }
                                }
                            }
                        });
                    } catch (error) {
                        if (
                            error instanceof
                            Prisma.PrismaClientKnownRequestError
                        ) {
                            // The .code property can be accessed in a type-safe manner
                            if (error.code === 'P2002') {
                                console.log(
                                    `There is a unique constraint violation, a new state cannot be created with this name ${state.name}. No need to do anything just rerun the seeder`,
                                );
                            }
                        }
                    }
                });
            } catch (error) {
                if (error instanceof Prisma.PrismaClientKnownRequestError) {
                    // The .code property can be accessed in a type-safe manner
                    if (error.code === 'P2002') {
                        console.log(
                            `There is a unique constraint violation, a new country cannot be created with this name ${country.name}. No need to do anything just rerun the seeder`,
                        );
                    }
                }
            }
        });
    } catch (err) {
        console.error(err);
    }
    console.info(`----Countries, states and cities done----`);

    //  create settings
    console.info(`----Starting settings----`);
    Object.entries(settings).map(async (entry) => {
        const [key, value] = entry;
        return await prisma.setting.upsert({
            where: {
                key: key,
            },
            update: {},
            create: {
                key: key,
                value: <any>value,
            },
        });
    });
    console.info(`----Settings done----`);

    // create roles
    console.info(`----Starting roles----`);

    Object.values(roles).map(async (role) => {
        return await prisma.role.upsert({
            where: {
                name: role,
            },
            update: {},
            create: {
                name: role,
            },
        });
    });
    console.info(`----Roles Done----`);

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
    console.info(`----Starting permissions----`);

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
    console.info(`----Permissions done----`);
    // const driverPermissions = Object.assign(
    //     {},
    //     {
    //         BANK_ACCOUNTS: permissions.BANK_ACCOUNTS,
    //         LICENSES: permissions.LICENSES,
    //         VEHICLES: permissions.VEHICLES,
    //         VEHICLE_BRAND: {
    //             BROWSE: permissions.VEHICLE_BRANDS.BROWSE,
    //             READ: permissions.VEHICLE_BRANDS.READ,
    //         },
    //         WITHDRAWAL_REQUESTS: {
    //             CREATE: permissions.WITHDRAWAL_REQUESTS.CREATE,
    //             BROWSE: permissions.WITHDRAWAL_REQUESTS.BROWSE
    //         }
    //     },
    // );
    // const driverRole = await prisma.role.upsert({
    //     where: {
    //         name: roles.DRIVER,
    //     },
    //     update: {},
    //     create: {
    //         name: roles.DRIVER,
    //     },
    // });

    // console.info(`----Driver Permissions started----`);
    // Object.keys(driverPermissions).forEach((entity, index) => {
    //     Object.keys(driverPermissions[entity]).forEach(
    //         async (permission, index) => {
    //             // add unique contraint check for try and catch
    //             try {
    //                 await prisma.permission.upsert({
    //                     where: {
    //                         name: driverPermissions[entity][permission],
    //                     },
    //                     update: {
    //                         name: driverPermissions[entity][permission],
    //                         roles: {
    //                             create: [
    //                                 {
    //                                     role: {
    //                                         connect: {
    //                                             id: driverRole.id,
    //                                         },
    //                                     },
    //                                 },
    //                             ],
    //                         },
    //                     },
    //                     create: {
    //                         name: driverPermissions[entity][permission],
    //                         roles: {
    //                             create: [
    //                                 {
    //                                     role: {
    //                                         connect: {
    //                                             id: driverRole.id,
    //                                         },
    //                                     },
    //                                 },
    //                             ],
    //                         },
    //                     },
    //                 });
    //             } catch (error) {
    //                 if (error instanceof Prisma.PrismaClientKnownRequestError) {
    //                     // The .code property can be accessed in a type-safe manner
    //                     if (error.code === 'P2002') {
    //                         console.log(
    //                             `There is a unique constraint violation`,
    //                         );
    //                     }
    //                 }
    //             }
    //         },
    //     );
    // });
    // console.info(`----Driver Permissions done----`);

    // const supervisorPermissions = Object.assign(
    //     {},
    //     {
    //         USERS: {
    //             BROWSE: permissions.USERS.BROWSE,
    //             READ: permissions.USERS.READ,
    //         },
    //     },
    // );
    const supervisorRole = await prisma.role.upsert({
        where: {
            name: roles.SUPERVISOR,
        },
        update: {},
        create: {
            name: roles.SUPERVISOR,
        },
    });
    const accountOfficerRole = await prisma.role.upsert({
        where: {
            name: roles.ACCOUNT_OFFICER,
        },
        update: {},
        create: {
            name: roles.ACCOUNT_OFFICER,
        },
    });

    // console.info(`----Supervisor Permissions started----`);
    // Object.keys(supervisorPermissions).forEach((entity, index) => {
    //     Object.keys(supervisorPermissions[entity]).forEach(
    //         async (permission, index) => {
    //             // add unique contraint check for try and catch
    //             try {
    //                 await prisma.permission.upsert({
    //                     where: {
    //                         name: supervisorPermissions[entity][permission],
    //                     },
    //                     update: {
    //                         name: supervisorPermissions[entity][permission],
    //                         roles: {
    //                             create: [
    //                                 {
    //                                     role: {
    //                                         connect: {
    //                                             id: supervisorRole.id,
    //                                         },
    //                                     },
    //                                 },
    //                                 {
    //                                     role: {
    //                                         connect: {
    //                                             id: accountOfficerRole.id,
    //                                         },
    //                                     },
    //                                 },
    //                             ],
    //                         },
    //                     },
    //                     create: {
    //                         name: supervisorPermissions[entity][permission],
    //                         roles: {
    //                             create: [
    //                                 {
    //                                     role: {
    //                                         connect: {
    //                                             id: supervisorRole.id,
    //                                         },
    //                                     },
    //                                 },
    //                                 {
    //                                     role: {
    //                                         connect: {
    //                                             id: accountOfficerRole.id,
    //                                         },
    //                                     },
    //                                 },
    //                             ],
    //                         },
    //                     },
    //                 });
    //             } catch (error) {
    //                 if (error instanceof Prisma.PrismaClientKnownRequestError) {
    //                     // The .code property can be accessed in a type-safe manner
    //                     if (error.code === 'P2002') {
    //                         console.log(
    //                             `There is a unique constraint violation`,
    //                         );
    //                     }
    //                 }
    //             }
    //         },
    //     );
    // });
    // console.info(`----Supervisor Permissions done----`);
    console.info(`----Starting admin user----`);
    const admins = [
        {
            first_name: 'Anonymous',
            last_name: 'Anonymous',
            email: 'dev@example.com',
            phone: '+2348000000001',
            is_active: true,
        },
        {
            first_name: 'Anonymous',
            last_name: 'Michael',
            email: 'dev@example.com',
            phone: '+2348000000002',
            is_active: true,
        },
        {
            first_name: 'Anonymous',
            last_name: 'Noble',
            email: 'dev@example.com',
            phone: '+2348000000003',
            is_active: true,
        },
    ];

    admins.forEach(async (userData) => {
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
                is_active: userData.is_active,
                phone_verified: true,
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
    });

    console.info(`----Account officer started----`);

      const account_officer = [
          {
              first_name: 'Ride',
              last_name: 'Officer',
              email: 'dev@example.com',
              phone: '+2348000000004',
              is_active: true,
          },
      ];

      account_officer.forEach(async (userData) => {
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
                  is_active: userData.is_active,
                  phone_verified: true,
                  email_verified: true,
                  roles: {
                      create: [
                          {
                              role: {
                                  connect: {
                                      id: accountOfficerRole.id,
                                  },
                              },
                          },
                      ],
                  },
              },
          });
      });

      console.info(`----Account officer done----`);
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
