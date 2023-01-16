#!/bin/shell
yarn run prisma migrate deploy
yarn run prisma db seed
yarn run start:prod