# 🍦 Scoop & Smile — Ice Cream Shop + Kustomize Lab
 
A beginner-friendly, copy-and-paste Kubernetes project. It contains:   
- React + Vite frontend with a responsive ice-cream menu and cart  
- Node.js API backend with product data and a demo order endpoint   
- Dockerfiles and Kubernetes manifests
- Kustomize `base` plus `dev`, `staging`, and `prod` overlays
- Commented YAML/code and practical Kustomize exercises  

> Demo orders are held in backend memory.They reset when the API Pod restarts; this is intentional to keep the lab easy. Do not use this demo as a production ordering system.

## 1. Requirements

- Docker 
- Kubernetes cluster (`kind`, Minikube, or another cluster)
- `kubectl`
- `kubectl kustomize` (included with modern kubectl)

## 2. Folder layout

```text
icecream-kustomize-shop/
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── Dockerfile
├── backend/
│   ├── server.js
│   ├── package.json
│   └── Dockerfile
└── k8s/
    ├── base/
    │   ├── namespace.yaml
    │   ├── backend.yaml
    │   ├── frontend.yaml
    │   ├── configmap.yaml
    │   └── kustomization.yaml
    └── overlays/
        ├── dev/
        ├── staging/
        └── prod/
```

## 3. Build images

Run from the project root. Replace `YOUR_DOCKERHUB_NAME` with your registry username.

```bash
docker build -t YOUR_DOCKERHUB_NAME/icecream-api:1.0 ./backend
docker build -t YOUR_DOCKERHUB_NAME/icecream-web:1.0 ./frontend
docker push YOUR_DOCKERHUB_NAME/icecream-api:1.0
docker push YOUR_DOCKERHUB_NAME/icecream-web:1.0
```

Update the image names in `k8s/base/kustomization.yaml` to match your registry.

### For kind without pushing to a registry

```bash
kind load docker-image YOUR_DOCKERHUB_NAME/icecream-api:1.0
kind load docker-image YOUR_DOCKERHUB_NAME/icecream-web:1.0
```

Make sure the image names in the manifests exactly match the names loaded into kind.

## 4. Preview rendered YAML (safe; does not deploy)

```bash
kubectl kustomize k8s/overlays/dev
kubectl kustomize k8s/overlays/staging
kubectl kustomize k8s/overlays/prod
```

## 5. Deploy

```bash
kubectl apply -k k8s/overlays/dev
kubectl get all -n icecream-dev
```

Switch environments by applying the other overlay:

```bash
kubectl apply -k k8s/overlays/staging
kubectl apply -k k8s/overlays/prod
```

Each overlay uses a different namespace,so environments can coexist. For a local kind cluster, expose the frontend with port-forward:

```bash
kubectl port-forward -n icecream-dev service/icecream-frontend 8080:80
```

Open http://localhost:8080. The frontend calls `/api`; the included Nginx config proxies that path to the backend Service inside the cluster.

Remove an environment:

```bash
kubectl delete -k k8s/overlays/dev
```

## 6. Environment differences

| Setting | Dev | Staging | Prod |
|---|---|---|---|
| Namespace | `icecream-dev` | `icecream-staging` | `icecream-prod` |
| Frontend replicas | 1 | 2 | 3 |
| Backend replicas | 1 | 2 | 3 |
| UI accent | playful pink | mint | berry |
| Banner | Dev preview | Staging taste test | Welcome |
| API log level | debug | info | warn |
| Resource sizing | small | medium | larger |

The frontend differences are provided as environment variables in each overlay's ConfigMap. The React app reads them at build time in this simple demo, so the same image is not automatically re-themed by Kubernetes ConfigMap changes. To make overlays truly change the UI without rebuilding, this project uses a small runtime `config.js` file served by Nginx. The ConfigMap is mounted into the frontend Pod at `/usr/share/nginx/html/runtime-config.js`.

## 7. Kustomize concepts in this project

- **Base**: reusable common resources under `k8s/base`.
- **Overlay**: environment-specific customization under `k8s/overlays/*`.
- **`resources`**: includes base YAML and patches.
- **`namespace`**: assigns resources in an overlay to that environment namespace.
- **`namePrefix`**: adds an environment prefix to resource names.
- **`commonLabels`**: adds environment labels to resources/selectors.
- **`images`**: changes image names/tags without editing Deployment YAML.
- **`patches`**: strategic-merge patches change replicas and resource settings.
- **`configMapGenerator`**: creates environment-specific runtime UI configuration.
- **`generatorOptions`**: disables hash suffixes so the mounted ConfigMap name stays stable. In production, hashed names are often preferable to trigger rollouts on config changes.
- **`kubectl kustomize`**: renders the final YAML without applying it.
- **`kubectl apply -k`**: builds and applies the Kustomize directory.

## 8. Useful inspection commands

```bash
kubectl get pods,svc,deploy -n icecream-dev
kubectl logs -n icecream-dev deploy/icecream-api
kubectl describe deploy -n icecream-dev icecream-frontend
kubectl get configmap -n icecream-dev
kubectl get events -n icecream-dev --sort-by=.metadata.creationTimestamp
```

## 9. Practice exercises

1. Change the dev banner in `k8s/overlays/dev/kustomization.yaml`;  render again.
2. Increase staging frontend replicas to 3.
3. Change the prod API image tag using the `images` section.
4. Add a new ice-cream product in `backend/server.js`.
5. Add a readiness probe to both Deployments.
6. Create a `qa` overlay by copying staging and changing its namespace.
7. Compare `kubectl kustomize` output before and after each change.
# kustomize-Project
