FROM python:3.12-alpine
RUN pip install --no-cache-dir 'WsgiDAV==4.3.3' 'cheroot==10.0.1' && adduser -D -u 10001 webdav && mkdir /data && chown webdav:webdav /data
WORKDIR /app
COPY server.py /app/server.py
USER webdav
EXPOSE 8080
CMD ["python", "/app/server.py"]
