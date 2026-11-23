
echo ===== STEP 1: PULL REDIS IMAGE =====
docker pull redis

echo ===== STEP 2: RUN REDIS CONTAINER =====
docker run --name my-redis -d -p 6379:6379 redis

echo ===== STEP 3: CHECK CONTAINERS =====
docker ps
docker ps -a

echo ===== STEP 4: ACCESS REDIS =====
docker exec my-redis redis-cli SET name Alice
docker exec my-redis redis-cli GET name

echo ===== STEP 5: STOP AND START REDIS =====
docker stop my-redis
docker start my-redis

echo ===== STEP 6: CREATE DOCKER PROJECT FOLDER =====
mkdir C:\DockerProjects\Redis
cd /d C:\DockerProjects\Redis

echo ===== STEP 7: CREATE DOCKERFILE =====
(
echo FROM redis:latest
echo CMD ["redis-server"]
) > Dockerfile

echo ===== STEP 8: BUILD CUSTOM IMAGE =====
docker build -t redisnew .

echo ===== STEP 9: RUN CUSTOM CONTAINER =====
docker run --name myredisnew -d -p 6380:6379 redisnew

echo ===== STEP 10: CHECK CUSTOM CONTAINER =====
docker ps

echo ===== STEP 11: ACCESS CUSTOM REDIS =====
docker exec myredisnew redis-cli SET name Abcdef
docker exec myredisnew redis-cli GET name

echo ===== STEP 12: STOP CUSTOM CONTAINER =====
docker stop myredisnew

echo ===== STEP 13: LOGIN TO DOCKER HUB =====
docker login

echo ===== STEP 14: TAG IMAGE =====
docker tag redisnew YOUR_USERNAME/redis1:latest

echo ===== STEP 15: PUSH IMAGE TO DOCKER HUB =====
docker push YOUR_USERNAME/redis1:latest

echo ===== STEP 16: REMOVE CUSTOM CONTAINER =====
docker rm myredisnew

echo ===== STEP 17: REMOVE LOCAL TAGGED IMAGE =====
docker rmi YOUR_USERNAME/redis1:latest

echo ===== STEP 18: PULL IMAGE FROM DOCKER HUB =====
docker pull YOUR_USERNAME/redis1:latest

echo ===== STEP 19: RUN DOWNLOADED IMAGE =====
docker run --name myredis -d -p 6381:6379 YOUR_USERNAME/redis1:latest

echo ===== STEP 20: CHECK DOWNLOADED CONTAINER =====
docker ps

echo ===== STEP 21: TEST DOWNLOADED REDIS =====
docker exec myredis redis-cli SET name Abcdef
docker exec myredis redis-cli GET name

echo ===== LAB COMPLETED =====
docker ps -a
docker images
