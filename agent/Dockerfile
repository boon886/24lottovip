FROM node:20-alpine AS base

WORKDIR /app

FROM base AS frontend
RUN mkdir -p /temp/dev
COPY ./frontend /temp/dev
RUN cd /temp/dev && npm install --ignore-scripts
RUN cd /temp/dev && npm run generate

# copy node_modules from temp directory
# then copy all (non-ignored) project files into the image
FROM base AS backend
COPY ./backend .
RUN npm install --ignore-scripts
RUN npm run build

FROM base AS release
COPY --from=frontend /temp/dev/.output/public public
COPY --from=backend /app/node_modules node_modules
COPY --from=backend /app/dist .
COPY --from=backend /app/package.json package.json
RUN npm install
RUN npm rebuild bcrypt 

ENV HOST=0.0.0.0
ENV NODE_ENV=production
EXPOSE 4000
ENTRYPOINT [ "node", "app.js"]
