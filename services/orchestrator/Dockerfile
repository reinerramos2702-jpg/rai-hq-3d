FROM node:20-alpine
WORKDIR /app
COPY server.js adapters.js ./
RUN mkdir -p /app/data
ENV PORT=8788
ENV HOST=0.0.0.0
EXPOSE 8788
CMD ["node", "server.js"]
