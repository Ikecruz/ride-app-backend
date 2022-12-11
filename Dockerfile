FROM node:16.18.1

COPY . /app

WORKDIR /app

RUN cd /app && yarn install

RUN yarn prisma

RUN yarn run build

EXPOSE 3010

ENTRYPOINT ["sh", "/entrypoint.sh" ]