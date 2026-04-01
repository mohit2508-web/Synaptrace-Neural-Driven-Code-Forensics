import pytest
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_health_endpoint():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"

def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    assert "Synaptrace" in response.json()["service"]

def test_analyze_python_code():
    test_code = """
def fibonacci(n):
    if n <= 1:
        return n
    return fibonacci(n-1) + fibonacci(n-2)

result = fibonacci(10)
print(result)
"""
    
    response = client.post("/api/analyze", json={
        "code": test_code,
        "language": "python"
    })
    
    assert response.status_code == 200
    data = response.json()
    
    assert "score" in data
    assert "label" in data
    assert "breakdown" in data
    assert 0 <= data["score"] <= 100

def test_analyze_javascript_code():
    test_code = """
const fibonacci = (n) => {
    if (n <= 1) return n;
    return fibonacci(n - 1) + fibonacci(n - 2);
};

console.log(fibonacci(10));
"""
    
    response = client.post("/api/analyze", json={
        "code": test_code,
        "language": "javascript"
    })
    
    assert response.status_code == 200
    data = response.json()
    assert "score" in data
    assert data["label"] in ["Human Written", "AI Generated", "Hybrid"]

def test_analyze_empty_code():
    response = client.post("/api/analyze", json={
        "code": "",
        "language": "python"
    })
    
    assert response.status_code == 422

def test_analyze_invalid_language():
    response = client.post("/api/analyze", json={
        "code": "print('hello')",
        "language": "ruby"
    })
    
    assert response.status_code == 422
