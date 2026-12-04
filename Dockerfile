FROM node:22-alpine
WORKDIR /app
COPY --chown=node:node . .
ENV NODE_ENV=production
USER node
RUN npm test
EXPOSE 8080
CMD ["node", "launch.js"]
