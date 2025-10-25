FROM --platform=linux/amd64 node:20-alpine AS base

###############
#   Builder   #
###############
FROM base AS builder

WORKDIR /app/builder

COPY ./package.json /app/builder/package.json
COPY ./package-lock.json /app/builder/package-lock.json

# Enable corepack
RUN corepack enable
# Install dependencies
RUN npm install
# Copy all content
COPY . .
# Build it
RUN npm run build
# Purn unnecessary packages
RUN npm prune --prod

###############
#    Runner   #
###############
FROM base AS runner

WORKDIR /runner

# Install Redis client and curl for healthcheck
RUN apk add --no-cache redis curl bash

COPY --from=builder /app/builder/dist /runner/dist
COPY --from=builder /app/builder/src/views /runner/dist/views
COPY --from=builder /app/builder/src/public /runner/dist/public
COPY --from=builder /app/builder/node_modules /runner/node_modules

# Copy wait script
COPY ./wait-for-services.sh /runner/wait-for-services.sh
RUN chmod +x /runner/wait-for-services.sh

# Expose port
EXPOSE 3000

# CMD with wait script
CMD [ "/runner/wait-for-services.sh" ]