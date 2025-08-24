const express = require('express');
const swaggerUi = require('swagger-ui-express');
const fs = require('fs');
const yaml = require('js-yaml');
const OpenApiValidator = require('express-openapi-validator');

const app = express();
const PORT = 3000;

// Middleware to parse JSON
app.use(express.json());

// Load YAML Swagger file and parse it to JS object
const swaggerDocument = yaml.load(fs.readFileSync('./swagger.yaml', 'utf8'));
console.log('swaggerDocument',JSON.stringify(swaggerDocument));

// Serve Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Expose the OpenAPI spec (required by validator)
app.use('/openapi.json', (req, res) => res.json(swaggerDocument));

// ✅ Apply OpenAPI validator as middleware
app.use(
  OpenApiValidator.middleware({
    apiSpec: './swagger.yaml',
    validateRequests: true,
    validateResponses: true,
  })
);

// ✅ Sample route
app.post('/greet', (req, res) => {
  const { name } = req.body;
  res.json({ message: `Hello, ${name}` });
});

// ✅ Error handler
app.use((err, req, res, next) => {
  res.status(err.status || 500).json({
    error: {
      message: err.message,
      details: err.errors || [],
    },
  });
});

// ✅ Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📘 Swagger docs available at http://localhost:${PORT}/api-docs`);
});
