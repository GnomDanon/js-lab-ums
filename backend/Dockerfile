FROM node:24-bookworm-slim@sha256:115c0283a4266dd3efe6c0cd3841738842d8fd66fb8b4fd2eebbaee2ff7d27b8
RUN --mount=type=bind,target=/src --mount=type=secret,id=proxy_ca \
    if [ -f /run/secrets/proxy_ca ]; then export NODE_EXTRA_CA_CERTS=/run/secrets/proxy_ca; fi && \
    mkdir /app && cd /app && cp -R /src/. . && \
    npm ci --ignore-scripts --no-fund --no-audit && npm run generate && npm run build && \
    npm prune --omit=dev --legacy-peer-deps --ignore-scripts --no-fund --no-audit && npm cache clean --force && \
    chmod -R a+rX /app
USER node
CMD ["sh", "-c", "cd /app && npm run migrate && exec node dist/src/main.js"]
