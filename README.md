# Todo Application - From Docker to Kubernetes and EKS

## Project Overview

This project demonstrates the complete journey of a cloud-native application, from local development to Kubernetes orchestration.

The application is composed of:

- Frontend: React
- Backend: FastAPI
- Database: PostgreSQL
- Containerization: Docker
- Local Orchestration: Docker Compose
- Reverse Proxy: Nginx
- Container Registry: Amazon ECR
- Kubernetes Platform: Minikube
- Target Platform: Amazon EKS

The objective is to progressively learn and implement modern containerization, orchestration and cloud deployment practices.

---

# Configuration Prerequisites

> **Important**
>
> All IP addresses, AWS account IDs, repository names and URLs used in this documentation are placeholders.
>
> Replace them with values matching your own environment before executing commands.

## Common Placeholders

| Placeholder | Description |
|------------|-------------|
| `<EC2_PUBLIC_IP>` | Public IP of the EC2 instance |
| `<AWS_ACCOUNT_ID>` | AWS Account ID |
| `<AWS_ECR_URL>` | Amazon ECR Registry URL |
| `<AWS_REGION>` | AWS Region |
| `<IMAGE_TAG>` | Docker image version |

Example:

```text
<AWS_ECR_URL>/todo-app/backend:<IMAGE_TAG>
```

---

# Application Features

The application implements a simple Todo management system.

Features:

- Display tasks
- Create new tasks
- Delete tasks
- Persist data in PostgreSQL

---

# Technology Stack

| Layer | Technology |
|---------|------------|
| Frontend | React |
| Frontend Runtime | Nginx |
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

The application was initially developed directly on an Ubuntu EC2 instance.

## Architecture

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

Each application component was containerized independently.

Containers:

- Frontend
- Backend
- PostgreSQL

## Architecture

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

# Docker Networking

Docker networking provides DNS resolution between containers.

Examples:

```text
frontend
backend
postgres
```

Services communicate by container names rather than IP addresses.

---

# Persistent Storage

A Docker Volume was introduced for PostgreSQL.

```yaml
volumes:
  postgres_data:
```

Benefits:

- Persistent data
- Container independence
- Easier migration to Kubernetes PVCs

---

# Phase 3 - Docker Compose

Once containers were validated individually, deployment moved to Docker Compose.

## Architecture Overview

```text
                ┌──────────────┐
                │    Nginx     │
                │ Reverse Proxy│
                │   Port 80    │
                └──────┬───────┘
                       │
           ┌───────────┴───────────┐
           ▼                       ▼

     Frontend (Nginx)      Backend (FastAPI)
         Port 80              Port 8000
                                      │
                                      ▼

                             PostgreSQL
                               Port 5432
```

---

# Reverse Proxy with Nginx

The application now exposes only a single public endpoint.

Instead of:

```text
Frontend → :3000
Backend  → :8000
```

External users access:

```text
http://<EC2_PUBLIC_IP>
```

Nginx routes requests internally.

## Routing

```text
/
  ↓
Frontend

/api
  ↓
Backend
```

---

# Frontend Production Deployment

The frontend was migrated from the React development server to a production-ready deployment model.

## Multi-Stage Build

### Build Stage

```text
npm install
npm run build
```

Generates optimized assets.

### Runtime Stage

```text
Nginx
  ↓
React Build
```

The final image serves static files only.

## Benefits

- Smaller image
- Faster startup
- Lower memory usage
- No Node.js runtime in production
- Production-ready deployment

---

# Frontend API Access

The frontend no longer contains hardcoded backend URLs.

Example:

```javascript
const API_URL = "/api";
```

Requests are routed through the reverse proxy.

Example:

```javascript
fetch("/api/todos")
```

---

# Externalized Configuration

Application configuration was extracted from the source code.

Example:

```python
DB_HOST
DB_PORT
DB_NAME

DB_USER
DB_PASSWORD
```

The database URL is dynamically constructed from environment variables.

Benefits:

- Environment independence
- Easier migration to cloud services
- Improved maintainability

---

# Amazon ECR

Application images are stored inside a private Amazon ECR registry.

Examples:

```bash
docker push <AWS_ECR_URL>/todo-app/frontend:vX

docker push <AWS_ECR_URL>/todo-app/backend:vX
```

---

# Phase 4 - Kubernetes with Minikube

A local Kubernetes cluster was deployed using Minikube.

```bash
minikube start --driver=docker
```

---

# Kubernetes Resources

The application uses:

- Deployments
- Services
- ConfigMaps
- Secrets
- PersistentVolumeClaims
- Ingress

---

# ConfigMap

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

---

# Secret

Stores sensitive configuration.

Example:

```yaml
apiVersion: v1
kind: Secret

metadata:
  name: postgres-secret

stringData:
  DB_USER: postgres
  DB_PASSWORD: postgres
```

---

# Service Discovery

Kubernetes Services provide stable DNS records.

Example:

```text
postgres:5432
```

The backend connects using:

```text
postgres
```

rather than Pod IPs.

---

# Image Pull Secrets

Private ECR repositories require imagePullSecrets.

Example:

```yaml
imagePullSecrets:
  - name: ecr-secret
```

---

# Kubernetes Ingress

An NGINX Ingress Controller exposes the application using a single entry point.

## Routing Strategy

```text
/
  → Frontend

/api
  → Backend
```

Example:

```javascript
const API_URL = "/api";
```

---

## Path Rewriting

NGINX rewrites:

```text
/api/todos
```

to:

```text
/ todos
```

before forwarding the request to FastAPI.

This allows backend routes to remain unchanged.

---

# Architecture Overview (Minikube)

```text
                   Ingress
                       │
            ┌──────────┴──────────┐
            ▼                     ▼

       Frontend Service     Backend Service
              │                   │

              ▼                   ▼

      Frontend Pod        FastAPI Pod
   (Nginx + React Build)
                                  │
                                  ▼

                         PostgreSQL Service
                                  │
                                  ▼

                           PostgreSQL Pod
                                  │
                                  ▼

                                  PVC

      ConfigMap → Configuration

      Secret → Credentials
```

---

# Debugging Commands

## Display Resources

```bash
kubectl get all
```

## Describe Resources

```bash
kubectl describe pod <pod-name>
```

## Logs

```bash
kubectl logs <pod-name>
```

## Services

```bash
kubectl get svc
```

## Ingress

```bash
kubectl get ingress
```

## ConfigMaps

```bash
kubectl describe configmap todo-config
```

## Secrets

```bash
kubectl describe secret postgres-secret
```

---

# Kubernetes Concepts Learned

✅ Pods

✅ Deployments

✅ ReplicaSets

✅ Services

✅ ClusterIP

✅ NodePort

✅ PersistentVolumeClaims

✅ ConfigMaps

✅ Secrets

✅ ImagePullSecrets

✅ Service Discovery

✅ NGINX Ingress Controller

✅ Path Rewriting

✅ Reverse Proxy Architecture

✅ Multi-stage Docker Builds

✅ Static Frontend Hosting with Nginx

✅ Production-ready React Deployment

✅ Rolling Updates

✅ ECR Integration

✅ Kubernetes Troubleshooting

---

# Architectural Evolution

## Initial Architecture

```text
React
 ↓
FastAPI
 ↓
PostgreSQL
```

## Docker Architecture

```text
React Container
 ↓
FastAPI Container
 ↓
PostgreSQL Container
```

## Docker Compose Architecture

```text
Nginx
 │
 ├── Frontend
 │
 └── Backend
      │
      ▼
 PostgreSQL
```

## Kubernetes Architecture

```text
Ingress
 │

 ├── Frontend Service
 │      │
 │      ▼
 │  Frontend Pod
 │
 └── Backend Service
         │
         ▼

    Backend Pod
         │
         ▼

     PostgreSQL
```

---

# Current Architecture Status

```text
Ingress
    │
 ┌──┴──┐
 ▼     ▼

Frontend Pod
(Nginx + React Build)

Backend Pod
(FastAPI)
      │

      ▼

PostgreSQL Pod
      │

      ▼

      PVC

ConfigMap → Application Configuration

Secret → Database Credentials
```

---

# Phase 4 - - Amazon Elastic Kubernetes Service (EKS)

After validating the application on Minikube, the next step is deploying the workload on a managed Kubernetes platform.

Amazon EKS provides a managed Kubernetes control plane while allowing users to focus on worker nodes and application deployment.

---

## EKS Objectives

The migration to EKS introduces several AWS concepts that are not present in a local Kubernetes environment:

- VPC design
- Multi-AZ networking
- Public and private subnets
- Internet Gateway
- NAT Gateway
- Managed Node Groups
- IAM integration
- Load Balancers
- Managed Kubernetes Control Plane

---

## EKS Network Architecture

A dedicated VPC was created for the EKS environment.

```text
VPC
10.0.0.0/16
```

The VPC is divided into multiple subnets across two Availability Zones.

### Public Subnets

```text
10.0.1.0/24
10.0.2.0/24
```

Used for:

- Application Load Balancers
- Internet-facing resources
- NAT Gateway

### Private Subnets

```text
10.0.11.0/24
10.0.12.0/24
```

Used for:

- EKS worker nodes
- Application pods
- Internal resources
- Databases

---

## Internet Gateway

An Internet Gateway is attached to the VPC.

```text
Internet
    ↓
Internet Gateway
    ↓
Public Subnets
```

This provides inbound and outbound Internet access for public resources.

---

## NAT Gateway

Private resources require outbound Internet access while remaining inaccessible from the Internet.

A NAT Gateway is deployed inside a public subnet.

```text
Private Subnets
       ↓
NAT Gateway
       ↓
Internet Gateway
       ↓
Internet
```

Typical use cases:

- Pulling images from Amazon ECR
- Accessing AWS APIs
- Cluster bootstrap operations

---

## Route Tables

### Public Route Table

```text
0.0.0.0/0 → Internet Gateway
```

Associated with:

```text
eks-public-a
eks-public-b
```

### Private Route Table

```text
0.0.0.0/0 → NAT Gateway
```

Associated with:

```text
eks-private-a
eks-private-b
```

---

## Subnet Tagging

EKS and the AWS Load Balancer Controller rely on subnet tags.

### Public Subnets

```text
kubernetes.io/role/elb=1
```

### Private Subnets

```text
kubernetes.io/role/internal-elb=1
```

### Cluster Tag

```text
kubernetes.io/cluster/todo-eks=shared
```

Subnet tagging allows AWS services to automatically discover the appropriate networking resources.

---

## EKS Cluster

A managed EKS Control Plane is deployed across multiple Availability Zones.

AWS manages:

- API Server
- Scheduler
- Controller Manager
- etcd

Users manage:

- Worker Nodes
- Applications
- Kubernetes Resources

---

## IAM Roles

Two different IAM roles are required.

### Cluster Role

Used by the EKS Control Plane.

Policies:

```text
AmazonEKSClusterPolicy
```

### Node Group Role

Used by worker nodes.

Policies:

```text
AmazonEKSWorkerNodePolicy

AmazonEC2ContainerRegistryReadOnly

AmazonEKS_CNI_Policy
```

These permissions allow worker nodes to:

- Join the cluster
- Pull images from ECR
- Manage Pod networking

---

## Managed Node Groups

Worker nodes are deployed through EKS Managed Node Groups.

Benefits:

- Automatic provisioning
- Automatic registration to Kubernetes
- Integrated upgrades
- Simplified lifecycle management

---

## EKS Architecture

```text
                           Internet
                               │
                               ▼

                       Internet Gateway
                               │

                 ┌─────────────┴─────────────┐
                 ▼                           ▼

           Public Subnet A             Public Subnet B
                 │                           │

                 └─────────────┬─────────────┘
                               │

                          NAT Gateway
                               │

                 ┌─────────────┴─────────────┐
                 ▼                           ▼

          Private Subnet A            Private Subnet B
                 │                           │

                 ▼                           ▼

              EKS Worker               EKS Worker
                Node                     Node

                 └─────────────┬─────────────┘
                               ▼

                       Kubernetes Pods

                               ▲

                               │

                     EKS Control Plane
                       (Managed by AWS)
```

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
Production-ready Frontend
        │
        ▼
Amazon EKS
        │
        ▼
AWS ALB
        │
        ▼
Amazon RDS
        │
        ▼
GitHub Actions CI/CD
```
