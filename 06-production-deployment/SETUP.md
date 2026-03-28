# Copy the app and nginx from example 05 to use here as well.
# Or use pre-built images from a registry.
#
# This directory reuses the same docker-compose.yml / app/ / nginx/ / mysql/
# from Example 05 — copy them here or symlink if you want to deploy standalone.
#
# For the purposes of this tutorial, Example 06 focuses on:
# - Production docker-compose overrides (docker-compose.prod.yml)
# - CI/CD pipeline (.github/workflows/deploy.yml)
# - Kubernetes manifests (k8s/)
#
# Quick setup:
#   cp -r ../05-real-world-project/app ./app
#   cp -r ../05-real-world-project/nginx ./nginx
#   cp -r ../05-real-world-project/mysql ./mysql
