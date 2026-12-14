FROM node:22-alpine3.23 AS build
WORKDIR /site
COPY . .
RUN node build.js

FROM nginx:1.28-alpine
COPY --from=build /usr/local/bin/node /usr/local/bin/node
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /site/dist /usr/share/nginx/html
WORKDIR /opt/guide
COPY homepage/guide/runtime.cjs homepage/guide/server.cjs homepage/guide/word-list.cjs homepage/guide/company.cjs homepage/guide/company.js homepage/guide/compose.cjs homepage/guide/connect.cjs homepage/guide/offer.cjs ./
RUN sed -i -e '/^user /d' -e 's|/run/nginx.pid|/tmp/nginx.pid|' -e 's/worker_processes  auto/worker_processes  2/' /etc/nginx/nginx.conf \
    && chown nginx:nginx /var/cache/nginx
USER nginx
STOPSIGNAL SIGTERM
ENTRYPOINT ["node", "runtime.cjs"]
