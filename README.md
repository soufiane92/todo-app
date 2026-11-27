# Todo Application - From Local Development to Kubernetes

## Project Overview

This project demonstrates the complete containerization and orchestration lifecycle of a simple web application using modern cloud-native technologies.

The application is composed of:

- **Frontend**: React
- **Backend**: FastAPI
- **Database**: PostgreSQL
- **Containerization**: Docker
- **Local Orchestration**: Docker Compose
- **Container Registry**: AWS ECR
- **Kubernetes Platform**: Minikube
- **Target Platform**: Amazon EKS

The goal of this project is to progressively move from a local application to a Kubernetes-ready architecture that can later be deployed on Amazon EKS.

---

# Application Features

The application implements a simple Todo management system.

Available features:

- List all tasks
- Create a new task
- Delete an existing task
- Persist data in PostgreSQL

---

# Technology Stack

| Component | Technology |
|------------|------------|
| Frontend | React |
| Backend | FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Container Runtime | Docker |
| Local Orchestration | Docker Compose |
| Container Registry | AWS ECR |
| Kubernetes Distribution | Minikube |
| Target Kubernetes Platform | Amazon EKS |

---

## Configuration Prerequisites

Several examples in this repository use placeholder values to avoid exposing environment-specific information.

Before running the application, replace all placeholders with values matching your own environment.

Examples:

| Placeholder | Description |
|-------------|-------------|
| `<EC2_PUBLIC_IP>` | Public IP address of your EC2 instance |
| `<AWS_ACCOUNT_ID>` | AWS account identifier |
| `<AWS_ECR_URL>` | ECR registry URL (e.g. `123456789012.dkr.ecr.eu-west-3.amazonaws.com`) |
| `<namespace>` | Optional namespace or project path used in your ECR repositories |
| `<repo-name>` | Name of the ECR repository |
| `<IMAGE_TAG>` | Image version tag (e.g. `v1`, `v2`, `v3`) |

Example:

```text
<AWS_ECR_URL>/<namespace>/<repo-name>:<IMAGE_TAG>
```

becomes:

```text
123456789012.dkr.ecr.eu-west-3.amazonaws.com/todo-app/backend:v3
```

Similarly:

```text
http://<EC2_PUBLIC_IP>:3000
```

becomes:

```text
http://15.236.xxx.xxx:3000
```

Failure to replace these placeholders will prevent container builds, image pulls, service access, or deployment execution.

> **Note**
>
> All AWS account identifiers, public IP addresses, repository names and URLs shown in this documentation are examples or placeholders. Replace them with values corresponding to your own AWS environment before executing any command.

---

# Phase 1 - Local Development

The application was initially developed and validated directly on an Ubuntu EC2 instance.

Components:

- FastAPI running on port 8000
- PostgreSQL running locally
- React running on port 3000

## Local Architecture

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

## Backend Container

A dedicated Docker image was built for FastAPI.

Example build:

```bash
docker build -t todo-backend:v1 backend/
```

The backend connects to PostgreSQL through the `DATABASE_URL` environment variable.

---

## Frontend Container

A dedicated Docker image was built for the React application.

Example build:

```bash
docker build -t todo-frontend:v1 frontend/
```

---

## PostgreSQL Container

PostgreSQL was containerized using the official image:

```bash
postgres:16
```

A Docker volume is used to persist database data.

---

## Docker Network

A dedicated Docker bridge network was created:

```bash
docker network create todo-net
```

This allows communication between:

```text
frontend
backend
postgres
```

using DNS resolution provided by Docker.

---

## Containerized Architecture

```text
┌──────────────────┐
│ Todo Frontend    │
│ React Container  │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ Todo Backend     │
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

Once all containers were validated independently, orchestration was migrated to Docker Compose.

## Objectives

- Simplify deployment
- Declarative infrastructure
- Reproducible environment
- Service discovery through Compose network

---

## Docker Compose Components

### Frontend

- React
- Port 3000

### Backend

- FastAPI
- Port 8000

### Database

- PostgreSQL
- Persistent Docker Volume

---

## Startup

Build:

```bash
docker compose build
```

Run:

```bash
docker compose up -d
```

Stop:

```bash
docker compose down
```

---

## Docker Compose Architecture

```text
ARCHITECTURE OVERVIEW (DOCKER COMPOSE)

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

# Persistent Storage

A named volume is used to persist PostgreSQL data.

```yaml
volumes:
  - postgres_data:/var/lib/postgresql/data
```

Benefits:

- Database survives container recreation
- Decouples data from container lifecycle
- Mimics future Kubernetes Persistent Volumes

---

# Phase 4 - AWS ECR Integration

Container images were versioned and pushed to a private Amazon ECR repository.

Examples:

```bash
docker tag todo-backend:v3 \
<AWS_ECR_URL>/<namespace>/<repo-name>:<VERSION_NUMBER>

docker push \
<AWS_ECR_URL>/<namespace>/<repo-name>:<VERSION_NUMBER>
```

Frontend:

```bash
docker tag todo-frontend:v3 \
<AWS_ECR_URL>/<namespace>/<repo-name>:<VERSION_NUMBER>
docker push \
<AWS_ECR_URL>/<namespace>/<repo-name>:<VERSION_NUMBER>
```

---

# Phase 5 - Kubernetes with Minikube

A local Kubernetes cluster was deployed using Minikube.

## Cluster Installation

Start cluster:

```bash
minikube start --driver=docker
```

Verify:

```bash
kubectl get nodes
```

---

# Kubernetes Resources

## PostgreSQL

Resources deployed:

- PersistentVolumeClaim
- Deployment
- Service (ClusterIP)

---

## Backend

Resources deployed:

- Deployment
- Service (NodePort)

---

## Frontend

Resources deployed:

- Deployment
- Service (NodePort)

---

# Kubernetes Architecture

```text
ARCHITECTURE OVERVIEW (MINIKUBE)

Navigateur
    │
    ▼
Machine EC2
    │
    ▼                        (Port forwarding)
--------------------------------------
NodePort
    │
    ▼
Frontend Service (NodePort 30080)
    │
    ▼
Frontend Pod (Container port 3000)
    │
    ▼
Backend Service (NodePort 30081)        MINIKUBE CLUSTER
    │
    ▼
Backend Pod (Container port 8000)
    │
    ▼
PostgreSQL Service (ClusterIP)
    │
    ▼
PostgreSQL Pod
----------------------------------------
```

---

# Kubernetes Objects Introduced

## Deployment

Responsible for:

- Pod creation
- Pod replacement
- Scaling
- Rolling updates

Example:

```yaml
kind: Deployment
```

---

## Service

Provides:

- Stable endpoint
- Internal DNS
- Load balancing between pods

Example:

```yaml
kind: Service
```

---

## PersistentVolumeClaim

Provides:

- Persistent storage
- Data durability
- Storage abstraction

Example:

```yaml
kind: PersistentVolumeClaim
```

---

# Service Discovery

Docker Compose:

```text
backend
    ↓
postgres
```

Kubernetes:

```text
backend Service
    ↓
postgres Service
```

The backend accesses PostgreSQL using:

```text
postgres:5432
```

which is resolved automatically by Kubernetes DNS.

---

# Deployment Validation

Frontend:

```bash
kubectl get pods
```

Backend API:

```bash
curl http://$(minikube ip):30081/todos
```

Frontend Application:

```bash
curl http://$(minikube ip):30080
```

---

# Lessons Learned

This project allowed experimentation with:

- Docker image creation
- Docker networking
- Docker volumes
- Docker Compose orchestration
- Private container registries (ECR)
- Kubernetes Deployments
- Kubernetes Services
- Kubernetes Persistent Storage
- Rolling deployments
- Service discovery
- Pod-to-Pod communication

---

# Next Steps

The next phase of the project will focus on deployment to Amazon EKS.

Planned enhancements:

- Amazon EKS cluster creation
- AWS Load Balancer Controller
- Kubernetes Ingress
- SSL/TLS certificates
- Migration from PostgreSQL container to Amazon RDS
- Secrets management
- CI/CD pipeline with GitHub Actions
- Automated deployments to EKS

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
AWS ECR
        │
        ▼
Minikube
        │
        ▼
Kubernetes
        │
        ▼
Amazon EKS
        │
        ▼
Production Platform
```
