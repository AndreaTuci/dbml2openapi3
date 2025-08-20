import express from "express";
import multer from "multer";
import fs from "fs";
import dbml from "@dbml/core";
import { logService } from "../logger.js";

const startTime = Date.now();

const { Parser } = dbml;

const app = express();
const upload = multer({ dest: "uploads/" });

function dbTypeToOpenAPI(type) {
  switch (type) {
    case "integer":
      return { type: "integer" };
    case "varchar":
    case "text":
      return { type: "string" };
    case "timestamp":
      return { type: "string", format: "date-time" };
    case "bool":
      return { type: "boolean" };
    default:
      return { type: "string" };
  }
}

function generateOpenAPI(schema) {
  const openapi = {
    openapi: "3.0.0",
    info: { title: "Generated API", version: "1.0.0" },
    paths: {},
    components: { schemas: {} },
  };

  schema.tables.forEach((table) => {
    const schemaName = table.name.charAt(0).toUpperCase() + table.name.slice(1);

    const properties = {};
    table.fields.forEach((field) => {
      properties[field.name] = dbTypeToOpenAPI(field.type.type_name);
    });

    openapi.components.schemas[schemaName] = { type: "object", properties };

    const idField = table.fields.find((f) => f.pk) || table.fields[0];

    openapi.paths[`/${table.name}`] = {
      get: {
        summary: `List ${table.name}`,
        responses: {
          "200": {
            description: "OK",
            content: {
              "application/json": {
                schema: { type: "array", items: { $ref: `#/components/schemas/${schemaName}` } },
              },
            },
          },
        },
      },
      post: {
        summary: `Create ${table.name}`,
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: `#/components/schemas/${schemaName}` } } },
        },
        responses: { "201": { description: "Created" } },
      },
    };

    openapi.paths[`/${table.name}/{id}`] = {
      get: {
        summary: `Get single ${table.name}`,
        parameters: [{ name: "id", in: "path", required: true, schema: dbTypeToOpenAPI(idField.type.type_name) }],
        responses: {
          "200": {
            description: "OK",
            content: { "application/json": { schema: { $ref: `#/components/schemas/${schemaName}` } } },
          },
        },
      },
      put: {
        summary: `Update single ${table.name}`,
        parameters: [{ name: "id", in: "path", required: true, schema: dbTypeToOpenAPI(idField.type.type_name) }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: `#/components/schemas/${schemaName}` } } },
        },
        responses: { "200": { description: "Updated" } },
      },
      delete: {
        summary: `Delete single ${table.name}`,
        parameters: [{ name: "id", in: "path", required: true, schema: dbTypeToOpenAPI(idField.type.type_name) }],
        responses: { "204": { description: "Deleted" } },
      },
    };
  });

  return openapi;
}

app.post("/convert-file", upload.single("dbmlFile"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "File DBML mancante" });

  try {
    const dbmlContent = fs.readFileSync(req.file.path, "utf8");
    const parser = new Parser();
    const db = parser.parse(dbmlContent, "dbml");
    const openapi = generateOpenAPI(db.schemas[0]);
    res.json(openapi);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  } finally {
    if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
  }
});

app.post("/convert-text", upload.none(), (req, res) => {
  const dbmlText = (req.body?.dbmlText || "").toString().trim();
  if (!dbmlText) return res.status(400).json({ error: "Testo DBML mancante" });

  try {
    const parser = new Parser();
    const db = parser.parse(dbmlText, "dbml");
    const openapi = generateOpenAPI(db.schemas[0]);
    res.json(openapi);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  logService("BACKEND", "1.0.0", PORT, startTime);
});
