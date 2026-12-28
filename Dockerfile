FROM node:alpine3.22
WORKDIR /app
RUN apk add --no-cache ca-certificates gcompat
COPY app.js package.json ./
EXPOSE 3000/tcp
CMD ["node", "app.js"]
