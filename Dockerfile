FROM nginx:1.27-alpine
COPY index.html sw.js manifest.webmanifest /usr/share/nginx/html/
COPY assets /usr/share/nginx/html/assets
COPY data /usr/share/nginx/html/data
EXPOSE 80
