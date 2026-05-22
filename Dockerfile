# Stage 1: Build Angular application
FROM node:20-alpine AS build

WORKDIR /app

# Copy dependency configs
COPY package.json package-lock.json ./

# Install dependencies (using --legacy-peer-deps to avoid strict peer dependency blocks if any)
RUN npm ci --legacy-peer-deps

# Copy configurations and source files
COPY tsconfig.json tsconfig.app.json ./
COPY tailwind.config.js angular.json ./
COPY src/ src/

# Build application for production
RUN npm run build

# Stage 2: Serve application using Nginx
FROM nginx:stable-alpine

# Copy built artifacts from the build stage
COPY --from=build /app/dist/healthcare-frontend/browser /usr/share/nginx/html

# Copy custom Nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port 80
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
