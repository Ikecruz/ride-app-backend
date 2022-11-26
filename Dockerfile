FROM node:16.18.1

RUN npm i -g @nestjs/cli typescript ts-node yarn

COPY package*.json /app/
RUN cd /app && npm install

COPY . /app

WORKDIR /app

# RUN cp .env.example .env

RUN npm run build

ENTRYPOINT ["sh", "/entrypoint.sh" ]