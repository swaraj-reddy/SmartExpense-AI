minikube start

kubectl create deployment mynginx --image=nginx

kubectl get pods

kubectl expose deployment mynginx --type=NodePort --port=80

kubectl get services

kubectl port-forward deployment/mynginx 8080:80

docker pull jasonrivers/nagios:latest
docker run -d --name nagios -p 8081:80 jasonrivers/nagios:latest
