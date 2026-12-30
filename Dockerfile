FROM node:22-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    NEXT_PUBLIC_API_URL=/api \
    API_URL=http://127.0.0.1:8000

RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    python3-pip \
    python3-venv \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Backend setup
COPY backend/requirements.txt /app/backend/requirements.txt
RUN python3 -m venv /app/backend/.venv && \
    /app/backend/.venv/bin/pip install --no-cache-dir -r /app/backend/requirements.txt
COPY backend /app/backend

# Frontend setup
COPY frontend/package.json frontend/package-lock.json /app/frontend/
RUN cd /app/frontend && npm ci
COPY frontend /app/frontend
RUN cd /app/frontend && npm run build

COPY start.sh /app/start.sh
RUN sed -i 's/\r$//' /app/start.sh && chmod +x /app/start.sh

EXPOSE 3000
CMD ["/app/start.sh"]
