FROM python:3.10-slim

WORKDIR /app

COPY requirements.txt .

# Fix PyYAML/Cython compatibility
RUN pip install --no-cache-dir --upgrade pip
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8080"]
