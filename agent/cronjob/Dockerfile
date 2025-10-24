FROM node:20-alpine AS base

WORKDIR /app

# copy node_modules from temp directory
# then copy all (non-ignored) project files into the image
FROM base AS prelease
COPY . .
RUN npm install --ignore-scripts
RUN npm run build

FROM base AS release
COPY --from=prelease /app/node_modules node_modules
COPY --from=prelease /app/dist .
COPY --from=prelease /app/package.json package.json
RUN npm install

ENV HOST=0.0.0.0
ENV NODE_ENV=production
ENTRYPOINT [ "node", "app.js"]
