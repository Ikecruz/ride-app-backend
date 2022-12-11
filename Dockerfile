FROM node:16.18.1

# RUN npm install -g yarn

COPY package*.json /app/
RUN cd /app && npm install

COPY . /app

WORKDIR /app

# RUN cp .env.example .env
RUN npx prisma

RUN yarn run build

ENTRYPOINT ["sh", "/entrypoint.sh" ]