curl -X POST http://localhost:4000/api/signup \
  -H "Content-Type: application/json" \
  -d '{"name": "jhon", "email": "jhon2@example.com", "plan": "pro", "password": "secret"}'
