FROM python:3.10-slim

WORKDIR /app

COPY requirements.txt .

# Fix PyYAML/Cython compatibility
RUN echo "Cython<3.0" > /tmp/constraints.txt

RUN PIP_CONSTRAINT=/tmp/constraints.txt \
    pip install --no-cache-dir -r requirements.txt

COPY . .

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8080"]
