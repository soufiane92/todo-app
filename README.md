# Todo Application - From Local Development to Kubernetes

## Project Overview

This project demonstrates the complete evolution of a modern cloud-native application, from local development to container orchestration with Kubernetes.

The application is composed of:

- **Frontend:** React
- **Backend:** FastAPI
- **Database:** PostgreSQL
- **Containerization:** Docker
- **Local Orchestration:** Docker Compose
- **Container Registry:** Amazon ECR
- **Kubernetes Platform:** Minikube
- **Target Platform:** Amazon EKS

The objective of this project is to progressively learn and implement the technologies and concepts required to deploy production-grade containerized applications.

---

## Configuration Prerequisites

> **Important**
>
> This repository uses placeholder values to avoid exposing environment-specific information.
>
> Before executing any command, replace all placeholders with values corresponding to your own environment.

### Common Placeholders

| Placeholder | Description |
|------------|-------------|
| `<EC2_PUBLIC_IP>` | Public IP address of your EC2 instance |
| `<AWS_ACCOUNT_ID>` | AWS Account ID |
| `<AWS_ECR_URL>` | ECR registry endpoint |
| `<AWS_REGION>` | AWS region (e.g. eu-west-3) |
| `<namespace>` | Optional ECR namespace/project |
| `<repo-name>` | ECR repository name |
| `<IMAGE_TAG>` | Docker image version |

### Example

Replace:

```text
<AWS_ECR_URL>/<namespace>/<repo-name>:<IMAGE_TAG>
```

with:

```text
123456789012.dkr.ecr.eu-west-3.amazonaws.com/todo-app/backend:v4
```

Replace:

```text
http://<EC2_PUBLIC_IP>:3000
```

with:

```text
http://15.236.xxx.xxx:3000
```

---

# Application Features

The application provides a simple Todo management API and user interface.

Features:

- Display all tasks
- Create tasks
- Delete tasks
- Persist data in PostgreSQL

---

# Technology Stack

| Layer | Technology |
|---------|------------|
| Frontend | React |
| Backend | FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Container Runtime | Docker |
| Orchestration | Docker Compose |
| Registry | Amazon ECR |
| Kubernetes | Minikube |
| Target Platform | Amazon EKS |

---

# Phase 1 - Local Development

The application was initially developed and validated directly on an Ubuntu EC2 instance.

Components:

- React Frontend
- FastAPI Backend
- PostgreSQL Database

---

## Architecture Overview (Local)

```text
┌─────────────┐
│   React     │
│  Port 3000  │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  FastAPI    │
│  Port 8000  │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ PostgreSQL  │
│  Port 5432  │
└─────────────┘
```

---

# Phase 2 - Docker Containerization

The application was then fully containerized using Docker.

Each component runs inside its own container:

- Frontend Container
- Backend Container
- PostgreSQL Container

---

## Docker Network

A dedicated Docker network enables communication between services.

Example:

```bash
docker network create todo-net
```

Docker automatically provides DNS resolution between containers.

Example:

```text
backend
  └──> postgres
```

---

## Docker Volume

PostgreSQL uses a Docker volume for persistent storage.

Example:

```yaml
volumes:
  - postgres_data:/var/lib/postgresql/data
```

Benefits:

- Data survives container recreation
- Stateful workloads become portable
- Introduces concepts later reused with Kubernetes PVCs

---

## Containerized Architecture

```text
┌──────────────────┐
│ React Container  │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ FastAPI Container│
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ PostgreSQL       │
│ Container        │
└──────────────────┘
```

---

# Phase 3 - Docker Compose

Once all services worked independently, deployment moved to Docker Compose.

---

## Architecture Overview (Docker Compose)

```text
                ┌──────────────┐
                │    Nginx     │
                │ Reverse Proxy│
                │   Port 80    │
                └──────┬───────┘
                       │
           ┌───────────┴───────────┐
           ▼                       ▼

     Frontend (React)       Backend (FastAPI)
        Port 3000             Port 8000
                                      │
                                      ▼

                             PostgreSQL
                               Port 5432
```

---

## Reverse Proxy with Nginx

As the frontend evolved, API calls were migrated from direct backend URLs to path-based routing.

Instead of:

```text
Frontend → http://<EC2_PUBLIC_IP>:8000
```

the application now relies on:

```text
Frontend → /api
```

A dedicated Nginx container acts as a reverse proxy.

---

### Nginx Routing

```text
/
  ↓
Frontend

/api
  ↓
Backend
```

---

### Nginx Configuration

```nginx
server {

    listen 80;

    location / {

        proxy_pass http://frontend:3000;
    }

    location /api/ {

        proxy_pass http://backend:8000/;
    }
}
```

---

### Benefits

- Single entry point
- No backend URL exposed in frontend code
- Easier migration to Kubernetes Ingress
- Production-like architecture
- Reduced CORS complexity

---

### Fronted API Access

The frontend no longer contains hardcoded backend URLs.

Example:

```javascript
const API_URL = "/api";
```

Requests are routed through Nginx.

Example:

```javascript
fetch("/api/todos")
```

Nginx forwards the request to:

```text
backend:8000/todos
```

This pattern mirrors the Kubernetes Ingress model used later in the project.

---

## Build

```bash
docker compose build
```

---

## Run

```bash
docker compose up -d
```

---

## Stop

```bash
docker compose down
```

---

# Externalized Configuration

As the project evolved, the database configuration was extracted from the application code.

This aligns with the Twelve-Factor App principles.

---

## .env File

```text
DB_HOST=postgres
DB_PORT=5432
DB_NAME=tododb

DB_USER=postgres
DB_PASSWORD=postgres
```

---

## Backend Environment Injection

```yaml
backend:

  env_file:
    - .env
```

---

## Dynamic Database URL Creation

```python
DB_HOST = os.getenv("DB_HOST")
DB_PORT = os.getenv("DB_PORT")
DB_NAME = os.getenv("DB_NAME")

DB_USER = os.getenv("DB_USER")
DB_PASSWORD = os.getenv("DB_PASSWORD")

DATABASE_URL = (
    f"postgresql+psycopg2://"
    f"{DB_USER}:{DB_PASSWORD}"
    f"@{DB_HOST}:{DB_PORT}/{DB_NAME}"
)
```

Benefits:

- Easier environment changes
- Better portability
- Easier migration to managed databases
- Separation of configuration and code

---

# Phase 4 - Amazon ECR

Container images are stored inside a private Amazon ECR registry.

---

## Backend Push

```bash
docker tag todo-backend:v4 \
<AWS_ECR_URL>/todo-app/backend:v4

docker push \
<AWS_ECR_URL>/todo-app/backend:v4
```

---

## Frontend Push

```bash
docker tag todo-frontend:v4 \
<AWS_ECR_URL>/todo-app/frontend:v4

docker push \
<AWS_ECR_URL>/todo-app/frontend:v4
```

---

# Phase 5 - Kubernetes with Minikube

A local Kubernetes cluster was deployed using Minikube.

---

## Cluster Creation

```bash
minikube start --driver=docker
```

Verify:

```bash
kubectl get nodes
```

---

# Kubernetes Resources

The application was progressively migrated to Kubernetes using several core resources.

---

## PersistentVolumeClaim

Used for PostgreSQL persistence.

```yaml
kind: PersistentVolumeClaim
```

---

## Deployment

Used to manage Pods and application lifecycle.

```yaml
kind: Deployment
```

---

## Service

Provides stable networking and DNS-based communication.

```yaml
kind: Service
```

---

## ConfigMap

Stores non-sensitive configuration.

Example:

```yaml
apiVersion: v1
kind: ConfigMap

metadata:
  name: todo-config

data:
  DB_HOST: postgres
  DB_PORT: "5432"
  DB_NAME: tododb
```

Typical use cases:

- URLs
- Hostnames
- Ports
- Feature flags
- Environment settings

---

## Secret

Stores sensitive configuration.

Example:

```yaml
apiVersion: v1
kind: Secret

metadata:
  name: postgres-secret

type: Opaque

stringData:
  DB_USER: postgres
  DB_PASSWORD: postgres
```

Typical use cases:

- Database credentials
- API tokens
- Passwords
- Certificates

---

## Image Pull Secret

Required to pull images from private Amazon ECR repositories.

```yaml
imagePullSecrets:
  - name: ecr-secret
```

Creation:

```bash
kubectl create secret docker-registry ecr-secret \
  --docker-server=<AWS_ECR_URL> \
  --docker-username=AWS \
  --docker-password=$(aws ecr get-login-password --region <AWS_REGION>)
```

---

# Kubernetes Service Discovery

Containers no longer communicate through fixed IP addresses.

Instead, Services provide stable DNS names.

Example:

```text
postgres
```

Backend can connect using:

```text
postgres:5432
```

regardless of PostgreSQL Pod recreation.

---

# Architecture Overview (Minikube)

```text
             ┌───────────────┐
             │   ConfigMap   │
             └──────┬────────┘
                    │

             ┌──────▼────────┐
             │    Secret     │
             └──────┬────────┘
                    │

             -------------------------
             |     MINIKUBE CLUSTER  |
             -------------------------

                    │
                    ▼

            ┌───────────────┐
            │   Frontend    │
            │     Pod       │
            └──────┬────────┘
                   │

                   ▼

            ┌───────────────┐
            │   Backend     │
            │     Pod       │
            └──────┬────────┘
                   │

                   ▼

            ┌───────────────┐
            │ PostgreSQL    │
            │     Pod       │
            └──────┬────────┘
                   │

                   ▼

            ┌───────────────┐
            │      PVC      │
            └───────────────┘
```

---

# Debugging Commands

## Display Resources

```bash
kubectl get all
```

---

## Logs

```bash
kubectl logs deployment/todo-backend-deployment
```

```bash
kubectl logs deployment/todo-frontend-deployment
```

---

## Describe Resources

```bash
kubectl describe pod <pod-name>
```

---

## Verify Services

```bash
kubectl get svc
```

---

## Verify Configuration

```bash
kubectl get configmap
kubectl describe configmap todo-config
```

---

## Verify Secrets

```bash
kubectl get secret
kubectl describe secret postgres-secret
```

---

# Kubernetes Concepts Learned

Throughout this project, the following Kubernetes concepts were successfully implemented:

✅ Pod

✅ Deployment

✅ ReplicaSet

✅ Service

✅ NodePort

✅ PersistentVolumeClaim

✅ ConfigMap

✅ Secret

✅ Reverse Proxy (Nginx)

✅ Externalized Configuration

✅ Environment Variables

✅ Docker Service Discovery

✅ ImagePullSecrets

✅ Service Discovery

✅ Rolling Updates

✅ ECR Integration

✅ Application Debugging

---

# Current Architecture Status

The application architecture progressively evolved toward cloud-native deployment patterns.

## Initial Architecture

```text
React
  ↓
FastAPI
  ↓
PostgreSQL
```

---

## Docker Architecture

```text
React Container
        ↓
FastAPI Container
        ↓
PostgreSQL Container
```

---

## Docker Compose Architecture

```text
                Nginx
                  │
          ┌───────┴───────┐
          ▼               ▼

     Frontend         Backend
                           │
                           ▼

                     PostgreSQL
```

---

## Kubernetes Architecture

```text
Ingress
    │
┌───┴───┐
▼       ▼

Frontend Service
Backend Service
        │
        ▼

 PostgreSQL Service
```

```text
Frontend Pod
       │
       ▼

Backend Pod
       │
       ▼

PostgreSQL Pod
```

with:

```text
ConfigMap
     ↓
Configuration

Secret
     ↓
Credentials

PVC
     ↓
Persistence
```

The Reverse Proxy implementation in Docker Compose intentionally mirrors the future Kubernetes Ingress architecture.

---

## EKS Migration

After Ingress validation, the application will be deployed to Amazon EKS.

Future additions:

- Amazon EKS
- AWS Load Balancer Controller
- Application Load Balancer (ALB)
- Amazon RDS
- TLS/HTTPS
- GitHub Actions CI/CD
- Automated Deployments

---

# Project Evolution

```text
Local Development
        │
        ▼
Docker
        │
        ▼
Docker Compose
        │
        ▼
Nginx Reverse Proxy
        │
        ▼
Amazon ECR
        │
        ▼
Minikube
        │
        ▼
ConfigMap
        │
        ▼
Secret
        │
        ▼
Ingress
        │
        ▼
Amazon EKS (Production Platform
```
