# Parse

> Convert documents into structured JSON with text, tables, and figures

Parse converts your documents into structured JSON. It runs OCR, detects document layout (headers, paragraphs, tables, figures), and returns content organized into chunks for LLM and RAG workflows.

Each element includes its type, page position, and confidence score. It can handle multi-column text, nested tables, forms with handwriting, rotated pages, and documents mixing text with charts and images.

<Tip>
  **Try it live:** See Parse in action with a [sample bank statement in Reducto Studio](https://studio.reducto.ai).
</Tip>

**File size limits:** Upload files up to 100MB directly via the [Upload endpoint](/upload), or up to 5GB via [presigned URL](/upload/large-files). You can also pass public URLs or presigned S3/GCS/Azure URLs directly.

***

## Quick Start

<CodeGroup>
  ```python Python theme={null}
  from pathlib import Path
  from reducto import Reducto

  client = Reducto()

  upload = client.upload(file=Path("invoice.pdf"))
  result = client.parse.run(input=upload.file_id)

  for chunk in result.result.chunks:
      print(chunk.content)
  ```

  ```javascript Node.js theme={null}
  import Reducto from 'reductoai';
  import fs from 'fs';

  const client = new Reducto();

  const upload = await client.upload({
    file: fs.createReadStream('invoice.pdf'),
  });
  const result = await client.parse.run({ input: upload.file_id });

  for (const chunk of result.result.chunks) {
    console.log(chunk.content);
  }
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

      file, _ := os.Open("invoice.pdf")
      defer file.Close()
      upload, _ := client.Upload(context.Background(), reducto.UploadParams{
          File: reducto.F[io.Reader](file),
      })

      result, _ := client.Parse.Run(context.Background(), reducto.ParseRunParams{
          ParseConfig: reducto.ParseConfigParam{
              DocumentURL: reducto.F[reducto.ParseConfigDocumentURLUnionParam](
                  shared.UnionString(upload.FileID),
              ),
          },
      })

      if result.Result.Type == shared.ParseResponseResultTypeFull {
          chunks := result.Result.Chunks.([]shared.ParseResponseResultFullResultChunk)
          for _, chunk := range chunks {
              fmt.Println(chunk.Content)
          }
      }
  }
  ```

  ```bash cURL theme={null}
  # Upload
  FILE_ID=$(curl -s -X POST https://platform.reducto.ai/upload \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -F "file=@invoice.pdf" | jq -r '.file_id')

  # Parse
  curl -X POST https://platform.reducto.ai/parse \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d "{\"input\": \"$FILE_ID\"}"
  ```
</CodeGroup>

***

## What You Get Back

```json  theme={null}
{
  "job_id": "7600c8c5-a52f-49d2-8a7d-d75d1b51e141",
  "duration": 3.89,
  "result": {
    "type": "full",
    "chunks": [
      {
        "content": "# Invoice\n\nBill To: Acme Corp\n123 Main St...",
        "embed": "# Invoice\n\nBill To: Acme Corp...",
        "blocks": [
          {
            "type": "Title",
            "content": "Invoice",
            "bbox": { "left": 0.1, "top": 0.05, "width": 0.3, "height": 0.04, "page": 1 },
            "confidence": "high"
          }
        ]
      }
    ]
  },
  "usage": { "num_pages": 1, "credits": 2.0 },
  "studio_link": "https://studio.reducto.ai/job/7600c8c5-..."
}
```

**Key fields:**

| Field              | What it is                                                                                                                                                         |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `chunks[].content` | The extracted content, formatted as Markdown (headers become `#`, tables become Markdown/HTML tables). Ready to pass to an LLM.                                    |
| `chunks[].embed`   | Same content but optimized for embeddings. When figure/table summaries are enabled, this field contains natural language descriptions instead of raw table markup. |
| `chunks[].blocks`  | The individual elements (paragraphs, tables, figures) with their positions and types. Useful for highlighting or linking back to source.                           |
| `result.type`      | Either `"full"` (content inline) or `"url"` (content at a URL). Large documents return `"url"` to avoid HTTP size limits.                                          |

<Card title="Response Format Details" icon="brackets-curly" href="/parse/response-format">
  Full breakdown of chunks, blocks, bounding boxes, and confidence scores.
</Card>

***

## Input Options

The `input` field accepts four formats:

1. **Upload response** (`reducto://...`): After uploading via `/upload`, use the returned `file_id`. This is the most common method for local files.
2. **Public URL**: Any publicly accessible URL. Reducto fetches the file directly.
3. **Presigned URL**: S3, GCS, or Azure Blob presigned URLs work. Useful when files are in your cloud storage.
4. **Previous job ID** (`jobid://...`): Reprocess a document from a previous parse job without re-uploading. Useful for testing different configurations.

<CodeGroup>
  ```python Python theme={null}
  # From upload
  result = client.parse.run(input=upload.file_id)

  # Public URL
  result = client.parse.run(input="https://example.com/doc.pdf")

  # Presigned S3 URL  
  result = client.parse.run(input="https://bucket.s3.amazonaws.com/doc.pdf?X-Amz-...")

  # Reprocess previous job
  result = client.parse.run(input="jobid://7600c8c5-a52f-49d2-8a7d-d75d1b51e141")
  ```

  ```javascript Node.js theme={null}
  // From upload
  const result = await client.parse.run({ input: upload.file_id });

  // Public URL
  const result = await client.parse.run({ input: 'https://example.com/doc.pdf' });

  // Presigned S3 URL
  const result = await client.parse.run({ input: 'https://bucket.s3.amazonaws.com/doc.pdf?X-Amz-...' });

  // Reprocess previous job
  const result = await client.parse.run({ input: 'jobid://7600c8c5-a52f-49d2-8a7d-d75d1b51e141' });
  ```

  ```go Go theme={null}
  // From upload
  result, _ := client.Parse.Run(context.Background(), reducto.ParseRunParams{
      ParseConfig: reducto.ParseConfigParam{
          DocumentURL: reducto.F[reducto.ParseConfigDocumentURLUnionParam](
              shared.UnionString(upload.FileID),
          ),
      },
  })

  // Public URL
  result, _ := client.Parse.Run(context.Background(), reducto.ParseRunParams{
      ParseConfig: reducto.ParseConfigParam{
          DocumentURL: reducto.F[reducto.ParseConfigDocumentURLUnionParam](
              shared.UnionString("https://example.com/doc.pdf"),
          ),
      },
  })
  ```

  ```bash cURL theme={null}
  # From upload
  curl -X POST https://platform.reducto.ai/parse \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{"input": "reducto://your-file-id"}'

  # Public URL
  curl -X POST https://platform.reducto.ai/parse \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{"input": "https://example.com/doc.pdf"}'

  # Reprocess previous job
  curl -X POST https://platform.reducto.ai/parse \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{"input": "jobid://7600c8c5-a52f-49d2-8a7d-d75d1b51e141"}'
  ```
</CodeGroup>

***

## Sync vs Async

Parse has both synchronous (`/parse`) and asynchronous (`/parse_async`) endpoints. Use async for large documents or when you need webhook delivery.

<Card title="Sync vs Async Guide" icon="clock" href="/async-invocation">
  When to use each, how priority works, webhook setup.
</Card>

***

## Configuration

Parse has several configuration groups. Here are the most commonly changed options:

### Chunking

By default, Parse returns the entire document as one chunk. For RAG applications, you want smaller chunks that can be embedded and retrieved independently.

<CodeGroup>
  ```python Python theme={null}
  result = client.parse.run(
      input=upload.file_id,
      retrieval={
          "chunking": {"chunk_mode": "variable"}
      }
  )
  ```

  ```javascript Node.js theme={null}
  const result = await client.parse.run({
    input: upload.file_id,
    retrieval: {
      chunking: { chunk_mode: 'variable' }
    }
  });
  ```

  ```go Go theme={null}
  result, _ := client.Parse.Run(context.Background(), reducto.ParseRunParams{
      ParseConfig: reducto.ParseConfigParam{
          DocumentURL: reducto.F[reducto.ParseConfigDocumentURLUnionParam](
              shared.UnionString(upload.FileID),
          ),
      },
      Retrieval: reducto.F(reducto.RetrievalParam{
          Chunking: reducto.F(reducto.RetrievalChunkingUnionParam{
              OfVariableChunking: &reducto.VariableChunkingConfigParam{
                  ChunkMode: reducto.F(reducto.VariableChunkingConfigChunkModeVariable),
              },
          }),
      }),
  })
  ```

  ```bash cURL theme={null}
  curl -X POST https://platform.reducto.ai/parse \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "input": "reducto://your-file-id",
      "retrieval": {
        "chunking": {"chunk_mode": "variable"}
      }
    }'
  ```
</CodeGroup>

| Mode       | Behavior                                                                             |
| ---------- | ------------------------------------------------------------------------------------ |
| `disabled` | One chunk for the whole document (default)                                           |
| `variable` | Splits at semantic boundaries (sections, tables, figures stay intact). Best for RAG. |
| `page`     | One chunk per page                                                                   |
| `section`  | Splits at section headers                                                            |

[Full chunking options →](/parsing/chunking-methods)

### Table Output Format

Controls how tables appear in the output.

<CodeGroup>
  ```python Python theme={null}
  result = client.parse.run(
      input=upload.file_id,
      formatting={
          "table_output_format": "html"
      }
  )
  ```

  ```javascript Node.js theme={null}
  const result = await client.parse.run({
    input: upload.file_id,
    formatting: {
      table_output_format: 'html'
    }
  });
  ```

  ```go Go theme={null}
  result, _ := client.Parse.Run(context.Background(), reducto.ParseRunParams{
      ParseConfig: reducto.ParseConfigParam{
          DocumentURL: reducto.F[reducto.ParseConfigDocumentURLUnionParam](
              shared.UnionString(upload.FileID),
          ),
      },
      Formatting: reducto.F(reducto.FormattingParam{
          TableOutputFormat: reducto.F(reducto.FormattingTableOutputFormatHTML),
      }),
  })
  ```

  ```bash cURL theme={null}
  curl -X POST https://platform.reducto.ai/parse \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "input": "reducto://your-file-id",
      "formatting": {
        "table_output_format": "html"
      }
    }'
  ```
</CodeGroup>

| Format    | When to use                                                       |
| --------- | ----------------------------------------------------------------- |
| `dynamic` | Auto-selects HTML or Markdown based on table complexity (default) |
| `html`    | Complex tables with merged cells, nested headers                  |
| `md`      | Simple tables, Markdown-based workflows                           |
| `json`    | Programmatic processing, need cell-level access                   |
| `csv`     | Export to spreadsheets                                            |

[Full table format options →](/parsing/configs/table-output-formats)

### Figure Summaries

By default, Parse uses a vision model to generate descriptions for figures and images. This helps with RAG (the `embed` field contains the description) but adds latency.

<CodeGroup>
  ```python Python theme={null}
  result = client.parse.run(
      input=upload.file_id,
      enhance={
          "summarize_figures": True
      }
  )
  ```

  ```javascript Node.js theme={null}
  const result = await client.parse.run({
    input: upload.file_id,
    enhance: {
      summarize_figures: true
    }
  });
  ```

  ```go Go theme={null}
  result, _ := client.Parse.Run(context.Background(), reducto.ParseRunParams{
      ParseConfig: reducto.ParseConfigParam{
          DocumentURL: reducto.F[reducto.ParseConfigDocumentURLUnionParam](
              shared.UnionString(upload.FileID),
          ),
      },
      Enhance: reducto.F(reducto.EnhanceParam{
          SummarizeFigures: reducto.F(true),
      }),
  })
  ```

  ```bash cURL theme={null}
  curl -X POST https://platform.reducto.ai/parse \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "input": "reducto://your-file-id",
      "enhance": {
        "summarize_figures": true
      }
    }'
  ```
</CodeGroup>

### Agentic Mode

Uses an LLM to review and correct parsing output. Adds latency with additional credit usage. Enable it when:

* **`scope: "text"`**: Handwritten text, faded scans, documents with unusual fonts, or when you see garbled characters in the output.
* **`scope: "table"`**: Tables with misaligned columns, merged cells that didn't parse correctly, or numbers that appear in wrong columns.
* **`scope: "figure"`**: Charts and graphs that need data extraction, including [advanced chart extraction](https://reducto.ai/blog/reducto-chart-extraction) with structured data output.

<CodeGroup>
  ```python Python theme={null}
  result = client.parse.run(
      input=upload.file_id,
      enhance={
          "agentic": [
              {"scope": "text"},
              {"scope": "table"},
              {"scope": "figure", "advanced_chart_agent": True}
          ]
      }
  )
  ```

  ```javascript Node.js theme={null}
  const result = await client.parse.run({
    input: upload.file_id,
    enhance: {
      agentic: [
        { scope: 'text' },
        { scope: 'table' },
        { scope: 'figure', advanced_chart_agent: true }
      ]
    }
  });
  ```

  ```go Go theme={null}
  result, _ := client.Parse.Run(context.Background(), reducto.ParseRunParams{
      ParseConfig: reducto.ParseConfigParam{
          DocumentURL: reducto.F[reducto.ParseConfigDocumentURLUnionParam](
              shared.UnionString(upload.FileID),
          ),
      },
      Enhance: reducto.F(reducto.EnhanceParam{
          Agentic: reducto.F([]reducto.AgenticScopeParam{
              {Scope: reducto.F(reducto.AgenticScopeScopeText)},
              {Scope: reducto.F(reducto.AgenticScopeScopeTable)},
              {Scope: reducto.F(reducto.AgenticScopeScopeFigure), AdvancedChartAgent: reducto.F(true)},
          }),
      }),
  })
  ```

  ```bash cURL theme={null}
  curl -X POST https://platform.reducto.ai/parse \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "input": "reducto://your-file-id",
      "enhance": {
        "agentic": [
          {"scope": "text"},
          {"scope": "table"},
          {"scope": "figure", "advanced_chart_agent": true}
        ]
      }
    }'
  ```
</CodeGroup>

Don't enable for clean digital PDFs (native text, not scanned). They parse correctly without it and you'll just add latency.

### Filter Blocks

Remove specific content types from the output. The blocks still appear in `blocks` metadata but are excluded from `content` and `embed`.

<CodeGroup>
  ```python Python theme={null}
  result = client.parse.run(
      input=upload.file_id,
      retrieval={
          "filter_blocks": ["Header", "Footer", "Page Number"]
      }
  )
  ```

  ```javascript Node.js theme={null}
  const result = await client.parse.run({
    input: upload.file_id,
    retrieval: {
      filter_blocks: ['Header', 'Footer', 'Page Number']
    }
  });
  ```

  ```go Go theme={null}
  result, _ := client.Parse.Run(context.Background(), reducto.ParseRunParams{
      ParseConfig: reducto.ParseConfigParam{
          DocumentURL: reducto.F[reducto.ParseConfigDocumentURLUnionParam](
              shared.UnionString(upload.FileID),
          ),
      },
      Retrieval: reducto.F(reducto.RetrievalParam{
          FilterBlocks: reducto.F([]reducto.RetrievalFilterBlock{
              reducto.RetrievalFilterBlockHeader,
              reducto.RetrievalFilterBlockFooter,
              reducto.RetrievalFilterBlockPageNumber,
          }),
      }),
  })
  ```

  ```bash cURL theme={null}
  curl -X POST https://platform.reducto.ai/parse \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "input": "reducto://your-file-id",
      "retrieval": {
        "filter_blocks": ["Header", "Footer", "Page Number"]
      }
    }'
  ```
</CodeGroup>

Useful for RAG when headers/footers would pollute search results.

### Page Range

Process only specific pages.

<CodeGroup>
  ```python Python theme={null}
  result = client.parse.run(
      input=upload.file_id,
      settings={
          "page_range": {"start": 1, "end": 10}
      }
  )
  ```

  ```javascript Node.js theme={null}
  const result = await client.parse.run({
    input: upload.file_id,
    settings: {
      page_range: { start: 1, end: 10 }
    }
  });
  ```

  ```go Go theme={null}
  result, _ := client.Parse.Run(context.Background(), reducto.ParseRunParams{
      ParseConfig: reducto.ParseConfigParam{
          DocumentURL: reducto.F[reducto.ParseConfigDocumentURLUnionParam](
              shared.UnionString(upload.FileID),
          ),
      },
      Settings: reducto.F(reducto.SettingsParam{
          PageRange: reducto.F(reducto.PageRangeParam{
              Start: reducto.F(int64(1)),
              End:   reducto.F(int64(10)),
          }),
      }),
  })
  ```

  ```bash cURL theme={null}
  curl -X POST https://platform.reducto.ai/parse \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "input": "reducto://your-file-id",
      "settings": {
        "page_range": {"start": 1, "end": 10}
      }
    }'
  ```
</CodeGroup>

### Return Images

Get image URLs for figures and tables in the document.

<CodeGroup>
  ```python Python theme={null}
  result = client.parse.run(
      input=upload.file_id,
      settings={
          "return_images": ["figure", "table"]
      }
  )

  # Access images from blocks
  for chunk in result.result.chunks:
      for block in chunk.blocks:
          if block.image_url:
              print(f"{block.type}: {block.image_url}")
  ```

  ```javascript Node.js theme={null}
  const result = await client.parse.run({
    input: upload.file_id,
    settings: {
      return_images: ['figure', 'table']
    }
  });

  // Access images from blocks
  for (const chunk of result.result.chunks) {
    for (const block of chunk.blocks) {
      if (block.image_url) {
        console.log(`${block.type}: ${block.image_url}`);
      }
    }
  }
  ```

  ```bash cURL theme={null}
  curl -X POST https://platform.reducto.ai/parse \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "input": "reducto://your-file-id",
      "settings": {
        "return_images": ["figure", "table"]
      }
    }'
  ```
</CodeGroup>

Options: `["figure"]`, `["table"]`, or `["figure", "table"]`. By default, no images are returned.

### Additional Settings

| Setting              | Default | Description                                                     |
| -------------------- | ------- | --------------------------------------------------------------- |
| `persist_results`    | `false` | Keep results indefinitely instead of expiring after 24 hours    |
| `timeout`            | `null`  | Custom timeout in seconds for processing                        |
| `force_url_result`   | `false` | Always return results as a URL (useful for consistent handling) |
| `embed_pdf_metadata` | `false` | Embed OCR metadata into returned PDF                            |

```python  theme={null}
result = client.parse.run(
    input=upload.file_id,
    settings={
        "persist_results": True,
        "timeout": 120,
        "force_url_result": True
    }
)
```

<Note>
  For complete configuration reference including OCR settings, spreadsheet options, and more, see the [Configuration section](/parsing/ocr-options).
</Note>

***

## Troubleshooting

<AccordionGroup>
  <Accordion title="Tables look wrong">
    Try `formatting.table_output_format: "html"`. HTML handles merged cells and complex headers better than Markdown.

    Still broken? Enable `enhance.agentic: [{"scope": "table"}]` to use an LLM for alignment fixes.
  </Accordion>

  <Accordion title="Response is slow">
    Main causes:

    * `enhance.agentic` can add latency with higher accuracy
    * `enhance.summarize_figures` adds latency with figures
    * Large documents take longer linearly
    * `async_priority` should be True for faster priority processing

    For fastest processing, disable what you don't need. See [Best Practices](/parse/best-practices).
  </Accordion>

  <Accordion title="Password-protected PDF">
    <CodeGroup>
      ```python Python theme={null}
      result = client.parse.run(
          input=upload.file_id,
          settings={"document_password": "your-password"}
      )
      ```

      ```javascript Node.js theme={null}
      const result = await client.parse.run({
        input: upload.file_id,
        settings: { document_password: 'your-password' }
      });
      ```

      ```bash cURL theme={null}
      curl -X POST https://platform.reducto.ai/parse \
        -H "Authorization: Bearer $REDUCTO_API_KEY" \
        -H "Content-Type: application/json" \
        -d '{
          "input": "reducto://your-file-id",
          "settings": {"document_password": "your-password"}
        }'
      ```
    </CodeGroup>
  </Accordion>

  <Accordion title="Response is a URL instead of content">
    Large documents return `result.type: "url"` instead of inline content to avoid HTTP size limits. Fetch the content:

    <CodeGroup>
      ```python Python theme={null}
      import requests

      if result.result.type == "url":
          chunks = requests.get(result.result.url).json()
      else:
          chunks = result.result.chunks
      ```

      ```javascript Node.js theme={null}
      let chunks;
      if (result.result.type === 'url') {
        const response = await fetch(result.result.url);
        chunks = await response.json();
      } else {
        chunks = result.result.chunks;
      }
      ```

      ```bash cURL theme={null}
      # If result.type is "url", fetch from the URL
      curl -s "$RESULT_URL" | jq '.chunks'
      ```
    </CodeGroup>

    To always get a URL (consistent handling): `settings.force_url_result: true`
  </Accordion>
</AccordionGroup>

***

## Next Steps

<CardGroup cols={2}>
  <Card title="Response Format" icon="brackets-curly" href="/parse/response-format">
    Full breakdown of chunks, blocks, and bounding boxes.
  </Card>

  <Card title="Best Practices" icon="gauge-high" href="/parse/best-practices">
    Optimization by document type, latency tips.
  </Card>
</CardGroup>


---

> To find navigation and other pages in this documentation, fetch the llms.txt file at: https://docs.reducto.ai/llms.txt



# Parse Response Format

> Understanding chunks, blocks, and bounding boxes

Parse returns structured content in a format optimized for RAG and LLM applications. This page explains every field in the response.

***

## Response Structure

```json  theme={null}
{
  "job_id": "7600c8c5-a52f-49d2-8a7d-d75d1b51e141",
  "duration": 3.89,
  "result": {
    "type": "full",
    "chunks": [ ... ]
  },
  "usage": {
    "num_pages": 1,
    "credits": 2.0
  },
  "pdf_url": "https://...",
  "studio_link": "https://studio.reducto.ai/job/..."
}
```

### Top-Level Fields

| Field             | Type    | Description                                 |
| ----------------- | ------- | ------------------------------------------- |
| `job_id`          | string  | Unique identifier for this job              |
| `duration`        | number  | Processing time in seconds                  |
| `result`          | object  | Contains parsed content (see below)         |
| `usage.num_pages` | integer | Number of pages processed                   |
| `usage.credits`   | number  | Credits consumed                            |
| `pdf_url`         | string  | Temporary URL to download the processed PDF |
| `studio_link`     | string  | Link to view results in Reducto Studio      |

***

## Result Types: Full vs URL

Parse can return results in two ways:

<Tabs>
  <Tab title="Full (inline)">
    ```json  theme={null}
    {
      "result": {
        "type": "full",
        "chunks": [
          { "content": "...", "blocks": [...] }
        ]
      }
    }
    ```

    **When returned:** Documents under \~6MB response size (most documents).

    **How to use:** Access `result.chunks` directly.
  </Tab>

  <Tab title="URL (external)">
    ```json  theme={null}
    {
      "result": {
        "type": "url",
        "url": "https://storage.reducto.ai/chunks/abc123.json"
      }
    }
    ```

    **When returned:** Large documents that would exceed HTTP response limits.

    **How to use:** Fetch the JSON from `result.url`.

    <CodeGroup>
      ```python Python theme={null}
      import requests

      if result.result.type == "url":
          chunks_data = requests.get(result.result.url).json()
      else:
          chunks_data = result.result.chunks
      ```

      ```javascript Node.js theme={null}
      let chunksData;
      if (result.result.type === 'url') {
        const response = await fetch(result.result.url);
        chunksData = await response.json();
      } else {
        chunksData = result.result.chunks;
      }
      ```

      ```go Go theme={null}
      var chunksData interface{}
      if result.Result.Type == shared.ParseResponseResultTypeURL {
          resp, _ := http.Get(result.Result.URL)
          defer resp.Body.Close()
          json.NewDecoder(resp.Body).Decode(&chunksData)
      } else {
          chunksData = result.Result.Chunks
      }
      ```

      ```bash cURL theme={null}
      # Check if result.type is "url" and fetch if needed
      RESULT_TYPE=$(echo $RESPONSE | jq -r '.result.type')
      if [ "$RESULT_TYPE" = "url" ]; then
        CHUNKS=$(curl -s $(echo $RESPONSE | jq -r '.result.url'))
      else
        CHUNKS=$(echo $RESPONSE | jq '.result.chunks')
      fi
      ```
    </CodeGroup>
  </Tab>
</Tabs>

<Tip>
  To always receive a URL (useful for consistent handling), set `force_url_result: true` in your request.
</Tip>

***

## Understanding Chunks

Chunks are the primary output unit, optimized for RAG and embedding workflows.

```json  theme={null}
{
  "content": "# Invoice\n\nBill To: Acme Corp\n123 Main St...",
  "embed": "# Invoice\n\nBill To: Acme Corp\n123 Main St...",
  "blocks": [ ... ],
  "enriched": null,
  "enrichment_success": false
}
```

| Field                | Description                                                      |
| -------------------- | ---------------------------------------------------------------- |
| `content`            | Markdown-formatted content of this chunk                         |
| `embed`              | Embedding-optimized version (may include table/figure summaries) |
| `blocks`             | Array of individual content blocks with positions                |
| `enriched`           | AI-enriched content (when enrich config enabled)                 |
| `enrichment_success` | Whether enrichment completed successfully                        |

### content vs embed

* **`content`**: Raw extracted content, preserves original text
* **`embed`**: Optimized for vector embeddings, may include:
  * Table summaries (natural language descriptions)
  * Figure summaries (AI-generated descriptions)

**For RAG:** Use `embed` for your vector database, `content` for display.

***

## Understanding Blocks

Blocks are the atomic content elements within each chunk. Every paragraph, table, header, and figure is a separate block.

```json  theme={null}
{
  "type": "Table",
  "content": "<table><tr><th>Date</th><th>Amount</th></tr>...</table>",
  "bbox": {
    "left": 0.076,
    "top": 0.427,
    "width": 0.834,
    "height": 0.432,
    "page": 1,
    "original_page": 1
  },
  "confidence": "high",
  "granular_confidence": {
    "parse_confidence": 0.834,
    "extract_confidence": null
  },
  "image_url": null
}
```

### Block Types

| Type             | Description             | Example Content                  |
| ---------------- | ----------------------- | -------------------------------- |
| `Title`          | Document title          | "Invoice #12345"                 |
| `Section Header` | Section headings        | "Payment Terms"                  |
| `Header`         | Page headers            | "Page 1 of 5"                    |
| `Footer`         | Page footers            | "Confidential"                   |
| `Text`           | Body paragraphs         | "Thank you for your business..." |
| `Table`          | Tabular data            | HTML/Markdown table              |
| `Figure`         | Images and charts       | Caption or AI description        |
| `Key Value`      | Label-value pairs       | "Total: \$1,234.56"              |
| `List Item`      | Bulleted/numbered items | "• First item"                   |
| `Checkbox`       | Form checkboxes         | "☑ Agree to terms"               |

### Block Fields

| Field                 | Type         | Description                                     |
| --------------------- | ------------ | ----------------------------------------------- |
| `type`                | string       | Block type (see table above)                    |
| `content`             | string       | The actual content                              |
| `bbox`                | object       | Position and size on the page                   |
| `confidence`          | string       | "high" or "low"                                 |
| `granular_confidence` | object       | Numeric confidence scores                       |
| `image_url`           | string\|null | URL to block image (if `return_images` enabled) |

***

## Bounding Box Coordinates

Every block includes a `bbox` object describing its position on the page.

```json  theme={null}
{
  "left": 0.076,
  "top": 0.427,
  "width": 0.834,
  "height": 0.432,
  "page": 1,
  "original_page": 1
}
```

### Coordinate System

All coordinates are **normalized to \[0, 1]** relative to page dimensions:

```
(0,0) ─────────────────────────── (1,0)
  │                                 │
  │    ┌─────────────────┐          │
  │    │     Block       │          │
  │    │  left=0.1       │          │
  │    │  top=0.2        │          │
  │    │  width=0.5      │          │
  │    │  height=0.3     │          │
  │    └─────────────────┘          │
  │                                 │
(0,1) ─────────────────────────── (1,1)
```

| Field           | Description                                             |
| --------------- | ------------------------------------------------------- |
| `left`          | Distance from left edge (0 = left edge, 1 = right edge) |
| `top`           | Distance from top edge (0 = top, 1 = bottom)            |
| `width`         | Block width as fraction of page width                   |
| `height`        | Block height as fraction of page height                 |
| `page`          | Page number (1-indexed) in the processed output         |
| `original_page` | Page number in the source document                      |

<Note>
  `page` and `original_page` differ when using `page_range` to process a subset of pages. For example, if you process pages 5-10, page 5 becomes `page: 1` but `original_page: 5`.
</Note>

***

## Confidence Scores

Parse provides confidence scores to help you identify potentially problematic extractions.

### String Confidence

```json  theme={null}
"confidence": "high"  // or "low"
```

* **`high`**: Extraction is reliable
* **`low`**: May need review; consider enabling agentic mode

### Granular Confidence

```json  theme={null}
"granular_confidence": {
  "parse_confidence": 0.834,
  "extract_confidence": null
}
```

| Field                | Description                                                |
| -------------------- | ---------------------------------------------------------- |
| `parse_confidence`   | Numeric score (0-1) for parsing accuracy                   |
| `extract_confidence` | Numeric score for extraction (when using Extract endpoint) |

***

## Complete Example

Here's a complete example showing the full structure:

<Accordion title="Full Response Example">
  ```json  theme={null}
  {
    "job_id": "7600c8c5-a52f-49d2-8a7d-d75d1b51e141",
    "duration": 3.89,
    "result": {
      "type": "full",
      "chunks": [
        {
          "content": "# Bank Statement\n\nAccount: 12345678\nPeriod: Jan 1 - Jan 31, 2024\n\n## Transactions\n\n| Date | Description | Amount |\n|------|-------------|--------|\n| 01/05 | Direct Deposit | $2,500.00 |\n| 01/10 | Grocery Store | -$85.32 |",
          "embed": "# Bank Statement\n\nAccount: 12345678\nPeriod: Jan 1 - Jan 31, 2024\n\n## Transactions\n\nThis table shows transactions including a direct deposit of $2,500 and a grocery purchase of $85.32.",
          "blocks": [
            {
              "type": "Title",
              "content": "Bank Statement",
              "bbox": {
                "left": 0.35,
                "top": 0.02,
                "width": 0.30,
                "height": 0.03,
                "page": 1,
                "original_page": 1
              },
              "confidence": "high",
              "granular_confidence": {
                "parse_confidence": 0.95,
                "extract_confidence": null
              },
              "image_url": null
            },
            {
              "type": "Key Value",
              "content": "Account: 12345678",
              "bbox": {
                "left": 0.10,
                "top": 0.08,
                "width": 0.25,
                "height": 0.02,
                "page": 1,
                "original_page": 1
              },
              "confidence": "high",
              "granular_confidence": {
                "parse_confidence": 0.92,
                "extract_confidence": null
              },
              "image_url": null
            },
            {
              "type": "Section Header",
              "content": "Transactions",
              "bbox": {
                "left": 0.10,
                "top": 0.15,
                "width": 0.20,
                "height": 0.02,
                "page": 1,
                "original_page": 1
              },
              "confidence": "high",
              "granular_confidence": {
                "parse_confidence": 0.88,
                "extract_confidence": null
              },
              "image_url": null
            },
            {
              "type": "Table",
              "content": "| Date | Description | Amount |\n|------|-------------|--------|\n| 01/05 | Direct Deposit | $2,500.00 |\n| 01/10 | Grocery Store | -$85.32 |",
              "bbox": {
                "left": 0.10,
                "top": 0.20,
                "width": 0.80,
                "height": 0.25,
                "page": 1,
                "original_page": 1
              },
              "confidence": "high",
              "granular_confidence": {
                "parse_confidence": 0.78,
                "extract_confidence": null
              },
              "image_url": null
            }
          ],
          "enriched": null,
          "enrichment_success": false
        }
      ]
    },
    "usage": {
      "num_pages": 1,
      "credits": 2.0
    },
    "pdf_url": "https://storage.reducto.ai/pdfs/7600c8c5.pdf?...",
    "studio_link": "https://studio.reducto.ai/job/7600c8c5-a52f-49d2-8a7d-d75d1b51e141"
  }
  ```
</Accordion>

***

## Related

<CardGroup cols={2}>
  <Card title="Parse Overview" icon="file-lines" href="/parse/overview">
    Quick start and basic usage.
  </Card>

  <Card title="Best Practices" icon="gauge-high" href="/parse/best-practices">
    Optimize for your document types.
  </Card>

  <Card title="Chunking Methods" icon="puzzle-piece" href="/parsing/chunking-methods">
    Control how content is split.
  </Card>

  <Card title="Table Output Formats" icon="table" href="/parsing/configs/table-output-formats">
    HTML, Markdown, JSON, CSV options.
  </Card>
</CardGroup>


---

> To find navigation and other pages in this documentation, fetch the llms.txt file at: https://docs.reducto.ai/llms.txt

# Parse Best Practices

> Key practices for getting the best results from Parse

## 1. Use Variable Chunking for RAG

The default chunking mode (`disabled`) returns the entire document as one chunk. For RAG applications you need smaller chunks that can be embedded and retrieved independently.

Variable chunking splits at semantic boundaries like section headers, tables, and figures, keeping related content together while creating chunks sized for embedding models.

<CodeGroup>
  ```python Python theme={null}
  result = client.parse.run(
      input=upload.file_id,
      retrieval={
          "chunking": {"chunk_mode": "variable"},
          "embedding_optimized": True
      }
  )

  # Use embed field for vector database, content for display
  for chunk in result.result.chunks:
      vector_db.insert(
          embedding=embed(chunk.embed),
          metadata={"content": chunk.content}
      )
  ```

  ```javascript Node.js theme={null}
  const result = await client.parse.run({
    input: upload.file_id,
    retrieval: {
      chunking: { chunk_mode: 'variable' },
      embedding_optimized: true
    }
  });

  // Use embed field for vector database, content for display
  for (const chunk of result.result.chunks) {
    await vectorDb.insert({
      embedding: embed(chunk.embed),
      metadata: { content: chunk.content }
    });
  }
  ```

  ```go Go theme={null}
  result, _ := client.Parse.Run(context.Background(), reducto.ParseRunParams{
      ParseConfig: reducto.ParseConfigParam{
          DocumentURL: reducto.F[reducto.ParseConfigDocumentURLUnionParam](
              shared.UnionString(upload.FileID),
          ),
      },
      Retrieval: reducto.F(reducto.RetrievalParam{
          Chunking: reducto.F(reducto.RetrievalChunkingUnionParam{
              OfVariableChunking: &reducto.VariableChunkingConfigParam{
                  ChunkMode: reducto.F(reducto.VariableChunkingConfigChunkModeVariable),
              },
          }),
          EmbeddingOptimized: reducto.F(true),
      }),
  })
  ```

  ```bash cURL theme={null}
  curl -X POST https://platform.reducto.ai/parse \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "input": "reducto://your-file-id",
      "retrieval": {
        "chunking": {"chunk_mode": "variable"},
        "embedding_optimized": true
      }
    }'
  ```
</CodeGroup>

The `embed` field contains table and figure summaries as natural language, which embeds better than raw Markdown tables. The `content` field preserves the original formatting for display.

***

## 2. Enable Agentic Mode Only When Needed

Agentic mode uses an LLM to review and correct parsing output. It adds latency with additional credit usage, so only enable it when needed.

**When to enable `scope: "text"`:**

* Handwritten documents or signatures
* Faded or low-quality scans
* Documents with unusual fonts
* When you see garbled characters in output

**When to enable `scope: "table"`:**

* Tables with misaligned columns after parsing
* Merged cells that didn't parse correctly
* Numbers appearing in wrong columns
* Financial documents where accuracy is critical

**When to enable `scope: "figure"`:**

* Charts and graphs that need data extraction
* [Advanced chart extraction](https://reducto.ai/blog/reducto-chart-extraction) with structured data output
* Diagrams requiring detailed descriptions
* Visual elements where you need numeric data from bar charts, line graphs, or pie charts

<CodeGroup>
  ```python Python theme={null}
  result = client.parse.run(
      input=upload.file_id,
      enhance={
          "agentic": [
              {"scope": "text"},
              {"scope": "table"},
              {"scope": "figure", "advanced_chart_agent": True}
          ]
      }
  )
  ```

  ```javascript Node.js theme={null}
  const result = await client.parse.run({
    input: upload.file_id,
    enhance: {
      agentic: [
        { scope: 'text' },
        { scope: 'table' },
        { scope: 'figure', advanced_chart_agent: true }
      ]
    }
  });
  ```

  ```go Go theme={null}
  result, _ := client.Parse.Run(context.Background(), reducto.ParseRunParams{
      ParseConfig: reducto.ParseConfigParam{
          DocumentURL: reducto.F[reducto.ParseConfigDocumentURLUnionParam](
              shared.UnionString(upload.FileID),
          ),
      },
      Enhance: reducto.F(reducto.EnhanceParam{
          Agentic: reducto.F([]reducto.AgenticScopeParam{
              {Scope: reducto.F(reducto.AgenticScopeScopeText)},
              {Scope: reducto.F(reducto.AgenticScopeScopeTable)},
              {Scope: reducto.F(reducto.AgenticScopeScopeFigure), AdvancedChartAgent: reducto.F(true)},
          }),
      }),
  })
  ```

  ```bash cURL theme={null}
  curl -X POST https://platform.reducto.ai/parse \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "input": "reducto://your-file-id",
      "enhance": {
        "agentic": [
          {"scope": "text"},
          {"scope": "table"},
          {"scope": "figure", "advanced_chart_agent": true}
        ]
      }
    }'
  ```
</CodeGroup>

Clean digital PDFs (native text, not scanned) parse correctly without agentic mode. Test your document types without it first, then enable selectively.

***

## 3. Set Priority for Async Requests

Parse has sync (`/parse`) and async (`/parse_async`) endpoints.

**Async requests without `priority: true` enter a queue** and may experience delays during high traffic. If you're using async for latency-sensitive requests (user-facing features, real-time processing), always set priority.

<CodeGroup>
  ```python Python theme={null}
  job = client.parse.run_job(
      input=upload.file_id,
      async_config={"priority": True}
  )
  ```

  ```javascript Node.js theme={null}
  const job = await client.parse.runJob({
    input: upload.file_id,
    asyncConfig: { priority: true }
  });
  ```

  ```go Go theme={null}
  job, _ := client.Parse.RunJob(context.Background(), reducto.ParseRunJobParams{
      ParseConfig: reducto.ParseConfigParam{
          DocumentURL: reducto.F[reducto.ParseConfigDocumentURLUnionParam](
              shared.UnionString(upload.FileID),
          ),
      },
      Options: reducto.F(reducto.ParseRunJobParamsOptionsParam{
          Priority: reducto.F(true),
      }),
  })
  ```

  ```bash cURL theme={null}
  curl -X POST https://platform.reducto.ai/parse_async \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "input": "reducto://your-file-id",
      "options": {"priority": true}
    }'
  ```
</CodeGroup>

Use async with priority or sync for documents that need speed. Use async without priority for batch processing where latency doesn't matter.

***

## 4. Use HTML for Complex Tables

The default table format (`dynamic`) auto-selects HTML or Markdown based on complexity. For documents with complex tables (merged cells, nested headers, multi-row cells), explicitly request HTML.

<CodeGroup>
  ```python Python theme={null}
  result = client.parse.run(
      input=upload.file_id,
      formatting={
          "table_output_format": "html"
      }
  )
  ```

  ```javascript Node.js theme={null}
  const result = await client.parse.run({
    input: upload.file_id,
    formatting: {
      table_output_format: 'html'
    }
  });
  ```

  ```go Go theme={null}
  result, _ := client.Parse.Run(context.Background(), reducto.ParseRunParams{
      ParseConfig: reducto.ParseConfigParam{
          DocumentURL: reducto.F[reducto.ParseConfigDocumentURLUnionParam](
              shared.UnionString(upload.FileID),
          ),
      },
      Formatting: reducto.F(reducto.FormattingParam{
          TableOutputFormat: reducto.F(reducto.FormattingTableOutputFormatHTML),
      }),
  })
  ```

  ```bash cURL theme={null}
  curl -X POST https://platform.reducto.ai/parse \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "input": "reducto://your-file-id",
      "formatting": {
        "table_output_format": "html"
      }
    }'
  ```
</CodeGroup>

Markdown tables can't represent merged cells or complex structures. If your tables look broken, switching to HTML usually fixes it. For programmatic access to cell data, use `json` format instead.

***

## 5. Filter Headers and Footers for RAG

Page headers, footers, and page numbers add noise to RAG retrieval. When a user asks about invoice totals, you don't want to retrieve chunks containing "Page 1 of 5" or "Confidential - Do Not Distribute".

<CodeGroup>
  ```python Python theme={null}
  result = client.parse.run(
      input=upload.file_id,
      retrieval={
          "filter_blocks": ["Header", "Footer", "Page Number"]
      }
  )
  ```

  ```javascript Node.js theme={null}
  const result = await client.parse.run({
    input: upload.file_id,
    retrieval: {
      filter_blocks: ['Header', 'Footer', 'Page Number']
    }
  });
  ```

  ```go Go theme={null}
  result, _ := client.Parse.Run(context.Background(), reducto.ParseRunParams{
      ParseConfig: reducto.ParseConfigParam{
          DocumentURL: reducto.F[reducto.ParseConfigDocumentURLUnionParam](
              shared.UnionString(upload.FileID),
          ),
      },
      Retrieval: reducto.F(reducto.RetrievalParam{
          FilterBlocks: reducto.F([]reducto.RetrievalFilterBlock{
              reducto.RetrievalFilterBlockHeader,
              reducto.RetrievalFilterBlockFooter,
              reducto.RetrievalFilterBlockPageNumber,
          }),
      }),
  })
  ```

  ```bash cURL theme={null}
  curl -X POST https://platform.reducto.ai/parse \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "input": "reducto://your-file-id",
      "retrieval": {
        "filter_blocks": ["Header", "Footer", "Page Number"]
      }
    }'
  ```
</CodeGroup>

The filtered blocks still appear in `chunks[].blocks` metadata (so you can access them if needed), but they're excluded from `content` and `embed` fields.

***

## Common Pitfalls

<AccordionGroup>
  <Accordion title="Requests taking too long">
    If you're using agentic mode, it adds latency since it runs an LLM pass over the output. Disable it and only enable for document types that actually need correction. For async calls, make sure you have `priority: true` set.
  </Accordion>

  <Accordion title="RAG retrieval quality is poor">
    Check your chunking. If you're using `disabled` (default), the entire document is one chunk. Switch to `variable` for semantic chunking.
  </Accordion>

  <Accordion title="Tables render incorrectly">
    Switch from `dynamic` to `html` format. Markdown can't handle merged cells.
  </Accordion>

  <Accordion title="Async jobs are slow even for small docs">
    You forgot to set `priority: true`. Without it, jobs enter a queue.
  </Accordion>

  <Accordion title="Document fails with 'corrupted' or 'invalid' error">
    The PDF file may be malformed or use unsupported encryption. Try opening the file in a PDF viewer to verify it's valid. If the file opens but Reducto fails, the PDF may use non-standard formatting. Re-save it using a tool like Adobe Acrobat or a PDF printer, then retry.
  </Accordion>
</AccordionGroup>

***

## Configuration Reference

For complete details on all options mentioned above, see the dedicated configuration pages:

<CardGroup cols={2}>
  <Card title="Chunking Methods" icon="puzzle-piece" href="/parsing/chunking-methods">
    All chunking modes and their use cases.
  </Card>

  <Card title="Agentic Mode" icon="wand-magic-sparkles" href="/parsing/configs/agentic-modes">
    When and how to use LLM-assisted parsing.
  </Card>

  <Card title="Table Formats" icon="table" href="/parsing/configs/table-output-formats">
    HTML, Markdown, JSON, CSV options.
  </Card>

  <Card title="Default Config" icon="gear" href="/parsing/configs/default-config">
    Full reference of all configuration options.
  </Card>
</CardGroup>

***

## Related

<CardGroup cols={2}>
  <Card title="Parse Overview" icon="file-lines" href="/parse/overview">
    Quick start and basic usage.
  </Card>

  <Card title="Response Format" icon="brackets-curly" href="/parse/response-format">
    Understanding chunks, blocks, and bounding boxes.
  </Card>
</CardGroup>


---

> To find navigation and other pages in this documentation, fetch the llms.txt file at: https://docs.reducto.ai/llms.txt