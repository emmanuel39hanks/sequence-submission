# Split

> Divide documents into logical sections for targeted processing

Split identifies which pages contain which sections of a document. You describe sections in natural language, and Split returns the page numbers where each section lives.

Under the hood, Split runs [Parse](/parse/overview) to understand the document, then uses an LLM to classify pages against your descriptions.

<Info>
  **Split is not chunking.** Split returns page numbers telling you where sections live. Chunking (configured via Parse) breaks content into smaller pieces for embeddings or retrieval. They solve different problems: Split identifies locations, chunking divides content.
</Info>

![Split endpoint workflow](https://cdn.reducto.ai/documentation_images/SplitGraphic.png)

***

## Quick Start

<CodeGroup>
  ```python Python theme={null}
  from pathlib import Path
  from reducto import Reducto

  client = Reducto()
  upload = client.upload(file=Path("financial_report.pdf"))

  result = client.split.run(
      input=upload.file_id,
      split_description=[
          {
              "name": "Executive Summary",
              "description": "High-level overview and key findings at the beginning of the report"
          },
          {
              "name": "Financial Statements",
              "description": "Balance sheet, income statement, and cash flow tables"
          },
          {
              "name": "Risk Factors",
              "description": "Section discussing business risks and uncertainties"
          }
      ]
  )

  for split in result.result.splits:
      print(f"{split.name}: pages {split.pages}")
  ```

  ```javascript Node.js theme={null}
  import Reducto from 'reductoai';
  import fs from 'fs';

  const client = new Reducto();
  const upload = await client.upload({
    file: fs.createReadStream('financial_report.pdf'),
  });

  const result = await client.split.run({
    input: upload.file_id,
    split_description: [
      {
        name: 'Executive Summary',
        description: 'High-level overview and key findings at the beginning of the report'
      },
      {
        name: 'Financial Statements',
        description: 'Balance sheet, income statement, and cash flow tables'
      },
      {
        name: 'Risk Factors',
        description: 'Section discussing business risks and uncertainties'
      }
    ]
  });

  for (const split of result.result.splits) {
    console.log(`${split.name}: pages ${split.pages}`);
  }
  ```

  ```go Go theme={null}
  package main

  import (
      "context"
      "encoding/json"
      "fmt"
      "io"
      "os"

      reducto "github.com/reductoai/reducto-go-sdk"
      "github.com/reductoai/reducto-go-sdk/option"
      "github.com/reductoai/reducto-go-sdk/shared"
  )

  func main() {
      client := reducto.NewClient(option.WithAPIKey(os.Getenv("REDUCTO_API_KEY")))

      file, _ := os.Open("financial_report.pdf")
      defer file.Close()
      upload, _ := client.Upload(context.Background(), reducto.UploadParams{
          File: reducto.F[io.Reader](file),
      })

      result, _ := client.Split.Run(context.Background(), reducto.SplitRunParams{
          DocumentURL: reducto.F[reducto.SplitRunParamsDocumentURLUnion](
              shared.UnionString(upload.FileID),
          ),
          SplitDescription: reducto.F([]shared.SplitCategoryParam{
              {
                  Name:        reducto.F("Executive Summary"),
                  Description: reducto.F("High-level overview and key findings"),
              },
              {
                  Name:        reducto.F("Financial Statements"),
                  Description: reducto.F("Balance sheet, income statement, and cash flow tables"),
              },
              {
                  Name:        reducto.F("Risk Factors"),
                  Description: reducto.F("Section discussing business risks and uncertainties"),
              },
          }),
      })

      // Access results via SectionMapping
      for name, pages := range result.Result.SectionMapping {
          fmt.Printf("%s: pages %v\n", name, pages)
      }
      
      // Or print full result as JSON
      resultJSON, _ := json.MarshalIndent(result, "", "  ")
      fmt.Println(string(resultJSON))
  }
  ```

  ```bash cURL theme={null}
  # First upload the file
  FILE_ID=$(curl -s -X POST https://platform.reducto.ai/upload \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -F "file=@financial_report.pdf" | jq -r '.file_id')

  # Then split
  curl -X POST https://platform.reducto.ai/split \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "document_url": "'$FILE_ID'",
      "split_description": [
        {
          "name": "Executive Summary",
          "description": "High-level overview and key findings at the beginning of the report"
        },
        {
          "name": "Financial Statements",
          "description": "Balance sheet, income statement, and cash flow tables"
        },
        {
          "name": "Risk Factors",
          "description": "Section discussing business risks and uncertainties"
        }
      ]
    }'
  ```
</CodeGroup>

This request asks Split to find three sections in a financial report. Split returns the page numbers where each section appears, along with a confidence score for each match.

### Sample Response

```json  theme={null}
{
  "result": {
    "splits": [
      {"name": "Executive Summary", "pages": [1, 2], "conf": "high", "partitions": null},
      {"name": "Financial Statements", "pages": [15, 16, 17, 18], "conf": "high", "partitions": null},
      {"name": "Risk Factors", "pages": [8, 9, 10, 11, 12], "conf": "high", "partitions": null}
    ],
    "section_mapping": {
      "Executive Summary": [1, 2],
      "Financial Statements": [15, 16, 17, 18],
      "Risk Factors": [8, 9, 10, 11, 12]
    }
  },
  "usage": {"num_pages": 25, "credits": 50.0}
}
```

Pages are 1-indexed, meaning the first page is page 1, not 0.

***

## Two Ways to Split

Split handles two fundamentally different scenarios.

### Scenario 1: Different Sections Need Different Treatment

Your document contains distinct sections that each need their own extraction schema or processing logic. A financial report has an executive summary (extract key metrics), financial tables (extract line items), and risk disclosures (extract risk categories). These are different types of content requiring different approaches.

For this, you define multiple entries in `split_description`, each describing a different section:

<CodeGroup>
  ```python Python theme={null}
  result = client.split.run(
      input=upload.file_id,
      split_description=[
          {
              "name": "Account Summary",
              "description": "Overview section with account balances and totals"
          },
          {
              "name": "Transaction History",
              "description": "Table listing individual transactions with dates and amounts"
          },
          {
              "name": "Disclosures",
              "description": "Legal disclosures and terms at the end of the statement"
          }
      ]
  )

  # Route each section to appropriate processing
  for split in result.result.splits:
      if split.name == "Transaction History":
          transactions = client.extract.run(
              input=f"jobid://{parse_job_id}",
              instructions={"schema": transaction_schema},
              settings={"array_extract": True},
              parsing={"settings": {"page_range": {"start": split.pages[0], "end": split.pages[-1]}}}
          )
  ```

  ```javascript Node.js theme={null}
  const result = await client.split.run({
    input: upload.file_id,
    split_description: [
      {
        name: 'Account Summary',
        description: 'Overview section with account balances and totals'
      },
      {
        name: 'Transaction History',
        description: 'Table listing individual transactions with dates and amounts'
      },
      {
        name: 'Disclosures',
        description: 'Legal disclosures and terms at the end of the statement'
      }
    ]
  });

  // Route each section to appropriate processing
  for (const split of result.result.splits) {
    if (split.name === 'Transaction History') {
      const transactions = await client.extract.run({
        input: `jobid://${parseJobId}`,
        instructions: { schema: transactionSchema },
        settings: { array_extract: true },
        parsing: { settings: { page_range: { start: split.pages[0], end: split.pages.at(-1) } } }
      });
    }
  }
  ```

  ```go Go theme={null}
  result, _ := client.Split.Run(context.Background(), reducto.SplitRunParams{
      DocumentURL: reducto.F[reducto.SplitRunParamsDocumentURLUnion](
          shared.UnionString(upload.FileID),
      ),
      SplitDescription: reducto.F([]shared.SplitCategoryParam{
          {
              Name:        reducto.F("Account Summary"),
              Description: reducto.F("Overview section with account balances and totals"),
          },
          {
              Name:        reducto.F("Transaction History"),
              Description: reducto.F("Table listing individual transactions with dates and amounts"),
          },
          {
              Name:        reducto.F("Disclosures"),
              Description: reducto.F("Legal disclosures and terms at the end of the statement"),
          },
      }),
  })

  // Route each section to appropriate processing
  for name, pages := range result.Result.SectionMapping {
      if name == "Transaction History" {
          fmt.Printf("Processing %s on pages %v\n", name, pages)
          // Extract with appropriate schema for this section
      }
  }
  ```

  ```bash cURL theme={null}
  curl -X POST https://platform.reducto.ai/split \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "document_url": "reducto://your-file-id",
      "split_description": [
        {"name": "Account Summary", "description": "Overview section with account balances and totals"},
        {"name": "Transaction History", "description": "Table listing individual transactions with dates and amounts"},
        {"name": "Disclosures", "description": "Legal disclosures and terms at the end of the statement"}
      ]
    }'
  ```
</CodeGroup>

### Scenario 2: Repeating Sections with Unknown Count

Your document contains the same type of section repeated multiple times, but you don't know in advance how many. A consolidated financial statement might have holdings for 3 accounts or 30. A medical records packet might contain intake forms for 5 patients or 50.

This is where `partition_key` becomes essential.

Without a partition key, Split returns all pages containing "account holdings" as a single group. You'd then need to figure out where one account ends and the next begins. The partition key tells Split to look for a specific identifier within each section and group the pages by that identifier.

<CodeGroup>
  ```python Python theme={null}
  result = client.split.run(
      input=upload.file_id,
      split_description=[
          {
              "name": "Account Holdings",
              "description": "Investment holdings table for a specific account",
              "partition_key": "account_number"
          }
      ]
  )
  ```

  ```javascript Node.js theme={null}
  const result = await client.split.run({
    input: upload.file_id,
    split_description: [
      {
        name: 'Account Holdings',
        description: 'Investment holdings table for a specific account',
        partition_key: 'account_number'
      }
    ]
  });
  ```

  ```go Go theme={null}
  result, _ := client.Split.Run(context.Background(), reducto.SplitRunParams{
      DocumentURL: reducto.F[reducto.SplitRunParamsDocumentURLUnion](
          shared.UnionString(upload.FileID),
      ),
      SplitDescription: reducto.F([]shared.SplitCategoryParam{
          {
              Name:         reducto.F("Account Holdings"),
              Description:  reducto.F("Investment holdings table for a specific account"),
              PartitionKey: reducto.F("account_number"),
          },
      }),
  })
  ```

  ```bash cURL theme={null}
  curl -X POST https://platform.reducto.ai/split \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "document_url": "reducto://your-file-id",
      "split_description": [
        {
          "name": "Account Holdings",
          "description": "Investment holdings table for a specific account",
          "partition_key": "account_number"
        }
      ]
    }'
  ```
</CodeGroup>

The response now includes a `partitions` array that breaks down the section by the values Split found in the document:

```json  theme={null}
{
  "result": {
    "splits": [
      {
        "name": "Account Holdings",
        "pages": [1, 2, 3, 7, 8, 9, 10, 11],
        "conf": "high",
        "partitions": [
          {"name": "1234-5678", "pages": [1, 2, 3], "conf": "high"},
          {"name": "8765-4321", "pages": [7, 8, 9, 10, 11], "conf": "high"}
        ]
      }
    ],
    "section_mapping": {
      "Account Holdings 1234-5678": [1, 2, 3],
      "Account Holdings 8765-4321": [7, 8, 9, 10, 11]
    }
  }
}
```

The `name` in each partition is the actual value Split extracted from the document. If the document shows "Account #1234-5678" on pages 1-3 and "Account #8765-4321" on pages 7-11, those become your partition names.

<Warning>
  The partition key describes what to look for semantically, not an exact string to match. If you set `partition_key` to "account number" but the document says "Acct #1234", Split will still find it.
</Warning>

***

## Connecting Split to Parse and Extract

Split is rarely used in isolation. The typical workflow is Parse → Split → Extract, where each step builds on the previous one.

You can reuse a Parse result across multiple Split and Extract calls by passing the job ID. Since Parse is often the slowest step, this saves significant time and credits.

<CodeGroup>
  ```python Python theme={null}
  # Step 1: Parse the document once
  parse_result = client.parse.run(input=upload.file_id)
  job_id = parse_result.job_id

  # Step 2: Split using the job ID (no re-parsing)
  split_result = client.split.run(
      input=f"jobid://{job_id}",
      split_description=[
          {"name": "Summary", "description": "Account summary with balances"},
          {"name": "Transactions", "description": "Transaction history table"}
      ]
  )

  # Step 3: Extract from each section with the appropriate schema
  summary_schema = {
      "type": "object",
      "properties": {
          "account_number": {"type": "string"},
          "current_balance": {"type": "number"},
          "available_balance": {"type": "number"}
      }
  }

  transaction_schema = {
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

  for split in split_result.result.splits:
      schema = summary_schema if split.name == "Summary" else transaction_schema
      
      extract_result = client.extract.run(
          input=f"jobid://{job_id}",
          instructions={"schema": schema},
          parsing={"settings": {"page_range": {"start": split.pages[0], "end": split.pages[-1]}}}
      )
      
      print(f"{split.name}: {extract_result.result}")
  ```

  ```javascript Node.js theme={null}
  // Step 1: Parse the document once
  const parseResult = await client.parse.run({ input: upload.file_id });
  const jobId = parseResult.job_id;

  // Step 2: Split using the job ID (no re-parsing)
  const splitResult = await client.split.run({
    input: `jobid://${jobId}`,
    split_description: [
      { name: 'Summary', description: 'Account summary with balances' },
      { name: 'Transactions', description: 'Transaction history table' }
    ]
  });

  // Step 3: Extract from each section with the appropriate schema
  const summarySchema = {
    type: 'object',
    properties: {
      account_number: { type: 'string' },
      current_balance: { type: 'number' },
      available_balance: { type: 'number' }
    }
  };

  const transactionSchema = {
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
  };

  for (const split of splitResult.result.splits) {
    const schema = split.name === 'Summary' ? summarySchema : transactionSchema;
    
    const extractResult = await client.extract.run({
      input: `jobid://${jobId}`,
      instructions: { schema },
      parsing: { settings: { page_range: { start: split.pages[0], end: split.pages.at(-1) } } }
    });
    
    console.log(`${split.name}:`, extractResult.result);
  }
  ```

  ```go Go theme={null}
  // Step 1: Parse the document once
  parseResult, _ := client.Parse.Run(context.Background(), reducto.ParseRunParams{
      DocumentURL: reducto.F[reducto.ParseRunParamsDocumentURLUnion](
          shared.UnionString(upload.FileID),
      ),
  })
  jobID := parseResult.JobID

  // Step 2: Split using the job ID (no re-parsing)
  splitResult, _ := client.Split.Run(context.Background(), reducto.SplitRunParams{
      DocumentURL: reducto.F[reducto.SplitRunParamsDocumentURLUnion](
          shared.UnionString("jobid://" + jobID),
      ),
      SplitDescription: reducto.F([]shared.SplitCategoryParam{
          {Name: reducto.F("Summary"), Description: reducto.F("Account summary with balances")},
          {Name: reducto.F("Transactions"), Description: reducto.F("Transaction history table")},
      }),
  })

  // Step 3: Extract from each section using SectionMapping
  for name, pages := range splitResult.Result.SectionMapping {
      fmt.Printf("%s: processing pages %v\n", name, pages)
      // Use pages to set page_range for extraction
  }
  ```

  ```bash cURL theme={null}
  # Step 1: Parse the document once
  PARSE_RESPONSE=$(curl -s -X POST https://platform.reducto.ai/parse \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{"document_url": "reducto://your-file-id"}')
  JOB_ID=$(echo $PARSE_RESPONSE | jq -r '.job_id')

  # Step 2: Split using the job ID
  SPLIT_RESPONSE=$(curl -s -X POST https://platform.reducto.ai/split \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "document_url": "jobid://'$JOB_ID'",
      "split_description": [
        {"name": "Summary", "description": "Account summary with balances"},
        {"name": "Transactions", "description": "Transaction history table"}
      ]
    }')

  echo $SPLIT_RESPONSE | jq '.result.splits'
  ```
</CodeGroup>

When you pass `jobid://` as input, the parsing step is skipped entirely. Any `parsing` options you include won't re-parse the document; they only affect how the already-parsed content is filtered (like limiting which pages to consider for extraction).

***

## Request Parameters

### input (required)

The document to process. Accepts:

| Format          | Example                                    | Description                              |
| --------------- | ------------------------------------------ | ---------------------------------------- |
| Upload response | `upload.file_id` or `"reducto://abc123"`   | File uploaded via `/upload`              |
| Public URL      | `"https://example.com/doc.pdf"`            | Publicly accessible document             |
| Presigned URL   | `"https://bucket.s3.../doc.pdf?X-Amz-..."` | Cloud storage with temporary credentials |
| Job ID          | `"jobid://7600c8c5-..."`                   | Reuse a previous Parse result            |

### split\_description (required)

An array defining the sections to find. Each entry has:

| Field           | Required | Description                                                                          |
| --------------- | -------- | ------------------------------------------------------------------------------------ |
| `name`          | Yes      | Identifier for this section in the response                                          |
| `description`   | Yes      | Natural language description of what the section contains                            |
| `partition_key` | No       | Identifier to look for when a section repeats (e.g., "account number", "patient ID") |

Write descriptions that match how the content actually appears in the document. If the section has visual characteristics ("blue header", "signature line at bottom"), mention them.

### split\_rules

A prompt that controls how Split handles page classification. The default is:

```
"Split the document into the applicable sections. Sections may only overlap at their first and last page if at all."
```

This default means a page can only belong to multiple sections if it's at the boundary between them. Page 5 can belong to both "Section A" and "Section B" only if it's the last page of A and the first page of B.

You can customize this behavior for your use case:

<CodeGroup>
  ```python Python theme={null}
  # Allow full overlap when content genuinely spans multiple categories
  result = client.split.run(
      input=upload.file_id,
      split_description=[...],
      split_rules="Pages can belong to multiple sections. A page with both summary information and transaction data should be included in both sections."
  )

  # Force exclusive classification
  result = client.split.run(
      input=upload.file_id,
      split_description=[...],
      split_rules="Each page must belong to exactly one section. Choose the most relevant section for each page."
  )
  ```

  ```javascript Node.js theme={null}
  // Allow full overlap
  const result = await client.split.run({
    input: upload.file_id,
    split_description: [...],
    split_rules: 'Pages can belong to multiple sections. A page with both summary information and transaction data should be included in both sections.'
  });

  // Force exclusive classification
  const result = await client.split.run({
    input: upload.file_id,
    split_description: [...],
    split_rules: 'Each page must belong to exactly one section. Choose the most relevant section for each page.'
  });
  ```

  ```go Go theme={null}
  // Allow full overlap
  result, _ := client.Split.Run(context.Background(), reducto.SplitRunParams{
      DocumentURL: reducto.F[reducto.SplitRunParamsDocumentURLUnion](
          shared.UnionString(upload.FileID),
      ),
      SplitDescription: reducto.F([]shared.SplitCategoryParam{...}),
      SplitRules: reducto.F("Pages can belong to multiple sections."),
  })

  // Force exclusive classification
  result, _ := client.Split.Run(context.Background(), reducto.SplitRunParams{
      DocumentURL: reducto.F[reducto.SplitRunParamsDocumentURLUnion](
          shared.UnionString(upload.FileID),
      ),
      SplitDescription: reducto.F([]shared.SplitCategoryParam{...}),
      SplitRules: reducto.F("Each page must belong to exactly one section."),
  })
  ```

  ```bash cURL theme={null}
  # Allow full overlap
  curl -X POST https://platform.reducto.ai/split \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "document_url": "reducto://your-file-id",
      "split_description": [...],
      "split_rules": "Pages can belong to multiple sections."
    }'
  ```
</CodeGroup>

The `split_rules` string is passed directly to the LLM as instructions, so write it as you would write instructions for a person doing the classification.

### parsing

Configuration for how the document is parsed. These options are inherited from [Parse](/parse/overview) and are ignored if your `input` is a `jobid://` reference (since the document was already parsed).

<CodeGroup>
  ```python Python theme={null}
  result = client.split.run(
      input=upload.file_id,
      split_description=[...],
      parsing={
          "settings": {
              "page_range": {"start": 1, "end": 50}  # Only analyze first 50 pages
          }
      }
  )
  ```

  ```javascript Node.js theme={null}
  const result = await client.split.run({
    input: upload.file_id,
    split_description: [...],
    parsing: {
      settings: {
        page_range: { start: 1, end: 50 }  // Only analyze first 50 pages
      }
    }
  });
  ```

  ```go Go theme={null}
  result, _ := client.Split.Run(context.Background(), reducto.SplitRunParams{
      DocumentURL: reducto.F[reducto.SplitRunParamsDocumentURLUnion](
          shared.UnionString(upload.FileID),
      ),
      SplitDescription: reducto.F([]shared.SplitCategoryParam{...}),
      Options: reducto.F(shared.BaseProcessingOptionsParam{
          PageRange: reducto.F(shared.PageRangeParam{
              Start: reducto.F(int64(1)),
              End:   reducto.F(int64(50)),
          }),
      }),
  })
  ```

  ```bash cURL theme={null}
  curl -X POST https://platform.reducto.ai/split \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "document_url": "reducto://your-file-id",
      "split_description": [...],
      "options": {
        "page_range": {"start": 1, "end": 50}
      }
    }'
  ```
</CodeGroup>

### settings

| Field          | Values                       | Default      | Description                                        |
| -------------- | ---------------------------- | ------------ | -------------------------------------------------- |
| `table_cutoff` | `"truncate"` or `"preserve"` | `"truncate"` | How to handle table content when classifying pages |

When analyzing tables, Split truncates them by default to improve speed. This works fine for most cases, but if your `partition_key` values appear deep within tables (row 50 of a 200-row table), you need the full content:

<CodeGroup>
  ```python Python theme={null}
  result = client.split.run(
      input=upload.file_id,
      split_description=[
          {
              "name": "Holdings",
              "description": "Investment holdings table",
              "partition_key": "account_number"
          }
      ],
      settings={"table_cutoff": "preserve"}
  )
  ```

  ```javascript Node.js theme={null}
  const result = await client.split.run({
    input: upload.file_id,
    split_description: [
      {
        name: 'Holdings',
        description: 'Investment holdings table',
        partition_key: 'account_number'
      }
    ],
    settings: { table_cutoff: 'preserve' }
  });
  ```

  ```go Go theme={null}
  result, _ := client.Split.Run(context.Background(), reducto.SplitRunParams{
      DocumentURL: reducto.F[reducto.SplitRunParamsDocumentURLUnion](
          shared.UnionString(upload.FileID),
      ),
      SplitDescription: reducto.F([]shared.SplitCategoryParam{
          {
              Name:         reducto.F("Holdings"),
              Description:  reducto.F("Investment holdings table"),
              PartitionKey: reducto.F("account_number"),
          },
      }),
      // Note: table_cutoff setting may be in experimental options
  })
  ```

  ```bash cURL theme={null}
  curl -X POST https://platform.reducto.ai/split \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "document_url": "reducto://your-file-id",
      "split_description": [
        {
          "name": "Holdings",
          "description": "Investment holdings table",
          "partition_key": "account_number"
        }
      ],
      "settings": {"table_cutoff": "preserve"}
    }'
  ```
</CodeGroup>

The tradeoff is latency. Preserving tables means more content for the LLM to process.

***

## Sample Response

```json  theme={null}
{
  "result": {
    "splits": [
      {
        "name": "Section Name",
        "pages": [1, 2, 3],
        "conf": "high",
        "partitions": null
      }
    ],
    "section_mapping": {
      "Section Name": [1, 2, 3]
    }
  },
  "usage": {
    "num_pages": 10,
    "credits": 20.0
  }
}
```

| Field                        | Type          | Description                                                                          |
| ---------------------------- | ------------- | ------------------------------------------------------------------------------------ |
| `result.splits`              | array         | Array of found sections, one per entry in your `split_description`                   |
| `result.splits[].name`       | string        | The name you provided                                                                |
| `result.splits[].pages`      | array         | Page numbers where this section appears (1-indexed)                                  |
| `result.splits[].conf`       | string        | Either `"high"` or `"low"` indicating match confidence                               |
| `result.splits[].partitions` | array \| null | When using `partition_key`, sub-sections with their own names, pages, and confidence |
| `result.section_mapping`     | object        | Legacy format mapping section names to page arrays. Use `splits` for new code.       |
| `usage.num_pages`            | number        | Total pages in the document                                                          |
| `usage.credits`              | number        | Credits consumed (2 per page, plus Parse credits if not using `jobid://`)            |

A section that isn't found still appears in the response with an empty pages array. Always check that `pages` has content before processing:

<CodeGroup>
  ```python Python theme={null}
  for split in result.result.splits:
      if not split.pages:
          print(f"Warning: {split.name} not found in document")
          continue
      # Process the section
  ```

  ```javascript Node.js theme={null}
  for (const split of result.result.splits) {
    if (!split.pages || split.pages.length === 0) {
      console.log(`Warning: ${split.name} not found in document`);
      continue;
    }
    // Process the section
  }
  ```

  ```go Go theme={null}
  for name, pages := range result.Result.SectionMapping {
      if len(pages) == 0 {
          fmt.Printf("Warning: %s not found in document\n", name)
          continue
      }
      fmt.Printf("Processing %s on pages %v\n", name, pages)
  }
  ```
</CodeGroup>

***

## Async Processing

For large documents or batch processing, use the async pattern to avoid timeouts:

<CodeGroup>
  ```python Python theme={null}
  import time

  submission = client.split.run_job(
      input=upload.file_id,
      split_description=[...]
  )

  while True:
      job = client.job.get(submission.job_id)
      if job.status == "Completed":
          break
      if job.status == "Failed":
          raise Exception(f"Split failed: {job.reason}")
      time.sleep(2)

  for split in job.result.splits:
      print(f"{split.name}: {split.pages}")
  ```

  ```javascript Node.js theme={null}
  const submission = await client.split.runJob({
    input: upload.file_id,
    split_description: [...]
  });

  let job;
  while (true) {
    job = await client.job.get(submission.job_id);
    if (job.status === 'Completed') break;
    if (job.status === 'Failed') throw new Error(`Split failed: ${job.reason}`);
    await new Promise(resolve => setTimeout(resolve, 2000));
  }

  for (const split of job.result.splits) {
    console.log(`${split.name}: ${split.pages}`);
  }
  ```

  ```go Go theme={null}
  import "time"

  submission, _ := client.Split.RunJob(context.Background(), reducto.SplitRunJobParams{
      DocumentURL: reducto.F[reducto.SplitRunJobParamsDocumentURLUnion](
          shared.UnionString(upload.FileID),
      ),
      SplitDescription: reducto.F([]shared.SplitCategoryParam{...}),
  })

  for {
      job, _ := client.Job.Get(context.Background(), submission.JobID)
      if job.Status == "Completed" {
          // Access results via SectionMapping
          resultJSON, _ := json.MarshalIndent(job, "", "  ")
          fmt.Println(string(resultJSON))
          break
      }
      if job.Status == "Failed" {
          fmt.Println("Job failed:", job.Reason)
          break
      }
      time.Sleep(2 * time.Second)
  }
  ```

  ```bash cURL theme={null}
  # Submit async job
  JOB_ID=$(curl -s -X POST https://platform.reducto.ai/split_async \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "document_url": "reducto://your-file-id",
      "split_description": [...]
    }' | jq -r '.job_id')

  # Poll for completion
  while true; do
    STATUS=$(curl -s "https://platform.reducto.ai/job/$JOB_ID" \
      -H "Authorization: Bearer $REDUCTO_API_KEY" | jq -r '.status')
    if [ "$STATUS" = "Completed" ]; then break; fi
    if [ "$STATUS" = "Failed" ]; then echo "Job failed"; exit 1; fi
    sleep 2
  done

  # Get results
  curl -s "https://platform.reducto.ai/job/$JOB_ID" \
    -H "Authorization: Bearer $REDUCTO_API_KEY" | jq '.result'
  ```
</CodeGroup>

Documents over 100 pages should use async to avoid HTTP timeouts. The `.run_job()` method accepts the same parameters as `.run()`.

***

## Troubleshooting

<AccordionGroup>
  <Accordion title="I don't know what sections my document has">
    If you're unsure of the document structure, start with broad, generic descriptions:

    <CodeGroup>
      ```python Python theme={null}
      result = client.split.run(
          input=upload.file_id,
          split_description=[
              {"name": "Introduction", "description": "Opening sections, executive summary, or overview"},
              {"name": "Main Content", "description": "Core content, analysis, or detailed information"},
              {"name": "Tables/Data", "description": "Tables, figures, numerical data, or structured information"},
              {"name": "Appendix", "description": "Supporting materials, references, or supplementary content"}
          ]
      )
      ```

      ```javascript Node.js theme={null}
      const result = await client.split.run({
        input: upload.file_id,
        split_description: [
          { name: 'Introduction', description: 'Opening sections, executive summary, or overview' },
          { name: 'Main Content', description: 'Core content, analysis, or detailed information' },
          { name: 'Tables/Data', description: 'Tables, figures, numerical data, or structured information' },
          { name: 'Appendix', description: 'Supporting materials, references, or supplementary content' }
        ]
      });
      ```

      ```go Go theme={null}
      result, _ := client.Split.Run(context.Background(), reducto.SplitRunParams{
          DocumentURL: reducto.F[reducto.SplitRunParamsDocumentURLUnion](
              shared.UnionString(upload.FileID),
          ),
          SplitDescription: reducto.F([]shared.SplitCategoryParam{
              {Name: reducto.F("Introduction"), Description: reducto.F("Opening sections, executive summary, or overview")},
              {Name: reducto.F("Main Content"), Description: reducto.F("Core content, analysis, or detailed information")},
              {Name: reducto.F("Tables/Data"), Description: reducto.F("Tables, figures, numerical data, or structured information")},
              {Name: reducto.F("Appendix"), Description: reducto.F("Supporting materials, references, or supplementary content")},
          }),
      })

      for name, pages := range result.Result.SectionMapping {
          fmt.Printf("%s: pages %v\n", name, pages)
      }
      ```

      ```bash cURL theme={null}
      curl -X POST https://platform.reducto.ai/split \
        -H "Authorization: Bearer $REDUCTO_API_KEY" \
        -H "Content-Type: application/json" \
        -d '{
          "document_url": "reducto://your-file-id",
          "split_description": [
            {"name": "Introduction", "description": "Opening sections, executive summary, or overview"},
            {"name": "Main Content", "description": "Core content, analysis, or detailed information"},
            {"name": "Tables/Data", "description": "Tables, figures, numerical data, or structured information"},
            {"name": "Appendix", "description": "Supporting materials, references, or supplementary content"}
          ]
        }'
      ```
    </CodeGroup>

    Alternatively, Parse the document first and inspect the content to understand its structure, then create targeted split descriptions.
  </Accordion>

  <Accordion title="Section not found (empty pages array)">
    When a section returns with no pages:

    1. **Check your description.** Is it specific enough? "Transaction table" might not match if the document calls it "Activity History". Include terms that appear in the actual document.

    2. **Verify the section exists.** Run Parse first and inspect the content. If the section isn't visible to Parse, Split won't find it either.

    3. **Broaden your description.** Start general ("any table with dates and amounts") and narrow down once you confirm Split can find it.
  </Accordion>

  <Accordion title="Partitions not being detected">
    When `partitions` is null despite setting `partition_key`:

    1. **Check table\_cutoff.** If the partition key appears inside tables, set `settings.table_cutoff` to `"preserve"`. The default truncation might be hiding the values.

    2. **Verify the key exists.** The partition key value must actually appear in the document. If you're looking for "account number" but the document uses "portfolio ID", adjust your partition key.

    3. **Check for consistent structure.** Partition detection works best when repeating sections have similar layouts. Inconsistent formatting can confuse the classifier.
  </Accordion>

  <Accordion title="Wrong pages returned">
    When Split returns pages that don't contain the expected content:

    1. **Make descriptions more specific.** If multiple sections have similar content, add distinguishing details: "the transaction table in the Account Activity section" rather than just "transaction table".

    2. **Check confidence scores.** Low confidence suggests the match was ambiguous. The LLM made its best guess but wasn't certain.

    3. **Adjust split\_rules.** The default overlap rules might be affecting page assignment. If a page legitimately belongs to multiple sections, customize `split_rules` to allow it.
  </Accordion>

  <Accordion title="Request timeout on large documents">
    Split can timeout on documents over 100 pages:

    1. **Use async processing.** Replace `.run()` with `.run_job()` and poll for results.

    2. **Parse first, then split.** If you're not already using `jobid://`, parse the document separately and pass the job ID. This isolates the slow parsing step.

    3. **Limit page range.** If you know the sections you need are in a specific range, set `parsing.settings.page_range` to process only those pages.
  </Accordion>
</AccordionGroup>

***

## Next Steps

<CardGroup cols={2}>
  <Card title="Parse" icon="file-lines" href="/parse/overview">
    Understand what Split is analyzing under the hood.
  </Card>

  <Card title="Extract" icon="table" href="/extract/overview">
    Pull structured data from the sections Split identifies.
  </Card>

  <Card title="Page Ranges" icon="file-lines" href="/page-ranges">
    Control which pages get processed at each step.
  </Card>

  <Card title="Async Processing" icon="clock" href="/async-invocation">
    Handle large documents without timeouts.
  </Card>
</CardGroup>


---

> To find navigation and other pages in this documentation, fetch the llms.txt file at: https://docs.reducto.ai/llms.txt



# Pipeline Basics

> Combine Reducto's capabilities into reusable, single-call workflows

A pipeline bundles multiple Reducto steps into a single workflow. You design it in [Studio](/studio-quickstart), deploy it to get a `pipeline_id`, then call it from your code with one API request. The pipeline handles the orchestration of Parse, Extract, Split, and Edit steps behind the scenes.

<Frame>
  <img src="https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-deploy-pipeline.png?fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=c750a3ba851c046a206c40285012d339" alt="Deploy pipeline in Studio" data-og-width="1512" width="1512" data-og-height="1228" height="1228" data-path="images/studio-deploy-pipeline.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-deploy-pipeline.png?w=280&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=87d5e12587f6944b45e556ebd5c81e4e 280w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-deploy-pipeline.png?w=560&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=51dcbd9067216c8ff90a3c1137c08b99 560w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-deploy-pipeline.png?w=840&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=cc8bb840ef2f6db340b48f3bab912913 840w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-deploy-pipeline.png?w=1100&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=6269937aefc7736ca83c817a68e64cd9 1100w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-deploy-pipeline.png?w=1650&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=646e0605be18bc14a1080161e2db3618 1650w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-deploy-pipeline.png?w=2500&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=7160bb34829826ccc1f70a8bbac24b9a 2500w" />
</Frame>

## Why pipelines?

Without pipelines, building a multi-step document workflow means writing separate API calls for each step. You call Parse, wait for the result, feed that into Extract, handle errors at each stage, and manage all the configuration in your application code. This works, but it couples your code tightly to Reducto's API structure and makes configuration changes require code deployments.

Pipelines solve this by moving the workflow definition out of your code and into Studio. You configure the steps visually, test with real documents, and deploy. Your code then reduces to a single call:

```python  theme={null}
result = client.pipeline.run(
    input=upload,
    pipeline_id="k9798h9mwt0wmq5qz5e45qxbfx7yj4bq"
)
```

When you need to adjust extraction logic or add a processing step, you update the pipeline in Studio and redeploy. Your application code stays unchanged.

## Creating a pipeline in Studio

Build your pipeline in [Studio](/studio-quickstart) by adding steps and configuring each one. The Studio guides cover each step type in detail:

* [Parse](/studio-parse) for document conversion
* [Extract](/studio-extract) for structured data extraction
* [Split](/studio-split) for document sectioning
* [Edit](/studio-edit) for form filling

Once you're satisfied with the results, click **Deploy** in the top right. Select **Pipeline** as the deployment type and optionally provide a version name to track your changes.

<Frame caption="Deploy dialog showing Pipeline option with version naming">
  <img src="https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-deploy-options.png?fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=82d206179b03ed42ffbd719dbc32e3e6" alt="Deploy options dialog" data-og-width="1006" width="1006" data-og-height="724" height="724" data-path="images/studio-deploy-options.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-deploy-options.png?w=280&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=04c3102c9342a59760a0e936237e59ad 280w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-deploy-options.png?w=560&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=4c39c661528c61b5ae05eabf36cb52c0 560w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-deploy-options.png?w=840&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=f5235ed971f8afdc5006f6dfbcd2e513 840w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-deploy-options.png?w=1100&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=aaeb26c37e65b36ec97306405aaaa07b 1100w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-deploy-options.png?w=1650&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=6d537b1c0c4bc3faa98659fcdd6a6e01 1650w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-deploy-options.png?w=2500&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=b6e280cc4dca737a9aa6bf3f62b6d188 2500w" />
</Frame>

Studio generates a `pipeline_id` that you can copy directly into your code. This ID points to your exact configuration, so API calls always match what you tested in Studio.

<Note>
  Changes made in Studio don't affect production until you deploy. This lets you iterate and test without impacting live systems.
</Note>

## Updating a pipeline

When you need to modify a deployed pipeline, make your changes in Studio and test with sample documents. Then click **Deploy**, select **Pipeline**, update the version name, and click **Redeploy**. The update takes effect immediately, and all API calls using that `pipeline_id` will use the new configuration.

The **Config History** tab shows all previous versions of your pipeline, letting you track what changed and when:

<Frame caption="Config History showing pipeline versions">
  <img src="https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-config-history.png?fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=6595139f2a05a5d1f6bf8be1e9e9e168" alt="Config history tab" data-og-width="514" width="514" data-og-height="529" height="529" data-path="images/studio-config-history.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-config-history.png?w=280&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=c592b7a4c082ffb71624250f6795fc80 280w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-config-history.png?w=560&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=c53dd74e60d0928b7b873c9defa580a2 560w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-config-history.png?w=840&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=b68e53a5f2110cf94ea9b2e72db80e49 840w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-config-history.png?w=1100&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=fecf9805e60fe9f880612edf26c3ca64 1100w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-config-history.png?w=1650&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=be695572524ca2c5073f8d8c61fae033 1650w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-config-history.png?w=2500&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=b0dd44f4fb3e00a4f26bc7719626d6fc 2500w" />
</Frame>

The **Logs** tab shows execution logs for monitoring how your pipeline performs in production:

<Frame caption="Execution logs for a deployed pipeline">
  <img src="https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-run-logs.png?fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=fc06e5fef51f00934b158df803e2b5da" alt="Pipeline execution logs" data-og-width="1028" width="1028" data-og-height="344" height="344" data-path="images/studio-run-logs.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-run-logs.png?w=280&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=b09a5afbcf2243b8c066b8cbbeebf08e 280w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-run-logs.png?w=560&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=943967fe6af5797051f1c854f085781d 560w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-run-logs.png?w=840&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=007d79aa310b9007ec2ca06e79b909db 840w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-run-logs.png?w=1100&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=05e8f8805e4b9200934e7432a7029533 1100w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-run-logs.png?w=1650&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=ae230cf13e205fb94feef4dafdd716d9 1650w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-run-logs.png?w=2500&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=ae4acf2466d37172edd7ac2dc5259ed0 2500w" />
</Frame>

For more details on pipeline management, see [Deploy to Production](/studio-deploy-pipeline).

## Pipeline types

Studio determines the pipeline type based on which steps you add:

| Type                        | Steps                      | Use case                                     |
| --------------------------- | -------------------------- | -------------------------------------------- |
| **Parse**                   | Parse only                 | Convert documents to markdown, chunk for RAG |
| **Parse → Extract**         | Parse + Extract            | Pull specific fields as JSON                 |
| **Parse → Split → Extract** | Parse + Split + Extract(s) | Different schemas per document section       |
| **Edit**                    | Edit only                  | Fill forms, modify documents                 |

## Basic usage

<CodeGroup>
  ```python Python theme={null}
  from pathlib import Path
  from reducto import Reducto

  client = Reducto()

  # Upload and run pipeline in one flow
  upload = client.upload(file=Path("document.pdf"))
  result = client.pipeline.run(
      input=upload.file_id,
      pipeline_id="your_pipeline_id"
  )

  # Access results based on pipeline type
  if result.result.extract:
      # For Parse→Split→Extract pipelines, extract is a list
      if isinstance(result.result.extract, list):
          for section in result.result.extract:
              print(f"{section.split_name}: {section.result}")
      else:
          # For Parse→Extract pipelines, extract is an object
          print(result.result.extract.result)
  elif result.result.parse:
      for chunk in result.result.parse.result.chunks:
          print(chunk.content)
  ```

  ```typescript TypeScript theme={null}
  import Reducto from "reductoai";
  import fs from "fs";

  const client = new Reducto();

  const upload = await client.upload({
    file: fs.createReadStream("document.pdf")
  });

  const result = await client.pipeline.run({
    input: upload.file_id,
    pipeline_id: "your_pipeline_id"
  });

  if (result.result.extract) {
    // For Parse→Split→Extract pipelines, extract is an array
    if (Array.isArray(result.result.extract)) {
      result.result.extract.forEach(section => {
        console.log(`${section.split_name}: ${JSON.stringify(section.result)}`);
      });
    } else {
      // For Parse→Extract pipelines, extract is an object
      console.log(result.result.extract.result);
    }
  } else if (result.result.parse) {
    result.result.parse.result.chunks.forEach(chunk => {
      console.log(chunk.content);
    });
  }
  ```

  ```bash cURL theme={null}
  curl -X POST "https://platform.reducto.ai/pipeline" \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "input": "reducto://your-uploaded-file.pdf",
      "pipeline_id": "your_pipeline_id"
    }'
  ```

  ```go Go theme={null}
  package main

  import (
      "bytes"
      "encoding/json"
      "fmt"
      "io"
      "net/http"
      "os"
  )

  func main() {
      // Go SDK does not yet support pipelines; use HTTP directly
      payload := map[string]string{
          "input":       "reducto://your-uploaded-file.pdf",
          "pipeline_id": "your_pipeline_id",
      }
      body, _ := json.Marshal(payload)

      req, _ := http.NewRequest("POST", "https://platform.reducto.ai/pipeline", bytes.NewReader(body))
      req.Header.Set("Authorization", "Bearer "+os.Getenv("REDUCTO_API_KEY"))
      req.Header.Set("Content-Type", "application/json")

      resp, err := http.DefaultClient.Do(req)
      if err != nil {
          fmt.Printf("Error: %v\n", err)
          return
      }
      defer resp.Body.Close()

      result, _ := io.ReadAll(resp.Body)
      fmt.Println(string(result))
  }
  ```
</CodeGroup>

<Note>
  The Go SDK does not yet support the Pipeline endpoint. Use the HTTP example above or the cURL snippet as a reference for Go implementations.
</Note>

## Response structure

Every pipeline returns a `PipelineResponse` with the same shape. Which fields are populated depends on the pipeline type you configured in Studio.

```json  theme={null}
{
  "job_id": "pipeline-abc123",
  "usage": {"num_pages": 3, "credits": 6.0},
  "result": {
    "parse": {...},
    "extract": {...},
    "split": {...},
    "edit": {...}
  }
}
```

The `parse` field is present for Parse, Parse→Extract, and Parse→Split→Extract pipelines. The `extract` field appears as an object for Parse→Extract pipelines, or as an array for Parse→Split→Extract pipelines where each entry corresponds to a section. The `split` field only appears when Split is configured. The `edit` field only appears for Edit pipelines.

<AccordionGroup>
  <Accordion title="Parse pipeline response">
    ```json  theme={null}
    {
      "job_id": "abc123",
      "usage": {"num_pages": 3, "credits": 4.0},
      "result": {
        "parse": {
          "job_id": "parse-456",
          "result": {
            "chunks": [
              {"content": "# Title\n\nParagraph text...", "blocks": [...]}
            ]
          },
          "usage": {"num_pages": 3, "credits": 4.0}
        },
        "extract": null,
        "split": null
      }
    }
    ```
  </Accordion>

  <Accordion title="Parse → Extract pipeline response">
    ```json  theme={null}
    {
      "job_id": "abc123",
      "usage": {"num_pages": 3, "credits": 6.0},
      "result": {
        "parse": {"job_id": "parse-456", "result": {...}, "usage": {...}},
        "extract": {
          "job_id": "extract-789",
          "result": {
            "invoiceNumber": {"value": "INV-001", "citations": [...]},
            "totalAmount": {"value": "$1,500.00", "citations": [...]}
          },
          "usage": {"credits": 2.0}
        },
        "split": null
      }
    }
    ```
  </Accordion>

  <Accordion title="Parse → Split → Extract pipeline response">
    When Split is involved, `extract` becomes an array with one entry per section:

    ```json  theme={null}
    {
      "job_id": "abc123",
      "usage": {"num_pages": 10, "credits": 12.0},
      "result": {
        "parse": {...},
        "split": {
          "result": {
            "splits": [
              {"name": "Summary", "pages": [1, 2]},
              {"name": "Details", "pages": [3, 4, 5]}
            ]
          }
        },
        "extract": [
          {
            "split_name": "Summary",
            "page_range": [1, 2],
            "result": {"totalValue": {"value": "$274,222", "citations": [...]}}
          },
          {
            "split_name": "Details",
            "page_range": [3, 4, 5],
            "result": {"holdings": [...]}
          }
        ]
      }
    }
    ```
  </Accordion>

  <Accordion title="Edit pipeline response">
    Edit pipelines return a URL to the modified document. Note that for edit pipelines, the `input` parameter contains the edit instructions rather than a document URL. The document to edit is configured in Studio as part of the pipeline.

    ```json  theme={null}
    {
      "job_id": "abc123",
      "usage": {"num_pages": 0, "credits": null},
      "result": {
        "parse": null,
        "extract": null,
        "split": null,
        "edit": {
          "job_id": "edit-999",
          "result": {"file_url": "https://storage.reducto.ai/edited-doc.pdf"}
        }
      }
    }
    ```
  </Accordion>
</AccordionGroup>

## Next steps

<CardGroup cols={2}>
  <Card title="Studio Quickstart" href="/studio-quickstart">
    Build and deploy your first pipeline in Studio.
  </Card>

  <Card title="Multi-document Pipelines" href="/workflows/multi-document-pipelines">
    Process multiple documents in a single call.
  </Card>

  <Card title="Deploy to Production" href="/studio-deploy-pipeline">
    Manage pipeline versions and view execution logs.
  </Card>

  <Card title="Async Processing" href="/async-invocation">
    Run pipelines asynchronously with webhooks.
  </Card>
</CardGroup>


---

> To find navigation and other pages in this documentation, fetch the llms.txt file at: https://docs.reducto.ai/llms.txt


# Multi-document Pipelines

> Process related documents together with shared context for extraction

Multi-document pipelines let you pass several documents to one pipeline call. Reducto parses each document in parallel, combines the parsed content, then runs a single extraction across all of them. This is useful when related information spans multiple files, such as a contract split across several PDFs or supporting documents that reference each other.

## How it works

Instead of passing a single document URL, you pass a list:

<CodeGroup>
  ```python Python theme={null}
  result = client.pipeline.run(
      input=[upload1.file_id, upload2.file_id, upload3.file_id],
      pipeline_id="your_pipeline"
  )
  ```

  ```typescript TypeScript theme={null}
  const result = await client.pipeline.run({
      input: [upload1.file_id, upload2.file_id, upload3.file_id],
      pipeline_id: "your_pipeline"
  });
  ```

  ```bash cURL theme={null}
  curl -X POST "https://platform.reducto.ai/pipeline" \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "input": [
        "reducto://file1.pdf",
        "reducto://file2.pdf",
        "reducto://file3.pdf"
      ],
      "pipeline_id": "your_pipeline"
    }'
  ```

  ```go Go theme={null}
  // Go SDK does not yet support pipelines; use HTTP directly
  payload := map[string]interface{}{
      "input":       []string{"reducto://file1.pdf", "reducto://file2.pdf", "reducto://file3.pdf"},
      "pipeline_id": "your_pipeline",
  }
  body, _ := json.Marshal(payload)

  req, _ := http.NewRequest("POST", "https://platform.reducto.ai/pipeline", bytes.NewReader(body))
  req.Header.Set("Authorization", "Bearer "+os.Getenv("REDUCTO_API_KEY"))
  req.Header.Set("Content-Type", "application/json")

  resp, _ := http.DefaultClient.Do(req)
  defer resp.Body.Close()
  ```
</CodeGroup>

Reducto then:

1. Parses all documents in parallel
2. Combines the parsed content into a single context
3. Runs extraction once across the combined content
4. Returns parse results as an array (one per document) and extract as a single result

## Understanding the response

The key difference from single-document pipelines is that `result.parse` becomes an array:

```json  theme={null}
{
  "job_id": "pipeline-abc123",
  "usage": {"num_pages": 3, "credits": 8.0},
  "result": {
    "parse": [
      {"job_id": "parse-001", "result": {...}, "usage": {"num_pages": 1}},
      {"job_id": "parse-002", "result": {...}, "usage": {"num_pages": 1}},
      {"job_id": "parse-003", "result": {...}, "usage": {"num_pages": 1}}
    ],
    "extract": {
      "job_id": "extract-combined",
      "result": {
        "fieldName": {"value": "...", "citations": [...]}
      }
    }
  }
}
```

The parse array maintains the same order as your input documents. The extract result is a single object representing one extraction across all combined content.

## When to use multi-document pipelines

Multi-document pipelines work best when your documents are related and the extraction benefits from seeing them together:

| Good use cases                                  | Why it works                                                            |
| ----------------------------------------------- | ----------------------------------------------------------------------- |
| Contract with exhibits split into separate PDFs | Extract can reference terms from main contract when processing exhibits |
| Multi-page report scanned as individual files   | Reassemble logical document from physical pages                         |
| Application with supporting documents           | Extract can cross-reference between application form and attachments    |

<Warning>
  Multi-document pipelines are not the same as batch processing. If you have independent documents that don't relate to each other (like 100 different customer invoices), use [batch processing](/workflows/batch-processing) instead. Batch processing runs your pipeline independently on each document.
</Warning>

## Schema design matters

Because extraction runs once across combined content, your schema determines what you get back. Consider three invoices with amounts $1,000, $2,000, and \$3,000:

**Singular field schema:**

```json  theme={null}
{"total_amount": "number"}
```

Result: `{"total_amount": 1000}` — picks one value, not a sum

**Aggregate field schema:**

```json  theme={null}
{"total_spend": "The sum of all invoice amounts across all documents"}
```

Result: `{"total_spend": 6000}` — LLM computes the aggregate

**Array field schema:**

```json  theme={null}
{"invoices": [{"invoice_number": "string", "amount": "number"}]}
```

Result: `{"invoices": [{"invoice_number": "A001", "amount": 1000}, ...]}` — extracts from each

The LLM sees all documents together, so it can answer questions that span them. But you need to design your schema to ask the right questions.

## Requirements and limitations

**Requirements:**

* Pipeline must include an Extract step
* At least one document required
* All documents must be accessible URLs or uploaded files

**Limitations:**

* Split is not supported with multi-document pipelines
* Only one Extract step is supported
* Edit pipelines don't support multi-document input

## Credits

Multi-document pipelines bill for:

* Parse credits for each document (based on page count)
* Extract credits once for the combined extraction

If you need to run the same extraction independently on many documents, batch processing is more appropriate and gives you separate results per document.

***

## Related

<CardGroup cols={2}>
  <Card title="Pipeline Basics" href="/workflows/pipeline-basics">
    Understanding pipeline patterns and response structures.
  </Card>

  <Card title="Batch Processing" href="/workflows/batch-processing">
    Process many independent documents in parallel.
  </Card>

  <Card title="Array Extraction" href="/configs/extract/array-extraction">
    Extract arrays of items from documents.
  </Card>

  <Card title="Pipeline API Reference" href="/api-reference/pipeline">
    Full API documentation for pipeline calls.
  </Card>
</CardGroup>


---

> To find navigation and other pages in this documentation, fetch the llms.txt file at: https://docs.reducto.ai/llms.txt


# Chaining API Calls

> Reuse parsed documents across multiple Extract and Split calls with jobid://

When you call Parse, Reducto returns a `job_id` that represents the parsed document. You can pass this job ID to subsequent Extract or Split calls using the `jobid://` prefix, which skips re-parsing and uses the cached result. This saves both time and credits when you need to run multiple operations on the same document.

## The jobid:// protocol

After parsing a document, the response includes a `job_id`:

```python  theme={null}
from pathlib import Path

upload = client.upload(file=Path("document.pdf"))
parse_result = client.parse.run(input=upload)
print(parse_result.job_id)  # "7600c8c5-a52f-49d2-8a7d-d75d1b51e141"
```

To reuse this parsed content in Extract or Split, prefix the job ID with `jobid://`:

```python  theme={null}
# Extract using the parsed document (no re-parsing)
extract_result = client.extract.run(
    input=f"jobid://{parse_result.job_id}",
    instructions={"schema": your_schema}
)
```

When Reducto sees `jobid://`, it retrieves the cached parse result instead of processing the document again. Any parsing options you include in the request are ignored since the document was already parsed.

## Common chaining patterns

### Parse → Extract

The most common pattern. Parse once, then run one or more extractions with different schemas:

```python  theme={null}
from pathlib import Path
from reducto import Reducto

client = Reducto()

# Step 1: Upload and parse the document
upload = client.upload(file=Path("financial-report.pdf"))
parse_result = client.parse.run(input=upload)
job_id = parse_result.job_id

# Step 2: Extract summary metrics
summary = client.extract.run(
    input=f"jobid://{job_id}",
    instructions={"schema": {
        "type": "object",
        "properties": {
            "total_revenue": {"type": "number"},
            "net_income": {"type": "number"}
        }
    }}
)

# Step 3: Extract detailed line items (same parsed document)
line_items = client.extract.run(
    input=f"jobid://{job_id}",
    instructions={"schema": {
        "type": "object",
        "properties": {
            "expenses": {"type": "array", "items": {"type": "object"}}
        }
    }},
    settings={"array_extract": True}
)
```

Without chaining, each Extract call would re-parse the document. With chaining, you parse once and pay for parsing credits once.

### Parse → Split → Extract

For documents with distinct sections that need different extraction schemas:

```python  theme={null}
from pathlib import Path

# Step 1: Upload and parse
upload = client.upload(file=Path("contract.pdf"))
parse_result = client.parse.run(input=upload)
job_id = parse_result.job_id

# Step 2: Split into sections
split_result = client.split.run(
    input=f"jobid://{job_id}",
    split_description=[
        {"name": "Terms", "description": "Terms and conditions section"},
        {"name": "Pricing", "description": "Pricing and payment terms"},
        {"name": "SLA", "description": "Service level agreement"}
    ]
)

# Step 3: Extract from specific sections
for section in split_result.result.splits:
    if section.pages:
        extract_result = client.extract.run(
            input=f"jobid://{job_id}",
            instructions={"schema": get_schema_for_section(section.name)},
            parsing={"settings": {"page_range": {
                "start": section.pages[0],
                "end": section.pages[-1]
            }}}
        )
```

### Parse → Classify → Extract

When you need to determine document type before choosing an extraction schema:

```python  theme={null}
# Step 1: Parse
parse_result = client.parse.run(input=document_url)
job_id = parse_result.job_id

# Step 2: Classify document type
classification = client.extract.run(
    input=f"jobid://{job_id}",
    instructions={"schema": {
        "type": "object",
        "properties": {
            "document_type": {"type": "string", "enum": ["Invoice", "Receipt", "PO", "Other"]}
        }
    }}
)

# Extract result is a list; access the first item
doc_type = classification.result[0]["document_type"]

# Step 3: Extract with type-specific schema
if doc_type == "Invoice":
    schema = invoice_schema
elif doc_type == "Receipt":
    schema = receipt_schema
else:
    schema = generic_schema

result = client.extract.run(
    input=f"jobid://{job_id}",
    instructions={"schema": schema}
)
```

This pattern is useful when processing mixed document types from a single upload queue.

## Multiple job IDs

Extract also accepts a list of job IDs, which combines the parsed content from multiple documents into a single extraction context:

```python  theme={null}
# Parse multiple documents (documents can be URLs or uploaded file IDs)
job_ids = []
for doc in documents:
    result = client.parse.run(input=doc)
    job_ids.append(result.job_id)

# Extract across all documents
combined_result = client.extract.run(
    input=[f"jobid://{jid}" for jid in job_ids],
    instructions={"schema": aggregation_schema}
)
```

This behaves like [multi-document pipelines](/workflows/multi-document-pipelines): the extraction sees all documents together and returns a single result. Design your schema accordingly if you want data from each document.

## Supported endpoints

| Endpoint | Accepts jobid:// | Notes                               |
| -------- | ---------------- | ----------------------------------- |
| Parse    | Yes              | Reprocesses with different settings |
| Extract  | Yes              | Single ID or list of IDs            |
| Split    | Yes              | Single ID only                      |
| Edit     | No               | Requires actual document URL        |

## Credit savings

When you use `jobid://`, you only pay parse credits once regardless of how many subsequent calls you make:

| Without chaining           | With chaining          |
| -------------------------- | ---------------------- |
| Parse (4 credits)          | Parse (4 credits)      |
| Extract #1 (4 + 2 credits) | Extract #1 (2 credits) |
| Extract #2 (4 + 2 credits) | Extract #2 (2 credits) |
| **Total: 16 credits**      | **Total: 8 credits**   |

The savings scale with document size and number of operations.

## Job ID retention

Parse job IDs are retained for 12 hours by default. If you need to chain calls after this window, you'll need to re-parse the document. For workflows that span longer periods, consider storing the parsed content or using [pipelines](/workflows/pipeline-basics) which handle this automatically.

***

## Related

<CardGroup cols={2}>
  <Card title="Pipeline Basics" href="/workflows/pipeline-basics">
    Bundle multi-step workflows into a single API call.
  </Card>

  <Card title="Split" href="/split">
    Divide documents into sections for targeted extraction.
  </Card>

  <Card title="Extract" href="/extract/overview">
    Pull structured data from parsed documents.
  </Card>

  <Card title="Batch Processing" href="/workflows/batch-processing">
    Process many documents in parallel.
  </Card>
</CardGroup>


---

> To find navigation and other pages in this documentation, fetch the llms.txt file at: https://docs.reducto.ai/llms.txt