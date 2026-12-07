Установка зависимостей: npm install
Запуск сервера (порт 3001): npm start

Примеры проверки API через curl:
GET /categories -> curl http://localhost:3001/categories
POST /categories -> curl -X POST http://localhost:3001/categories -H "Content-Type: application/json" -d '{"name":"Спорт","type":"expense"}'
GET /transactions -> curl "http://localhost:3001/transactions?type=expense"
POST /transactions -> curl -X POST http://localhost:3001/transactions -H "Content-Type: application/json" -d '{"amount":1500,"category_id":1,"date":"2026-12-07","comment":"Обед"}'
PUT /transactions/1 -> curl -X PUT http://localhost:3001/transactions/1 -H "Content-Type: application/json" -d '{"amount":1800,"category_id":1,"date":"2026-12-07","comment":"Ужин"}'
DELETE /transactions/1 -> curl -X DELETE http://localhost:3001/transactions/1