# syntax=docker/dockerfile:1
# Usage: docker build -t db postgresql/

FROM postgres:17-alpine

ENV POSTGRES_DB=app
ENV POSTGRES_USER=app
# POSTGRES_PASSWORD must be provided at runtime via env var or secret

COPY init.sql /docker-entrypoint-initdb.d/init.sql

EXPOSE 5432
