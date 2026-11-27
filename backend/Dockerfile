# Use a small Node image for the API runtime.
FROM node:20-alpine
WORKDIR /app

# Copy dependency manifest first so Docker can cache npm install.
COPY package*.json ./
RUN npm install --omit=dev

# Copy application source after dependencies.
COPY server.js ./
ENV PORT=3000
EXPOSE 3000

# Run as the non-root user included in the official Node image.
USER node
CMD ["npm", "start"]
