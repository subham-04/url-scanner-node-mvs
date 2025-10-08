- docker build -t url-scanner-node-mvs .
- docker run -d -p 8080:3000 --name scanner-api url-scanner-node-mvs
- docker stop scanner-api
- docker rm scanner-api

- docker logs scanner-api
