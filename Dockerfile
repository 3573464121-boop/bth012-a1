# Use the official Node.js LTS image
FROM node:22-bookworm-slim

WORKDIR /app

# Update the below line, so that it uses the https url to your git repo on github
RUN git clone https://github.com/3573464121-boop/bth012-a1.git .

RUN npm install

ENTRYPOINT ["node", "src/app.js"]
