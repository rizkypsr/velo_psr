# Development Dockerfile for Next.js
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Install dependencies based on the preferred package manager
COPY package*.json ./
RUN npm ci

# Copy source code
COPY . .

# Expose the port the app runs on
EXPOSE 3010

# Start the development server with hot reloading
CMD ["npm", "run", "dev"]