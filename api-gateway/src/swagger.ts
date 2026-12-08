import swaggerAutogen from "swagger-autogen";

const doc = {
  info: {
    title: "Auth Service API",
    description: "Dokumentasi otomatis Auth Service",
    version: "1.0.0",
  },
  servers: [
    {
      url: "http://localhost:3000/api/auth",
      description: "Via API Gateway",
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
  },
};

const outputFile = "./src/swagger-output.json";
// Arahkan ke file entry point yang mendaftarkan seluruh route Anda
const routes = ["./src/index.ts"];

swaggerAutogen({ openapi: "3.0.0" })(outputFile, routes, doc);