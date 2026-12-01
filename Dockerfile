# Use the official Node.js image
FROM public.ecr.aws/docker/library/node:23

WORKDIR /app

# Update the below line, so that it uses the https url to your git repo on github
RUN git clone https://github.com/3573464121-boop/bth012-a1.git .

RUN npm install

ENTRYPOINT ["node", "src/app.js"]
