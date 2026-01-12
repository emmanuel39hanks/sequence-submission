# Extract

> Pull specific data from documents into structured JSON

Extract returns specific fields from documents as structured JSON. You define a schema with the fields you need, and Extract returns values matching that schema.

Under the hood, Extract runs [Parse](/parse/overview) to process the document (OCR, layout detection, table parsing), then uses an LLM to locate and extract the specified fields.

***

## Parse vs Extract

Both endpoints process documents, but they answer different questions.

**Parse** answers: "What's in this document?" It returns all content as structured chunks with positions and types. Use Parse for RAG pipelines, document viewers, or when you need to feed full content to an LLM.

**Extract** answers: "What is the value of X?" It returns only the specific fields you request. Extract runs Parse internally, then uses AI to pull out values matching your schema.

The key insight is that **Extract can only return what Parse sees**. If a value doesn't appear in the Parse output (perhaps due to OCR issues or a table format problem), no amount of schema tweaking will extract it.

<Tip>
  When debugging extraction issues, always verify the data exists in the Parse result first.
</Tip>

***

## Quick Start

Given [this investment statement](https://studio.reducto.ai/share/md726aw3w7mfs46659ttkqry0s7se3pd?processor=kh7c9e30evkfb5a4h80dq4xke17sfwck\&fileId=js7e4hrtnh2tsyjqdbz114ceyn7sf1v1), we'll extract the portfolio value change, total income, and top holdings:

<img src="https://mintcdn.com/reducto/VmlAHm6-E3eI_let/images/finance-statement.png?fit=max&auto=format&n=VmlAHm6-E3eI_let&q=85&s=8dcb72304454123172977d5b2556e0cf" alt="Finance Statement" title="Finance Statement" style={{ width:"84%" }} data-og-width="1436" width="1436" data-og-height="1436" height="1436" data-path="images/finance-statement.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/reducto/VmlAHm6-E3eI_let/images/finance-statement.png?w=280&fit=max&auto=format&n=VmlAHm6-E3eI_let&q=85&s=d8a60931d73690b4d75b2dda53e54b7e 280w, https://mintcdn.com/reducto/VmlAHm6-E3eI_let/images/finance-statement.png?w=560&fit=max&auto=format&n=VmlAHm6-E3eI_let&q=85&s=97a2ac9000a629881be97f408f51f4b4 560w, https://mintcdn.com/reducto/VmlAHm6-E3eI_let/images/finance-statement.png?w=840&fit=max&auto=format&n=VmlAHm6-E3eI_let&q=85&s=7322ea484d2feddc49d9fd2c7374829e 840w, https://mintcdn.com/reducto/VmlAHm6-E3eI_let/images/finance-statement.png?w=1100&fit=max&auto=format&n=VmlAHm6-E3eI_let&q=85&s=2200032bdc2ccd970e7958490e961131 1100w, https://mintcdn.com/reducto/VmlAHm6-E3eI_let/images/finance-statement.png?w=1650&fit=max&auto=format&n=VmlAHm6-E3eI_let&q=85&s=a9721b5b26c29e09565ae4b985c38df7 1650w, https://mintcdn.com/reducto/VmlAHm6-E3eI_let/images/finance-statement.png?w=2500&fit=max&auto=format&n=VmlAHm6-E3eI_let&q=85&s=bfedf0921850925aa85b6cda87d250ff 2500w" />

<CodeGroup>
  ```python Python theme={null}
  from pathlib import Path
  from reducto import Reducto

  client = Reducto()
  upload = client.upload(file=Path("statement.pdf"))

  result = client.extract.run(
      input=upload.file_id,
      instructions={
          "schema": {
              "type": "object",
              "properties": {
                  "portfolio_increase": {
                      "type": "number",
                      "description": "Increase in total portfolio value"
                  },
                  "total_income_ytd": {
                      "type": "number",
                      "description": "Total income year-to-date"
                  },
                  "top_holdings": {
                      "type": "array",
                      "items": {"type": "string"},
                      "description": "Names of top holdings"
                  }
              }
          },
          "system_prompt": "Extract financial data from this investment statement."
      }
  )

  print(result.result)
  ```

  ```javascript Node.js theme={null}
  import Reducto from 'reductoai';
  import fs from 'fs';

  const client = new Reducto();
  const upload = await client.upload({
    file: fs.createReadStream('statement.pdf'),
  });

  const result = await client.extract.run({
    input: upload.file_id,
    instructions: {
      schema: {
        type: 'object',
        properties: {
          portfolio_increase: {
            type: 'number',
            description: 'Increase in total portfolio value'
          },
          total_income_ytd: {
            type: 'number',
            description: 'Total income year-to-date'
          },
          top_holdings: {
            type: 'array',
            items: { type: 'string' },
            description: 'Names of top holdings'
          }
        }
      },
      system_prompt: 'Extract financial data from this investment statement.'
    }
  });

  console.log(result.result);
  ```

  ```go Go theme={null}
  package main

  import (
      "context"
      "fmt"
      "io"
      "os"

      reducto "github.com/reductoai/reducto-go-sdk"
      "github.com/reductoai/reducto-go-sdk/option"
      "github.com/reductoai/reducto-go-sdk/shared"
  )

  func main() {
      client := reducto.NewClient(option.WithAPIKey(os.Getenv("REDUCTO_API_KEY")))

      file, _ := os.Open("statement.pdf")
      defer file.Close()
      upload, _ := client.Upload(context.Background(), reducto.UploadParams{
          File: reducto.F[io.Reader](file),
      })

      schema := map[string]interface{}{
          "type": "object",
          "properties": map[string]interface{}{
              "portfolio_increase": map[string]interface{}{
                  "type":        "number",
                  "description": "Increase in total portfolio value",
              },
              "total_income_ytd": map[string]interface{}{
                  "type":        "number",
                  "description": "Total income year-to-date",
              },
              "top_holdings": map[string]interface{}{
                  "type":        "array",
                  "items":       map[string]interface{}{"type": "string"},
                  "description": "Names of top holdings",
              },
          },
      }

      result, _ := client.Extract.Run(context.Background(), reducto.ExtractRunParams{
          ExtractConfig: reducto.ExtractConfigParam{
              DocumentURL: reducto.F[reducto.ExtractConfigDocumentURLUnionParam](
                  shared.UnionString(upload.FileID),
              ),
              Schema:       reducto.F[interface{}](schema),
              SystemPrompt: reducto.F("Extract financial data from this investment statement."),
          },
      })

      fmt.Printf("%+v\n", result.Result)
  }
  ```

  ```bash cURL theme={null}
  # First upload the file
  FILE_ID=$(curl -s -X POST https://platform.reducto.ai/upload \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -F "file=@statement.pdf" | jq -r '.file_id')

  # Then extract with schema
  curl -X POST https://platform.reducto.ai/extract \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "input": "'$FILE_ID'",
      "instructions": {
        "schema": {
          "type": "object",
          "properties": {
            "portfolio_increase": {
              "type": "number",
              "description": "Increase in total portfolio value"
            },
            "total_income_ytd": {
              "type": "number",
              "description": "Total income year-to-date"
            },
            "top_holdings": {
              "type": "array",
              "items": {"type": "string"},
              "description": "Names of top holdings"
            }
          }
        },
        "system_prompt": "Extract financial data from this investment statement."
      }
    }'
  ```
</CodeGroup>

**What this does:**

1. **Upload** the PDF to get a `file_id`
2. **`Call /extract`** with the file reference and a JSON schema defining the three fields you want
3. **Get back** JSON with exactly those fields populated from the document

```json  theme={null}
{
  "result": [
    {
      "portfolio_increase": 21000.37,
      "total_income_ytd": 23278.62,
      "top_holdings": [
        "Johnson & Johnson (JNJ)",
        "Apple Inc (AAPL)",
        "NH Portfolio 2015 Delphi",
        "Corp Jr Sb Nt Slm Corp",
        "Spi Lkd Nt (OSM)"
      ]
    }
  ],
  "job_id": "9531166f-9725-4854-8096-459785a33972",
  "usage": {"num_fields": 7, "num_pages": 3, "credits": 10.0},
  "studio_link": "https://studio.reducto.ai/job/9531166f-..."
}
```

The `result` is an array containing objects matching your schema. When you enable citations, the response format changes to wrap each value with its source location.

<Card title="Response Format Details" icon="brackets-curly" href="/extract/response-format">
  Full breakdown of result structure, citations, and usage fields.
</Card>

***

## Request Parameters

```python  theme={null}
result = client.extract.run(
    input="...",                    # Required: file_id, jobid://, or URL
    instructions={
        "schema": {...},            # JSON schema defining fields to extract
        "system_prompt": "..."      # Context for the LLM about the document
    },
    settings={
        "array_extract": False,     # Segment document for long arrays
        "citations": {
            "enabled": False,       # Return source locations
            "numerical_confidence": True
        },
        "include_images": False,
        "optimize_for_latency": False
    },
    parsing={...}                   # Parse options (ignored if using jobid://)
)
```

### input (required)

The document to process. Accepts several formats:

| Format          | Example                                  | When to use                        |
| --------------- | ---------------------------------------- | ---------------------------------- |
| Upload response | `reducto://abc123`                       | Local files uploaded via `/upload` |
| Public URL      | `https://example.com/doc.pdf`            | Publicly accessible documents      |
| Presigned URL   | `https://bucket.s3.../doc.pdf?X-Amz-...` | Files in your cloud storage        |
| Job ID          | `jobid://7600c8c5-...`                   | Reuse a previous Parse result      |
| Job ID list     | `["jobid://...", "jobid://..."]`         | Combine multiple parsed documents  |

Using `jobid://` skips the parsing step entirely, which is useful when you want to try different extraction schemas on the same document without re-parsing, or when combining data from multiple documents into a single extraction.

<CodeGroup>
  ```python Python theme={null}
  # Combine multiple parsed documents
  result = client.extract.run(
      input=["jobid://job-1", "jobid://job-2", "jobid://job-3"],
      instructions={"schema": schema}
  )
  ```

  ```javascript Node.js theme={null}
  // Combine multiple parsed documents
  const result = await client.extract.run({
    input: ['jobid://job-1', 'jobid://job-2', 'jobid://job-3'],
    instructions: { schema }
  });
  ```

  ```go Go theme={null}
  // Combine multiple parsed documents
  result, _ := client.Extract.Run(context.Background(), reducto.ExtractRunParams{
      ExtractConfig: reducto.ExtractConfigParam{
          DocumentURL: reducto.F[reducto.ExtractConfigDocumentURLUnionParam](
              reducto.ExtractConfigDocumentURLArrayParam{
                  shared.UnionString("jobid://job-1"),
                  shared.UnionString("jobid://job-2"),
                  shared.UnionString("jobid://job-3"),
              },
          ),
          Schema: reducto.F[interface{}](schema),
      },
  })
  ```

  ```bash cURL theme={null}
  curl -X POST https://platform.reducto.ai/extract \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "input": ["jobid://job-1", "jobid://job-2", "jobid://job-3"],
      "instructions": {"schema": {...}}
    }'
  ```
</CodeGroup>

### instructions

| Field           | Purpose                                                                                                                                                                                                                                                                                                                     |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `schema`        | JSON schema defining target fields and types. Field names and descriptions directly influence extraction quality because the LLM uses them to locate values. A field called `invoice_total` with description `"The total amount due, typically at the bottom of the invoice"` performs better than a generic `total` field. |
| `system_prompt` | Document-level context. Describe what kind of document this is or highlight edge cases. Field-specific instructions belong in schema descriptions, not here.                                                                                                                                                                |

### settings

| Field                            | Default | Purpose                                                                                                                                                                                          |
| -------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `array_extract`                  | `false` | For documents with repeating data (line items, transactions). Segments the document, extracts from each segment, and merges results. Required when you need complete arrays from long documents. |
| `citations.enabled`              | `false` | Return page number, bounding box, and source text for each extracted value. Useful for verification and debugging.                                                                               |
| `citations.numerical_confidence` | `true`  | When citations are enabled, include a 0-1 confidence score instead of just "high"/"low".                                                                                                         |
| `include_images`                 | `false` | Include page images in the extraction context. Can help with visually complex documents but increases cost.                                                                                      |
| `optimize_for_latency`           | `false` | Prioritize speed at 2x credit cost. Jobs get higher priority in the processing queue.                                                                                                            |

<Warning>
  Citations cannot be used with chunking. If you enable `settings.citations.enabled`, the parsing step automatically disables chunking. This is because citations require knowing exactly where each piece of content came from, which chunking obscures.
</Warning>

### parsing

Since Extract runs Parse internally, you can configure how parsing works. These options are ignored if your `input` is a `jobid://` reference.

Common options:

<CodeGroup>
  ```python Python theme={null}
  result = client.extract.run(
      input=upload.file_id,
      instructions={"schema": schema},
      parsing={
          "enhance": {
              "agentic": [{"scope": "table"}]  # LLM correction for tables
          },
          "formatting": {
              "table_output_format": "html"     # Better for complex tables
          },
          "settings": {
              "page_range": {"start": 1, "end": 10},  # Process specific pages
              "document_password": "secret"            # For encrypted PDFs
          }
      }
  )
  ```

  ```javascript Node.js theme={null}
  const result = await client.extract.run({
    input: upload.file_id,
    instructions: { schema },
    parsing: {
      enhance: {
        agentic: [{ scope: 'table' }]  // LLM correction for tables
      },
      formatting: {
        table_output_format: 'html'     // Better for complex tables
      },
      settings: {
        page_range: { start: 1, end: 10 },  // Process specific pages
        document_password: 'secret'          // For encrypted PDFs
      }
    }
  });
  ```

  ```go Go theme={null}
  result, _ := client.Extract.Run(context.Background(), reducto.ExtractRunParams{
      ExtractConfig: reducto.ExtractConfigParam{
          DocumentURL: reducto.F[reducto.ExtractConfigDocumentURLUnionParam](
              shared.UnionString(upload.FileID),
          ),
          Schema: reducto.F[interface{}](schema),
          Options: reducto.F(shared.BaseProcessingOptionsParam{
              TableOutputFormat: reducto.F(shared.BaseProcessingOptionsTableOutputFormatHTML),
              PageRange: reducto.F(shared.PageRangeParam{
                  Start: reducto.F(int64(1)),
                  End:   reducto.F(int64(10)),
              }),
              DocumentPassword: reducto.F("secret"),
          }),
          AdvancedOptions: reducto.F(shared.AdvancedProcessingOptionsParam{
              Agentic: reducto.F([]shared.AgenticModeConfigParam{
                  {Scope: reducto.F(shared.AgenticModeConfigScopeTable)},
              }),
          }),
      },
  })
  ```

  ```bash cURL theme={null}
  curl -X POST https://platform.reducto.ai/extract \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "input": "reducto://your-file-id",
      "instructions": {"schema": {...}},
      "parsing": {
        "enhance": {
          "agentic": [{"scope": "table"}]
        },
        "formatting": {
          "table_output_format": "html"
        },
        "settings": {
          "page_range": {"start": 1, "end": 10},
          "document_password": "secret"
        }
      }
    }'
  ```
</CodeGroup>

<Card title="Parse Configuration" icon="gear" href="/parse/overview#configuration">
  All available parsing options.
</Card>

***

## Schema vs Schemaless

Extract supports two modes of operation: schema-based extraction (the default) and schemaless extraction.

**Schema-based extraction** is what most users need. You define a JSON schema specifying exactly which fields to extract and their types. The model returns data matching your schema structure. This gives you predictable, typed output that integrates cleanly with your application code.

<CodeGroup>
  ```python Python theme={null}
  # Schema-based: you define the exact structure
  result = client.extract.run(
      input=upload.file_id,
      instructions={
          "schema": {
              "type": "object",
              "properties": {
                  "invoice_number": {"type": "string"},
                  "total": {"type": "number"}
              }
          }
      }
  )
  ```

  ```javascript Node.js theme={null}
  // Schema-based: you define the exact structure
  const result = await client.extract.run({
    input: upload.file_id,
    instructions: {
      schema: {
        type: 'object',
        properties: {
          invoice_number: { type: 'string' },
          total: { type: 'number' }
        }
      }
    }
  });
  ```

  ```go Go theme={null}
  // Schema-based: you define the exact structure
  schema := map[string]interface{}{
      "type": "object",
      "properties": map[string]interface{}{
          "invoice_number": map[string]interface{}{"type": "string"},
          "total":          map[string]interface{}{"type": "number"},
      },
  }
  result, _ := client.Extract.Run(context.Background(), reducto.ExtractRunParams{
      ExtractConfig: reducto.ExtractConfigParam{
          DocumentURL: reducto.F[reducto.ExtractConfigDocumentURLUnionParam](
              shared.UnionString(upload.FileID),
          ),
          Schema: reducto.F[interface{}](schema),
      },
  })
  ```

  ```bash cURL theme={null}
  curl -X POST https://platform.reducto.ai/extract \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "input": "reducto://your-file-id",
      "instructions": {
        "schema": {
          "type": "object",
          "properties": {
            "invoice_number": {"type": "string"},
            "total": {"type": "number"}
          }
        }
      }
    }'
  ```
</CodeGroup>

**Schemaless extraction** lets the model decide what to extract based on a natural language prompt. Instead of providing a schema, you describe what you want in plain English. The model analyzes the document and returns whatever it deems relevant. This is useful for exploration or when you don't know the document structure in advance.

<CodeGroup>
  ```python Python theme={null}
  # Schemaless: the model decides what to extract
  result = client.extract.run(
      input=upload.file_id,
      instructions={
          "system_prompt": "Extract all the key financial information from this invoice"
      }
  )
  ```

  ```javascript Node.js theme={null}
  // Schemaless: the model decides what to extract
  const result = await client.extract.run({
    input: upload.file_id,
    instructions: {
      system_prompt: 'Extract all the key financial information from this invoice'
    }
  });
  ```

  ```bash cURL theme={null}
  curl -X POST https://platform.reducto.ai/extract \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "input": "reducto://your-file-id",
      "instructions": {
        "system_prompt": "Extract all the key financial information from this invoice"
      }
    }'
  ```
</CodeGroup>

Use schema-based extraction for production workflows where you need consistent output structure. Use schemaless extraction when exploring new document types or building prototypes.

<Card title="Schema Best Practices" icon="lightbulb" href="/extraction/best-practices-extract">
  Detailed guidance on schema design, naming conventions, and descriptions.
</Card>

***

## Array Extraction

Standard extraction works well for short documents, but for documents with many repeating items (hundreds of transactions, long invoice line items), you need array extraction.

The problem: LLMs have context limits. When a document is too long, items toward the end may be truncated or missed. Array extraction solves this by segmenting the document, extracting from each segment, and merging the results.

<CodeGroup>
  ```python Python theme={null}
  result = client.extract.run(
      input=upload.file_id,
      instructions={
          "schema": {
              "type": "object",
              "properties": {
                  "transactions": {
                      "type": "array",
                      "items": {
                          "type": "object",
                          "properties": {
                              "date": {"type": "string"},
                              "description": {"type": "string"},
                              "amount": {"type": "number"}
                          }
                      }
                  }
              }
          }
      },
      settings={"array_extract": True}
  )
  ```

  ```javascript Node.js theme={null}
  const result = await client.extract.run({
    input: upload.file_id,
    instructions: {
      schema: {
        type: 'object',
        properties: {
          transactions: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                date: { type: 'string' },
                description: { type: 'string' },
                amount: { type: 'number' }
              }
            }
          }
        }
      }
    },
    settings: { array_extract: true }
  });
  ```

  ```go Go theme={null}
  schema := map[string]interface{}{
      "type": "object",
      "properties": map[string]interface{}{
          "transactions": map[string]interface{}{
              "type": "array",
              "items": map[string]interface{}{
                  "type": "object",
                  "properties": map[string]interface{}{
                      "date":        map[string]interface{}{"type": "string"},
                      "description": map[string]interface{}{"type": "string"},
                      "amount":      map[string]interface{}{"type": "number"},
                  },
              },
          },
      },
  }
  result, _ := client.Extract.Run(context.Background(), reducto.ExtractRunParams{
      ExtractConfig: reducto.ExtractConfigParam{
          DocumentURL: reducto.F[reducto.ExtractConfigDocumentURLUnionParam](
              shared.UnionString(upload.FileID),
          ),
          Schema: reducto.F[interface{}](schema),
          ArrayExtract: reducto.F(shared.ArrayExtractConfigParam{
              Enabled: reducto.F(true),
          }),
      },
  })
  ```

  ```bash cURL theme={null}
  curl -X POST https://platform.reducto.ai/extract \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "input": "reducto://your-file-id",
      "instructions": {
        "schema": {
          "type": "object",
          "properties": {
            "transactions": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "date": {"type": "string"},
                  "description": {"type": "string"},
                  "amount": {"type": "number"}
                }
              }
            }
          }
        }
      },
      "settings": {"array_extract": true}
    }'
  ```
</CodeGroup>

<Note>
  Array extraction requires at least one top-level property of type `array` in your schema. If your schema has no arrays, the endpoint returns an error.
</Note>

For truly critical arrays where you cannot afford to miss any items, consider [Agent-in-the-Loop](/extraction/agent-in-the-loop), which uses an AI agent to iteratively verify completeness at the cost of additional latency.

<Card title="Array Extraction Guide" icon="table-list" href="/extraction/array-extract">
  Detailed configuration and algorithm options.
</Card>

***

## Citations

Citations link each extracted value back to its source location in the document. Enable them when you need to verify extractions or show users where values came from.

<CodeGroup>
  ```python Python theme={null}
  result = client.extract.run(
      input=upload.file_id,
      instructions={"schema": schema},
      settings={
          "citations": {
              "enabled": True
          }
      }
  )

  # With citations enabled, result is a dict with wrapped values
  field = result.result["total_amount"]
  print(f"Value: {field.value}")
  print(f"Found on page {field.citations[0].bbox.page}")
  print(f"Confidence: {field.citations[0].confidence}")
  ```

  ```javascript Node.js theme={null}
  const result = await client.extract.run({
    input: upload.file_id,
    instructions: { schema },
    settings: {
      citations: {
        enabled: true
      }
    }
  });

  // With citations enabled, result is an object with wrapped values
  const field = result.result.total_amount;
  console.log(`Value: ${field.value}`);
  console.log(`Found on page ${field.citations[0].bbox.page}`);
  console.log(`Confidence: ${field.citations[0].confidence}`);
  ```

  ```go Go theme={null}
  result, _ := client.Extract.Run(context.Background(), reducto.ExtractRunParams{
      ExtractConfig: reducto.ExtractConfigParam{
          DocumentURL: reducto.F[reducto.ExtractConfigDocumentURLUnionParam](
              shared.UnionString(upload.FileID),
          ),
          Schema:            reducto.F[interface{}](schema),
          GenerateCitations: reducto.F(true),
      },
  })

  // With citations enabled, access wrapped values
  resultMap := result.Result.(map[string]interface{})
  field := resultMap["total_amount"].(map[string]interface{})
  fmt.Printf("Value: %v\n", field["value"])
  citations := field["citations"].([]interface{})
  bbox := citations[0].(map[string]interface{})["bbox"].(map[string]interface{})
  fmt.Printf("Found on page %v\n", bbox["page"])
  ```

  ```bash cURL theme={null}
  curl -X POST https://platform.reducto.ai/extract \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "input": "reducto://your-file-id",
      "instructions": {"schema": {...}},
      "settings": {
        "citations": {
          "enabled": true
        }
      }
    }'
  ```
</CodeGroup>

When citations are enabled, the response format changes. Each value is wrapped in an object containing `value` and `citations`:

```json  theme={null}
{
  "result": {
    "total_amount": {
      "value": 23278.62,
      "citations": [
        {
          "type": "Table",
          "content": "Total: $23,278.62",
          "bbox": {"left": 0.04, "top": 0.26, "width": 0.45, "height": 0.50, "page": 3},
          "confidence": "high"
        }
      ]
    }
  }
}
```

Each citation includes:

* **Page number** where the value was found
* **Bounding box** coordinates (normalized 0-1)
* **Confidence** as `"high"` or `"low"`
* **Source text** the original text that was extracted from

<Card title="Citations Guide" icon="quote-left" href="/extraction/citations">
  Working with bounding boxes and confidence scores.
</Card>

***

## Troubleshooting

<AccordionGroup>
  <Accordion title="Outputs differ between runs">
    LLM outputs are inherently non-deterministic. Small variations are normal. To reduce variance:

    1. Use enums to constrain possible values
    2. Make field descriptions more specific
    3. Add examples in your system prompt

    If you need identical outputs for identical inputs, consider caching results by document hash.
  </Accordion>

  <Accordion title="Only the first pages are processed">
    This typically happens with long documents containing arrays. Enable `array_extract` to process the full document:

    <CodeGroup>
      ```python Python theme={null}
      result = client.extract.run(
          input=upload.file_id,
          instructions={"schema": schema},
          settings={"array_extract": True}
      )
      ```

      ```javascript Node.js theme={null}
      const result = await client.extract.run({
        input: upload.file_id,
        instructions: { schema },
        settings: { array_extract: true }
      });
      ```

      ```go Go theme={null}
      result, _ := client.Extract.Run(context.Background(), reducto.ExtractRunParams{
          ExtractConfig: reducto.ExtractConfigParam{
              DocumentURL: reducto.F[reducto.ExtractConfigDocumentURLUnionParam](
                  shared.UnionString(upload.FileID),
              ),
              Schema: reducto.F[interface{}](schema),
              ArrayExtract: reducto.F(shared.ArrayExtractConfigParam{
                  Enabled: reducto.F(true),
              }),
          },
      })
      ```

      ```bash cURL theme={null}
      curl -X POST https://platform.reducto.ai/extract \
        -H "Authorization: Bearer $REDUCTO_API_KEY" \
        -H "Content-Type: application/json" \
        -d '{
          "input": "reducto://your-file-id",
          "instructions": {"schema": {...}},
          "settings": {"array_extract": true}
        }'
      ```
    </CodeGroup>

    You can also add guidance in your system prompt: "Process all pages in the document, not just the beginning."
  </Accordion>

  <Accordion title="Missing values from schema">
    When expected fields come back empty:

    1. **Check the Parse output first.** Extract can only find what Parse sees. Run `client.parse.run(input=upload.file_id)` and verify the value appears in the content.
    2. **If it's in Parse output**, refine your schema. Add better field descriptions that match how the value appears in the document.
    3. **If it's not in Parse output**, adjust your parsing configuration. Try enabling agentic mode for tables, or changing the table output format to HTML.

    For long arrays, also try enabling `array_extract`.
  </Accordion>

  <Accordion title="Hallucinated or computed values">
    Extract returns only what's on the document. If you request calculated fields (like "annual cost" when only monthly appears), the model may fabricate values.

    **Solution**: Extract raw values and compute in your code:

    <CodeGroup>
      ```python Python theme={null}
      monthly_cost = result.result["monthly_cost"].value
      annual_cost = monthly_cost * 12  # Compute yourself
      ```

      ```javascript Node.js theme={null}
      const monthlyCost = result.result.monthly_cost.value;
      const annualCost = monthlyCost * 12;  // Compute yourself
      ```

      ```go Go theme={null}
      resultMap := result.Result.(map[string]interface{})
      monthlyCost := resultMap["monthly_cost"].(map[string]interface{})["value"].(float64)
      annualCost := monthlyCost * 12  // Compute yourself
      ```
    </CodeGroup>

    Enable citations to verify source locations for any suspicious values.
  </Accordion>

  <Accordion title="Schema is too large">
    Very large schemas may exceed LLM token limits and fail with a 422 error. Solutions:

    1. Flatten deeply nested structures
    2. Remove unnecessary fields
    3. Split into multiple extraction calls

    As a rule of thumb, keep schemas under 50 fields. If you need more, consider breaking the extraction into logical groups.
  </Accordion>

  <Accordion title="Citations and chunking error">
    If you see "Citations and chunking cannot be enabled at the same time", you have conflicting options.

    When citations are enabled, chunking is automatically disabled in the parsing step. If you're explicitly setting chunking options in `parsing.retrieval.chunking`, either remove them or disable citations.
  </Accordion>

  <Accordion title="Password-protected PDF">
    Pass the document password in parsing settings:

    <CodeGroup>
      ```python Python theme={null}
      result = client.extract.run(
          input=upload.file_id,
          instructions={"schema": schema},
          parsing={
              "settings": {"document_password": "your-password"}
          }
      )
      ```

      ```javascript Node.js theme={null}
      const result = await client.extract.run({
        input: upload.file_id,
        instructions: { schema },
        parsing: {
          settings: { document_password: 'your-password' }
        }
      });
      ```

      ```go Go theme={null}
      result, _ := client.Extract.Run(context.Background(), reducto.ExtractRunParams{
          ExtractConfig: reducto.ExtractConfigParam{
              DocumentURL: reducto.F[reducto.ExtractConfigDocumentURLUnionParam](
                  shared.UnionString(upload.FileID),
              ),
              Schema: reducto.F[interface{}](schema),
              Options: reducto.F(shared.BaseProcessingOptionsParam{
                  DocumentPassword: reducto.F("your-password"),
              }),
          },
      })
      ```

      ```bash cURL theme={null}
      curl -X POST https://platform.reducto.ai/extract \
        -H "Authorization: Bearer $REDUCTO_API_KEY" \
        -H "Content-Type: application/json" \
        -d '{
          "input": "reducto://your-file-id",
          "instructions": {"schema": {...}},
          "parsing": {
            "settings": {"document_password": "your-password"}
          }
        }'
      ```
    </CodeGroup>
  </Accordion>
</AccordionGroup>

***

## Next Steps

<CardGroup cols={2}>
  <Card title="Response Format" icon="brackets-curly" href="/extract/response-format">
    Full breakdown of the response structure.
  </Card>

  <Card title="Best Practices" icon="lightbulb" href="/extraction/best-practices-extract">
    Schema design and prompt writing tips.
  </Card>

  <Card title="Array Extraction" icon="table-list" href="/extraction/array-extract">
    Handle long documents with repeating data.
  </Card>

  <Card title="Citations" icon="quote-left" href="/extraction/citations">
    Trace values back to source locations.
  </Card>
</CardGroup>


---

> To find navigation and other pages in this documentation, fetch the llms.txt file at: https://docs.reducto.ai/llms.txt
# Extract Response Format

> Understanding extracted data, citations, and usage

Extract returns your extracted data as structured JSON matching your schema. The response format differs depending on whether citations are enabled.

***

## Response Structure

### Without Citations (Default)

When citations are disabled (the default), `result` contains an array of objects with your extracted values directly:

```json  theme={null}
{
  "job_id": "9531166f-9725-4854-8096-459785a33972",
  "result": [
    {
      "invoice_number": "INV-2024-001",
      "total": 1575.00,
      "line_items": [
        {
          "description": "Professional Services",
          "quantity": 10,
          "amount": 1500.00
        },
        {
          "description": "Materials",
          "quantity": 1,
          "amount": 75.00
        }
      ]
    }
  ],
  "usage": {
    "num_pages": 1,
    "num_fields": 8,
    "credits": 8.0
  },
  "studio_link": "https://studio.reducto.ai/job/9531166f-..."
}
```

### Top-Level Fields

| Field              | Type            | Description                                                                                                     |
| ------------------ | --------------- | --------------------------------------------------------------------------------------------------------------- |
| `job_id`           | string          | Unique identifier for this extraction job. Use this to retrieve results later or reference in support requests. |
| `result`           | array or object | Without citations: an array containing your extracted data. With citations: an object with wrapped values.      |
| `usage.num_pages`  | integer         | Number of document pages processed.                                                                             |
| `usage.num_fields` | integer         | Total number of fields extracted, including nested fields in arrays.                                            |
| `usage.credits`    | number          | Credits consumed for this extraction.                                                                           |
| `studio_link`      | string          | Link to view and debug this extraction in Reducto Studio.                                                       |

***

## Accessing Values

### Without Citations

When citations are disabled, access values directly from the result array:

<CodeGroup>
  ```python Python theme={null}
  # Access the first (usually only) result object
  data = result.result[0]

  # Access scalar fields directly
  invoice_number = data["invoice_number"]
  total = data["total"]

  # Access array items
  for item in data["line_items"]:
      print(f"{item['description']}: ${item['amount']}")
  ```

  ```javascript Node.js theme={null}
  // Access the first (usually only) result object
  const data = result.result[0];

  // Access scalar fields directly
  const invoiceNumber = data.invoice_number;
  const total = data.total;

  // Access array items
  for (const item of data.line_items) {
    console.log(`${item.description}: $${item.amount}`);
  }
  ```

  ```go Go theme={null}
  // Access the first result object
  data := result.Result[0]

  // Access fields from the map
  invoiceNumber := data["invoice_number"]
  total := data["total"]

  // Access array items
  lineItems := data["line_items"].([]interface{})
  for _, item := range lineItems {
      itemMap := item.(map[string]interface{})
      fmt.Printf("%s: $%.2f\n", itemMap["description"], itemMap["amount"])
  }
  ```
</CodeGroup>

### With Citations

When citations are enabled, values are wrapped in objects with `value` and `citations` fields:

<CodeGroup>
  ```python Python theme={null}
  # With citations, result is a dict (not an array)
  invoice_number = result.result["invoice_number"].value
  total = result.result["total"].value

  # Access array items
  for item in result.result["line_items"]:
      print(f"{item['description'].value}: ${item['amount'].value}")
  ```

  ```javascript Node.js theme={null}
  // With citations, result is an object (not an array)
  const invoiceNumber = result.result.invoice_number.value;
  const total = result.result.total.value;

  // Access array items
  for (const item of result.result.line_items) {
    console.log(`${item.description.value}: $${item.amount.value}`);
  }
  ```

  ```go Go theme={null}
  // With citations, result is a map with wrapped values
  invoiceNumber := result.Result["invoice_number"].(map[string]interface{})["value"]
  total := result.Result["total"].(map[string]interface{})["value"]

  // Access array items
  lineItems := result.Result["line_items"].([]interface{})
  for _, item := range lineItems {
      itemMap := item.(map[string]interface{})
      desc := itemMap["description"].(map[string]interface{})["value"]
      amount := itemMap["amount"].(map[string]interface{})["value"]
      fmt.Printf("%s: $%.2f\n", desc, amount)
  }
  ```
</CodeGroup>

When a field cannot be extracted, it may appear as `null` or be absent entirely, depending on whether it was marked as required in your schema.

***

## Citations

When `settings.citations.enabled` is `true`, the response format changes. The `result` becomes an object (not an array), and each value is wrapped with citation data:

```json  theme={null}
{
  "result": {
    "total": {
      "value": 1575.00,
      "citations": [
        {
          "type": "Table",
          "content": "Total Due: $1,575.00",
          "bbox": {
            "left": 0.65,
            "top": 0.82,
            "width": 0.25,
            "height": 0.03,
            "page": 1,
            "original_page": 1
          },
          "confidence": "high",
          "granular_confidence": {
            "extract_confidence": 0.95,
            "parse_confidence": 0.91
          },
          "parentBlock": {
            "type": "Table",
            "content": "Invoice Total\nTotal Due: $1,575.00",
            "bbox": {"left": 0.60, "top": 0.78, "width": 0.35, "height": 0.08, "page": 1}
          }
        }
      ]
    }
  }
}
```

### Citation Fields

| Field                 | Description                                                                                                                       |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `type`                | Block type where the value was found: `Text`, `Table`, `Key Value`, etc.                                                          |
| `content`             | The source text from which the value was extracted. May differ slightly from the extracted value due to formatting normalization. |
| `bbox`                | Bounding box coordinates for the source location.                                                                                 |
| `confidence`          | Overall confidence as `"high"` or `"low"`.                                                                                        |
| `granular_confidence` | Detailed confidence breakdown with `extract_confidence` (0-1) and `parse_confidence` (0-1).                                       |
| `parentBlock`         | The larger Parse block containing this citation. Useful for context when the citation is very granular.                           |

### Bounding Box Coordinates

All coordinates are normalized to the range \[0, 1] relative to page dimensions:

| Field           | Description                                                                                            |
| --------------- | ------------------------------------------------------------------------------------------------------ |
| `left`          | Distance from the left edge. 0 is the left margin, 1 is the right margin.                              |
| `top`           | Distance from the top edge. 0 is the top, 1 is the bottom.                                             |
| `width`         | Width as a fraction of page width.                                                                     |
| `height`        | Height as a fraction of page height.                                                                   |
| `page`          | Page number (1-indexed) in the processed document.                                                     |
| `original_page` | Page number in the original document. Differs from `page` when using `page_range` to process a subset. |

To convert to pixel coordinates, multiply by the page dimensions:

<CodeGroup>
  ```python Python theme={null}
  # If your page is 612x792 pixels (standard letter)
  bbox = citation.bbox
  pixel_left = bbox.left * 612
  pixel_top = bbox.top * 792
  pixel_width = bbox.width * 612
  pixel_height = bbox.height * 792
  ```

  ```javascript Node.js theme={null}
  // If your page is 612x792 pixels (standard letter)
  const bbox = citation.bbox;
  const pixelLeft = bbox.left * 612;
  const pixelTop = bbox.top * 792;
  const pixelWidth = bbox.width * 612;
  const pixelHeight = bbox.height * 792;
  ```

  ```go Go theme={null}
  // If your page is 612x792 pixels (standard letter)
  bbox := citation.Bbox
  pixelLeft := bbox.Left * 612
  pixelTop := bbox.Top * 792
  pixelWidth := bbox.Width * 612
  pixelHeight := bbox.Height * 792
  ```
</CodeGroup>

### Array Citations

For array fields, each item in the array has its own citations. The structure mirrors the data:

```json  theme={null}
{
  "line_items": [
    {
      "description": {
        "value": "Professional Services",
        "citations": [{"bbox": {...}, "content": "Professional Services", ...}]
      },
      "amount": {
        "value": 1500.00,
        "citations": [{"bbox": {...}, "content": "$1,500.00", ...}]
      }
    },
    {
      "description": {
        "value": "Materials",
        "citations": [{"bbox": {...}, "content": "Materials", ...}]
      },
      "amount": {
        "value": 75.00,
        "citations": [{"bbox": {...}, "content": "$75.00", ...}]
      }
    }
  ]
}
```

Each field within each array item has its own citation pointing to where that specific value was found.

***

## Spreadsheet Citations

Excel and other spreadsheet formats use a different coordinate system because they have cells, not continuous pages.

### Coordinate Differences

| Aspect            | PDFs/Images             | Spreadsheets                       |
| ----------------- | ----------------------- | ---------------------------------- |
| Coordinate system | Normalized 0-1 range    | Cell positions (1-indexed)         |
| `left`            | Fraction of page width  | Column number (1 = A, 2 = B, etc.) |
| `top`             | Fraction of page height | Row number                         |
| `width`           | Fraction of page width  | Number of columns spanned          |
| `height`          | Fraction of page height | Number of rows spanned             |
| `page`            | Page number             | Sheet index (1 = first sheet)      |

### Example Spreadsheet Citation

```json  theme={null}
{
  "bbox": {
    "left": 2,       // Column B
    "top": 5,        // Row 5
    "width": 1,      // Single column
    "height": 1,     // Single row
    "page": 1,       // First sheet
    "original_page": 1
  }
}
```

This citation points to cell B5 on the first sheet. The coordinates map directly to Excel's A1 notation, making it straightforward to locate the source cell programmatically.

***

## Confidence Scores

Confidence indicates how certain the extraction is about a value. Each citation includes both summary and detailed confidence information.

### Summary Confidence

The `confidence` field provides a quick assessment:

```json  theme={null}
"confidence": "high"
```

Values are either `"high"` or `"low"` based on internal thresholds.

### Granular Confidence

The `granular_confidence` object provides detailed numerical scores:

```json  theme={null}
"granular_confidence": {
  "extract_confidence": 0.95,
  "parse_confidence": 0.91
}
```

| Score                | Description                                                                                                 |
| -------------------- | ----------------------------------------------------------------------------------------------------------- |
| `extract_confidence` | How confident the extraction LLM is about this value (0-1). May be `null` for array items.                  |
| `parse_confidence`   | How confident the parsing stage was about the source text (0-1). Reflects OCR and layout detection quality. |

Use granular confidence when you need to set custom thresholds or debug extraction issues. Low `parse_confidence` suggests the source document may have OCR or layout problems. Low `extract_confidence` suggests the schema description may need refinement.

***

## Usage and Credits

The `usage` object shows what was processed and what it cost:

```json  theme={null}
{
  "usage": {
    "num_pages": 3,
    "num_fields": 24,
    "credits": 12.0
  }
}
```

| Field        | Description                                                                                                                      |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| `num_pages`  | Document pages that were processed. Affected by `page_range` settings.                                                           |
| `num_fields` | Total leaf fields extracted. A schema with 5 scalar fields and an array of 10 objects with 2 fields each would report 25 fields. |
| `credits`    | Credits charged. Based on pages processed plus complexity factors like agentic modes and latency optimization.                   |

Credit calculation varies based on:

* Number of pages processed
* Whether agentic parsing modes were used
* Whether `optimize_for_latency` was enabled (2x multiplier)
* Spreadsheet complexity (cell count for Excel files)

See [Credit Usage](/faq/credit-usage-overview#extract-endpoint) for detailed pricing.

***

## Complete Example

<Accordion title="Full response with citations enabled">
  ```json  theme={null}
  {
    "job_id": "543d1950-068c-4e38-981d-98903326b554",
    "result": {
      "invoice_number": {
        "value": "INV-2024-001",
        "citations": [
          {
            "type": "Text",
            "content": "Invoice #INV-2024-001",
            "bbox": {"left": 0.70, "top": 0.08, "width": 0.20, "height": 0.02, "page": 1, "original_page": 1},
            "confidence": "high",
            "granular_confidence": {"extract_confidence": 0.98, "parse_confidence": 0.95}
          }
        ]
      },
      "date": {
        "value": "2024-01-15",
        "citations": [
          {
            "type": "Text",
            "content": "Date: January 15, 2024",
            "bbox": {"left": 0.70, "top": 0.11, "width": 0.15, "height": 0.02, "page": 1, "original_page": 1},
            "confidence": "high",
            "granular_confidence": {"extract_confidence": 0.96, "parse_confidence": 0.94}
          }
        ]
      },
      "total": {
        "value": 1575.00,
        "citations": [
          {
            "type": "Table",
            "content": "Total: $1,575.00",
            "bbox": {"left": 0.75, "top": 0.85, "width": 0.15, "height": 0.02, "page": 1, "original_page": 1},
            "confidence": "high",
            "granular_confidence": {"extract_confidence": 0.97, "parse_confidence": 0.91}
          }
        ]
      },
      "line_items": [
        {
          "description": {
            "value": "Professional Services",
            "citations": [
              {
                "type": "Table",
                "content": "Professional Services",
                "bbox": {"left": 0.10, "top": 0.45, "width": 0.35, "height": 0.02, "page": 1, "original_page": 1},
                "confidence": "high",
                "granular_confidence": {"extract_confidence": null, "parse_confidence": 0.93}
              }
            ]
          },
          "amount": {
            "value": 1500.00,
            "citations": [
              {
                "type": "Table",
                "content": "$1,500.00",
                "bbox": {"left": 0.78, "top": 0.45, "width": 0.12, "height": 0.02, "page": 1, "original_page": 1},
                "confidence": "high",
                "granular_confidence": {"extract_confidence": null, "parse_confidence": 0.93}
              }
            ]
          }
        },
        {
          "description": {
            "value": "Materials",
            "citations": [
              {
                "type": "Table",
                "content": "Materials",
                "bbox": {"left": 0.10, "top": 0.48, "width": 0.20, "height": 0.02, "page": 1, "original_page": 1},
                "confidence": "high",
                "granular_confidence": {"extract_confidence": null, "parse_confidence": 0.91}
              }
            ]
          },
          "amount": {
            "value": 75.00,
            "citations": [
              {
                "type": "Table",
                "content": "$75.00",
                "bbox": {"left": 0.78, "top": 0.48, "width": 0.10, "height": 0.02, "page": 1, "original_page": 1},
                "confidence": "high",
                "granular_confidence": {"extract_confidence": null, "parse_confidence": 0.91}
              }
            ]
          }
        }
      ]
    },
    "usage": {
      "num_pages": 1,
      "num_fields": 8,
      "credits": 6.0
    },
    "studio_link": "https://studio.reducto.ai/job/543d1950-068c-4e38-981d-98903326b554"
  }
  ```
</Accordion>

***

## Related

<CardGroup cols={2}>
  <Card title="Extract Overview" icon="file-export" href="/extract/overview">
    Quick start and parameters.
  </Card>

  <Card title="Citations Guide" icon="quote-left" href="/extraction/citations">
    Working with source locations.
  </Card>

  <Card title="Array Extraction" icon="table-list" href="/extraction/array-extract">
    Handle long documents with repeating data.
  </Card>

  <Card title="Best Practices" icon="lightbulb" href="/extraction/best-practices-extract">
    Schema design and prompt tips.
  </Card>
</CardGroup>


---

> To find navigation and other pages in this documentation, fetch the llms.txt file at: https://docs.reducto.ai/llms.txt

# Extract Best Practices

> Schema design and prompt writing for reliable extractions

Reliable extractions come from understanding the system's architecture. Extract uses an LLM to find and pull values from parsed content, so the quality of your results depends on two things: whether the data exists in the Parse output, and whether your schema helps the LLM locate it.

***

## Start with Parse

When extractions return incorrect values, the root cause is often parsing, not extraction.

<Note>
  Extract never works directly on your original file. It only sees the structured output generated by Parse.
</Note>

Think of Parse as the ground truth layer. Extract is a filter on top of that layer, shaping the parsed content into your schema. If the foundation is wrong, extraction cannot fix it.

If the value you need isn't in the Parse output, no amount of schema tweaking will help. You'll need to adjust your Parse configuration first. Common fixes include:

* **Enabling agentic mode** for tables with misaligned columns or OCR errors
* **Changing table format to HTML** for complex tables with merged cells
* **Adding formatting detection** for signatures, change tracking, and hyperlinks
* **Setting a document password** for password-protected PDFs

Once you confirm the data exists in Parse output, then focus on improving your extraction schema.

***

## Schema Design Principles

Your schema is the primary input to the extraction LLM. It determines not just the output structure, but also what the model looks for in the document.

### Use descriptive field names

The LLM uses field names as search hints. A field called `po_number` will be matched against text like "PO Number" or "Purchase Order #" in the document. Generic names like `field1` or `data` give the model nothing to work with.

```python  theme={null}
# Effective: name matches document terminology
schema = {
    "properties": {
        "invoice_total": {"type": "number"},
        "due_date": {"type": "string"},
        "bill_to_address": {"type": "string"}
    }
}

# Problematic: generic names
schema = {
    "properties": {
        "amount": {"type": "number"},
        "date": {"type": "string"},
        "address": {"type": "string"}
    }
}
```

When your document has multiple dates or amounts, specific names help the model distinguish between them.

### Write descriptions that locate values

Field descriptions aren't just documentation. The LLM reads them to understand what to extract. A good description tells the model where to look and what distinguishes this field from similar ones.

```python  theme={null}
schema = {
    "properties": {
        "contract_date": {
            "type": "string",
            "description": "The date the contract was signed, typically found near the signature block at the end of the document"
        },
        "effective_date": {
            "type": "string",
            "description": "The date when the contract terms take effect, usually stated in the first section"
        },
        "expiration_date": {
            "type": "string",
            "description": "The date when the contract expires, found in the termination clause"
        }
    }
}
```

Each date field is now distinguishable because the description explains where it appears and what it represents.

### Constrain values with enums

When a field has a known set of possible values, use an enum. This prevents hallucination and ensures consistent output formatting.

```python  theme={null}
schema = {
    "properties": {
        "document_type": {
            "type": "string",
            "enum": ["invoice", "receipt", "purchase_order", "credit_memo"],
            "description": "The type of financial document"
        },
        "payment_status": {
            "type": "string",
            "enum": ["paid", "unpaid", "partial", "overdue"],
            "description": "Current payment status"
        }
    }
}
```

Without enums, the model might return "Invoice", "INVOICE", "invoice document", or other variations. Enums force a canonical format.

### Keep nesting shallow

Deeply nested schemas reduce extraction accuracy. Each level of nesting adds cognitive load for the LLM, increasing the chance of structural errors.

```python  theme={null}
# Avoid: deeply nested
schema = {
    "properties": {
        "parties": {
            "type": "object",
            "properties": {
                "buyer": {
                    "type": "object",
                    "properties": {
                        "contact": {
                            "type": "object",
                            "properties": {
                                "address": {"type": "string"}
                            }
                        }
                    }
                }
            }
        }
    }
}

# Better: flattened
schema = {
    "properties": {
        "buyer_name": {"type": "string"},
        "buyer_address": {"type": "string"},
        "buyer_contact_email": {"type": "string"}
    }
}
```

If you need nested output for your application, extract flat data and restructure it in your code.

### Extract only what exists

Extract can only return values that appear in the document. If you request calculated fields or inferred data, the model may hallucinate. This principle extends to any transformation: currency conversion, date formatting, string concatenation. Extract the raw data and transform it yourself.

***

## System Prompts

The system prompt provides document-level context. It's where you describe what kind of document this is and how to handle ambiguity.

The system prompt should have the following:

* **Document type context**: "This is a commercial real estate lease agreement" or "These are bank statements from various institutions"
* **Global extraction rules**: "Extract all individual transactions. Exclude summary rows, headers, and running totals."
* **Edge case handling**: "Some invoices split line items across pages. Treat these as single items."
* **Precision guidance**: "Be thorough and process all pages in the document."

Field-specific instructions work better as descriptions because they're attached to the relevant field. For instance, putting "use YYYY-MM-DD format" in the system prompt would apply to all dates, which might not be what you want for different date fields.

***

## Citations

Citations link each extracted value back to its source location in the document. Enable them when you need to audit extractions, show users where values came from, or debug extraction accuracy.

<CodeGroup>
  ```python Python theme={null}
  result = client.extract.run(
      input=upload.file_id,
      instructions={"schema": schema},
      settings={"citations": {"enabled": True}}
  )
  ```

  ```javascript Node.js theme={null}
  const result = await client.extract.run({
    input: upload.file_id,
    instructions: { schema },
    settings: { citations: { enabled: true } }
  });
  ```

  ```go Go theme={null}
  result, _ := client.Extract.Run(context.Background(), reducto.ExtractRunParams{
      ExtractConfig: reducto.ExtractConfigParam{
          DocumentURL: reducto.F[reducto.ExtractConfigDocumentURLUnionParam](
              shared.UnionString(upload.FileID),
          ),
          Schema:            reducto.F[interface{}](schema),
          GenerateCitations: reducto.F(true),
      },
  })
  ```

  ```bash cURL theme={null}
  curl -X POST https://platform.reducto.ai/extract \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "input": "reducto://your-file-id",
      "instructions": {"schema": {...}},
      "settings": {"citations": {"enabled": true}}
    }'
  ```
</CodeGroup>

When citations are enabled, chunking is automatically disabled because citations require knowing exactly where each piece of content came from.

***

## Related

<CardGroup cols={2}>
  <Card title="Array Extraction" icon="table-list" href="/extraction/array-extract">
    Handle long documents with repeating data.
  </Card>

  <Card title="Agent-in-the-Loop" icon="robot" href="/extraction/agent-in-the-loop">
    AI verification for critical arrays.
  </Card>

  <Card title="Citations" icon="quote-left" href="/extraction/citations">
    Link values to source locations.
  </Card>

  <Card title="Extract Overview" icon="file-export" href="/extract/overview">
    Endpoint basics and parameters.
  </Card>
</CardGroup>


---

> To find navigation and other pages in this documentation, fetch the llms.txt file at: https://docs.reducto.ai/llms.txt