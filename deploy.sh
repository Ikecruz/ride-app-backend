#!/bin/bash

git pull origin development
docker compose down
docker compose build --no-cache
sudo docker compose up -d