# Async Processing

> Process documents asynchronously with job queues, polling, and webhooks

Reducto offers two processing modes: synchronous and asynchronous. The SDK provides `run()` and `run_job()` methods that map to different API endpoints:

| SDK Method               | API Endpoint        | Returns                             |
| ------------------------ | ------------------- | ----------------------------------- |
| `client.parse.run()`     | `POST /parse`       | Full result (blocks until complete) |
| `client.parse.run_job()` | `POST /parse_async` | Job ID (returns immediately)        |

The same pattern applies to all endpoints: `/extract` vs `/extract_async`, `/split` vs `/split_async`, and `/pipeline` vs `/pipeline_async`.

<Note>
  The Go SDK is currently in alpha and has limited async support. Go users should use the REST API directly for async operations. See the cURL examples below.
</Note>

## run() vs run\_job()

| Method      | Behavior                                   | Best for                                            |
| ----------- | ------------------------------------------ | --------------------------------------------------- |
| `run()`     | Calls sync endpoint, blocks until complete | Interactive applications, smaller documents         |
| `run_job()` | Calls async endpoint, returns job ID       | Large documents, high volume, background processing |

Both methods produce the same results. The difference is whether you wait synchronously or retrieve results later.

### Synchronous: run()

<CodeGroup>
  ```python Python theme={null}
  from reducto import Reducto

  client = Reducto()

  # Blocks until parsing completes (may take seconds to minutes)
  result = client.parse.run(input="https://example.com/document.pdf")
  print(result.result.chunks)
  ```

  ```typescript TypeScript theme={null}
  import Reducto from "reductoai";

  const client = new Reducto();

  // Blocks until parsing completes
  const result = await client.parse.run({ input: "https://example.com/document.pdf" });
  console.log(result.result.chunks);
  ```

  ```go Go theme={null}
  package main

  import (
      "context"
      "fmt"
      "os"

      reducto "github.com/reductoai/reducto-go-sdk"
      "github.com/reductoai/reducto-go-sdk/option"
      "github.com/reductoai/reducto-go-sdk/shared"
  )

  func main() {
      client := reducto.NewClient(option.WithAPIKey(os.Getenv("REDUCTO_API_KEY")))

      // Blocks until parsing completes
      result, err := client.Parse.Run(context.Background(), reducto.ParseRunParams{
          ParseConfig: reducto.ParseConfigParam{
              DocumentURL: reducto.F[reducto.ParseConfigDocumentURLUnionParam](
                  shared.UnionString("https://example.com/document.pdf"),
              ),
          },
      })
      if err != nil {
          panic(err)
      }

      fmt.Println(result.Result.Chunks)
  }
  ```

  ```bash cURL theme={null}
  curl -X POST "https://platform.reducto.ai/parse" \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{"input": "https://example.com/document.pdf"}'
  ```
</CodeGroup>

The `run()` method handles the job lifecycle internally. If the document takes too long, the request may time out. For documents over 50 pages or complex processing, consider using `run_job()` instead.

### Asynchronous: run\_job()

<CodeGroup>
  ```python Python theme={null}
  from reducto import Reducto

  client = Reducto()

  # Returns immediately with job ID
  submission = client.parse.run_job(input="https://example.com/document.pdf")
  print(f"Job submitted: {submission.job_id}")

  # Retrieve results later via polling or webhook
  ```

  ```typescript TypeScript theme={null}
  import Reducto from "reductoai";

  const client = new Reducto();

  // Returns immediately with job ID
  const submission = await client.parse.runJob({ input: "https://example.com/document.pdf" });
  console.log(`Job submitted: ${submission.job_id}`);

  // Retrieve results later via polling or webhook
  ```

  ```bash cURL theme={null}
  # Call the async endpoint directly
  curl -X POST "https://platform.reducto.ai/parse_async" \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{"input": "https://example.com/document.pdf"}'

  # Response: {"job_id": "abc123-def456"}
  ```
</CodeGroup>

The `run_job()` method has no limit on concurrent submissions. You can queue thousands of documents and process them in parallel without managing connections or timeouts.

## Job lifecycle

When you submit a job via the async endpoint, it moves through these states:

| Status       | Meaning                                      |
| ------------ | -------------------------------------------- |
| `Pending`    | Job is queued, waiting for a worker          |
| `InProgress` | A worker is actively processing the document |
| `Completing` | Processing finished, results being saved     |
| `Completed`  | Results are ready to retrieve                |
| `Failed`     | Processing failed (check error message)      |

Jobs typically spend most of their time in `Pending` (waiting for capacity) or `InProgress` (actual processing).

## Polling for results

The simplest way to get results from an async job is to poll the job status:

<CodeGroup>
  ```python Python theme={null}
  import time
  from reducto import Reducto

  client = Reducto()

  # Submit job
  submission = client.parse.run_job(input="https://example.com/document.pdf")

  # Poll until complete
  while True:
      job = client.job.get(submission.job_id)
      
      if job.status == "Completed":
          print("Success:", job.result)
          break
      elif job.status == "Failed":
          print("Failed:", job.error)
          break
      
      time.sleep(2)
  ```

  ```typescript TypeScript theme={null}
  import Reducto from "reductoai";

  const client = new Reducto();

  // Submit job
  const submission = await client.parse.runJob({ input: "https://example.com/document.pdf" });

  // Poll until complete
  while (true) {
    const job = await client.job.get(submission.job_id);
    
    if (job.status === "Completed") {
      console.log("Success:", job.result);
      break;
    } else if (job.status === "Failed") {
      console.log("Failed:", job.error);
      break;
    }
    
    await new Promise(resolve => setTimeout(resolve, 2000));
  }
  ```

  ```bash cURL theme={null}
  # Submit job
  JOB_ID=$(curl -s -X POST "https://platform.reducto.ai/parse_async" \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{"input": "https://example.com/document.pdf"}' | jq -r '.job_id')

  echo "Job submitted: $JOB_ID"

  # Poll until complete
  while true; do
    RESPONSE=$(curl -s "https://platform.reducto.ai/job/$JOB_ID" \
      -H "Authorization: Bearer $REDUCTO_API_KEY")
    
    STATUS=$(echo $RESPONSE | jq -r '.status')
    
    if [ "$STATUS" = "Completed" ]; then
      echo "Success"
      echo $RESPONSE | jq '.result'
      break
    elif [ "$STATUS" = "Failed" ]; then
      echo "Failed"
      break
    fi
    
    sleep 2
  done
  ```
</CodeGroup>

Polling is straightforward but requires keeping a process running. For production systems processing many documents, webhooks are more efficient.

## Priority processing

By default, synchronous (`run()`) jobs are prioritized over asynchronous (`run_job()`) jobs. This ensures interactive requests get fast responses while background jobs process when capacity is available.

You can request priority processing for async jobs if your account has priority budget available:

<CodeGroup>
  ```python Python theme={null}
  submission = client.parse.run_job(
      input="urgent-document.pdf",
      async_={
          "priority": True
      }
  )
  ```

  ```typescript TypeScript theme={null}
  const submission = await client.parse.runJob({
    input: "https://example.com/urgent-document.pdf",
    async: {
      priority: true
    }
  });
  ```

  ```bash cURL theme={null}
  curl -X POST "https://platform.reducto.ai/parse_async" \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "input": "https://example.com/urgent-document.pdf",
      "async": {"priority": true}
    }'
  ```
</CodeGroup>

Priority jobs are processed before non-priority async jobs but may still queue behind synchronous requests.

## Async endpoints

Every Reducto endpoint has a corresponding async variant:

| Sync Endpoint    | Async Endpoint         | SDK Method                  |
| ---------------- | ---------------------- | --------------------------- |
| `POST /parse`    | `POST /parse_async`    | `client.parse.run_job()`    |
| `POST /extract`  | `POST /extract_async`  | `client.extract.run_job()`  |
| `POST /split`    | `POST /split_async`    | `client.split.run_job()`    |
| `POST /pipeline` | `POST /pipeline_async` | `client.pipeline.run_job()` |

<CodeGroup>
  ```python Python theme={null}
  # Parse
  parse_job = client.parse.run_job(input="https://example.com/document.pdf")

  # Extract
  extract_job = client.extract.run_job(
      input="https://example.com/document.pdf",
      instructions={"schema": your_schema}
  )

  # Split
  split_job = client.split.run_job(
      input="https://example.com/document.pdf",
      split_description=[{"name": "Section A", "description": "..."}]
  )

  # Pipeline
  pipeline_job = client.pipeline.run_job(
      input="https://example.com/document.pdf",
      pipeline_id="your_pipeline_id"
  )
  ```

  ```typescript TypeScript theme={null}
  // Parse
  const parseJob = await client.parse.runJob({ input: "https://example.com/document.pdf" });

  // Extract
  const extractJob = await client.extract.runJob({
    input: "https://example.com/document.pdf",
    instructions: { schema: yourSchema }
  });

  // Split
  const splitJob = await client.split.runJob({
    input: "https://example.com/document.pdf",
    splitDescription: [{ name: "Section A", description: "..." }]
  });

  // Pipeline
  const pipelineJob = await client.pipeline.runJob({
    input: "document.pdf",
    pipelineId: "your_pipeline_id"
  });
  ```

  ```bash cURL theme={null}
  # Parse async
  curl -X POST "https://platform.reducto.ai/parse_async" \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{"input": "https://example.com/document.pdf"}'

  # Extract async
  curl -X POST "https://platform.reducto.ai/extract_async" \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "input": "https://example.com/document.pdf",
      "instructions": {"schema": {"field": "string"}}
    }'

  # Split async
  curl -X POST "https://platform.reducto.ai/split_async" \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "input": "https://example.com/document.pdf",
      "split_description": [{"name": "Section A", "description": "..."}]
    }'

  # Pipeline async
  curl -X POST "https://platform.reducto.ai/pipeline_async" \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "input": "https://example.com/document.pdf",
      "pipeline_id": "your_pipeline_id"
    }'
  ```
</CodeGroup>

## Using metadata

Include metadata with your job submission to help identify and route results:

<CodeGroup>
  ```python Python theme={null}
  submission = client.parse.run_job(
      input="https://example.com/document.pdf",
      async_={
          "metadata": {
              "user_id": "user_123",
              "document_type": "invoice",
              "batch_id": "batch_456"
          }
      }
  )
  ```

  ```typescript TypeScript theme={null}
  const submission = await client.parse.runJob({
    input: "https://example.com/document.pdf",
    async: {
      metadata: {
        userId: "user_123",
        documentType: "invoice",
        batchId: "batch_456"
      }
    }
  });
  ```

  ```bash cURL theme={null}
  curl -X POST "https://platform.reducto.ai/parse_async" \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "input": "https://example.com/document.pdf",
      "async": {
        "metadata": {
          "user_id": "user_123",
          "document_type": "invoice",
          "batch_id": "batch_456"
        }
      }
    }'
  ```
</CodeGroup>

The metadata is included in webhook notifications, making it easy to match results back to your application context without maintaining a separate mapping.

## When to use async

**Use `run()` when:**

* Processing single documents interactively
* Document size is small (under 20 pages)
* You need results immediately in the same request
* Testing and development

**Use `run_job()` / async endpoints when:**

* Processing many documents in parallel
* Documents are large or complex
* You want fire-and-forget with webhook notification
* Building batch processing pipelines
* Processing in background workers

## Job retention

Job results are retained for 12 hours. After this window, you'll need to reprocess the document. For longer retention, store results in your own database when you receive them via polling or webhook.

***

## API Reference

See the full API documentation for async endpoints:

* [Parse Async](/api-reference/async-parse) - `POST /parse_async`
* [Extract Async](/api-reference/extract-async) - `POST /extract_async`
* [Split Async](/api-reference/split-async) - `POST /split_async`
* [Pipeline Async](/api-reference/pipeline-async) - `POST /pipeline_async`
* [Get Job](/api-reference/get-jobs) - `GET /job/{job_id}`

***

## Related

<CardGroup cols={2}>
  <Card title="Svix Webhooks" href="/workflows/svix-webhooks">
    Get notified when jobs complete instead of polling.
  </Card>

  <Card title="Batch Processing" href="/workflows/batch-processing">
    Process many documents in parallel with run().
  </Card>

  <Card title="Chaining Endpoints" href="/workflows/chaining-endpoints">
    Reuse parsed documents across multiple calls.
  </Card>

  <Card title="Pipeline Basics" href="/workflows/pipeline-basics">
    Bundle workflows into a single API call.
  </Card>
</CardGroup>


---

> To find navigation and other pages in this documentation, fetch the llms.txt file at: https://docs.reducto.ai/llms.txt


# Svix Webhooks

> Enterprise-grade webhook delivery with signing, retries, and dashboard

Svix webhooks provide cryptographic request signing, automatic retries with exponential backoff, and a delivery dashboard for debugging. Use Svix for production applications.

## Accessing the Svix dashboard

You can access your Svix webhook dashboard in two ways:

<Tabs>
  <Tab title="Via Studio">
    In [Reducto Studio](https://studio.reducto.ai), go to **Account → Webhooks**. This opens your Svix dashboard directly.
  </Tab>

  <Tab title="Via API">
    Call the `/configure_webhook` endpoint to get a dashboard URL:

    <CodeGroup>
      ```python Python theme={null}
      import requests

      response = requests.post(
          "https://platform.reducto.ai/configure_webhook",
          headers={"Authorization": "Bearer YOUR_API_KEY"},
      )
      print(response.text)  # Returns Svix dashboard URL
      ```

      ```typescript TypeScript theme={null}
      const response = await fetch("https://platform.reducto.ai/configure_webhook", {
        method: "POST",
        headers: { "Authorization": "Bearer YOUR_API_KEY" }
      });
      console.log(await response.text());
      ```

      ```bash cURL theme={null}
      curl -X POST https://platform.reducto.ai/configure_webhook \
        -H "Authorization: Bearer $REDUCTO_API_KEY"
      ```
    </CodeGroup>
  </Tab>
</Tabs>

## Adding an endpoint

In the Svix dashboard, click **+ Add Endpoint** to configure where webhooks are delivered:

<Frame>
  <img src="https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-add-endpoint.png?fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=6b254e98f34be9f81628a59e271c3634" alt="Add endpoint dialog in Svix" data-og-width="948" width="948" data-og-height="1079" height="1079" data-path="images/svix-add-endpoint.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-add-endpoint.png?w=280&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=620b10fd2d392e0eb372e2140b5ef39b 280w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-add-endpoint.png?w=560&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=2cc9fb7169a1458c7eacd4ecd3e648ba 560w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-add-endpoint.png?w=840&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=72dca55ac580e62e383421a11c0e3555 840w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-add-endpoint.png?w=1100&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=b6b3676eeac153ec92c0c1cb02f767f0 1100w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-add-endpoint.png?w=1650&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=7bfbc9dad3d402f7fc9480b97949bb7b 1650w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-add-endpoint.png?w=2500&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=652db72e3962a52073c5bff174f9205a 2500w" />
</Frame>

Enter your endpoint URL (must be HTTPS for production). You can use [webhook.site](https://webhook.site) for testing.

Once added, you'll see your endpoint in the list:

<Frame>
  <img src="https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-endpoints.png?fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=5b80ff423defbe53c7a7393537652d4c" alt="Svix endpoints list" data-og-width="1255" width="1255" data-og-height="461" height="461" data-path="images/svix-endpoints.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-endpoints.png?w=280&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=aa22a3f92d1d0795ea3bf06ef8a1ae3c 280w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-endpoints.png?w=560&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=b9fb20648c4fdf2d958066a3eb5391a8 560w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-endpoints.png?w=840&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=14cf04ac1123a77c95d41d9ba0030813 840w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-endpoints.png?w=1100&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=ef43b07662c7fe09da0dbf80ea70d678 1100w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-endpoints.png?w=1650&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=5b0823c5b0948592fd10c16194a621cf 1650w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-endpoints.png?w=2500&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=145b89c8d2cf9cfda7abbb0886ceaf0f 2500w" />
</Frame>

## Submitting jobs with webhooks

When submitting async jobs, include the webhook configuration:

<CodeGroup>
  ```python Python theme={null}
  from reducto import Reducto

  client = Reducto()

  job = client.parse.run_job(
      input="https://example.com/document.pdf",
      async_={
          "webhook": {
              "mode": "svix",
              "channels": []  # Optional: route to specific endpoints
          },
          "metadata": {
              "user_id": "123",
              "document_type": "invoice"
          }
      }
  )
  print(f"Job ID: {job.job_id}")
  ```

  ```typescript TypeScript theme={null}
  import Reducto from "reductoai";

  const client = new Reducto();

  const job = await client.parse.runJob({
    input: "https://example.com/document.pdf",
    async: {
      webhook: {
        mode: "svix",
        channels: []
      },
      metadata: { userId: "123", documentType: "invoice" }
    }
  });
  ```

  ```bash cURL theme={null}
  curl -X POST https://platform.reducto.ai/parse_async \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "input": "https://example.com/document.pdf",
      "async": {
        "webhook": {"mode": "svix", "channels": []},
        "metadata": {"user_id": "123"}
      }
    }'
  ```
</CodeGroup>

Works with all async endpoints: `/parse_async`, `/extract_async`, `/split_async`, `/pipeline_async`.

## Viewing deliveries

When a job completes, Reducto sends an `async.update` event to Svix, which delivers it to your endpoint. You can monitor deliveries in the dashboard:

<Frame>
  <img src="https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-webhook-success.png?fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=94f788a985333e5972627d2cbb74227e" alt="Successful webhook delivery in Svix" data-og-width="1004" width="1004" data-og-height="803" height="803" data-path="images/svix-webhook-success.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-webhook-success.png?w=280&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=3025cb6b127ecd2271f8322b196116cb 280w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-webhook-success.png?w=560&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=fdf783c3359a890065f1d540948e65a7 560w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-webhook-success.png?w=840&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=344f2d6e9bf2bd3339017943c252052b 840w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-webhook-success.png?w=1100&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=f896b4703f7c73e80232ef9b5bca4695 1100w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-webhook-success.png?w=1650&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=753daa325911e20a053043a4ecbe26a8 1650w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-webhook-success.png?w=2500&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=9846447103b7f82da7a2b432ad710648 2500w" />
</Frame>

The dashboard shows:

* **Delivery stats**: Success/failure rates
* **Message attempts**: Each delivery with timestamp and status
* **Signing secret**: For verifying webhooks in your handler

## Webhook payload

Your endpoint receives:

```json  theme={null}
{
  "status": "Completed",
  "job_id": "a1b9090e-c9ae-420b-9726-f658afbbe338",
  "metadata": {
    "user_id": "123",
    "document_type": "invoice"
  }
}
```

The `status` is either `Completed` or `Failed`. Use `job_id` to retrieve results.

## Handling webhooks with signature verification

Always verify webhook signatures in production. Get your signing secret from the Svix dashboard (starts with `whsec_`):

<CodeGroup>
  ```python Python theme={null}
  from flask import Flask, request, jsonify
  from reducto import Reducto
  from svix.webhooks import Webhook, WebhookVerificationError

  app = Flask(__name__)
  client = Reducto()
  WEBHOOK_SECRET = "whsec_your_secret"  # From Svix dashboard

  @app.route('/webhook', methods=['POST'])
  def handle_webhook():
      # Verify signature
      wh = Webhook(WEBHOOK_SECRET)
      try:
          payload = wh.verify(request.data, {
              'svix-id': request.headers.get('svix-id'),
              'svix-timestamp': request.headers.get('svix-timestamp'),
              'svix-signature': request.headers.get('svix-signature')
          })
      except WebhookVerificationError:
          return jsonify({"error": "Invalid signature"}), 401
      
      # Process webhook
      if payload['status'] == "Completed":
          job = client.job.get(payload['job_id'])
          # Use job.result
      
      return jsonify({"received": True}), 200
  ```

  ```typescript TypeScript theme={null}
  import express from 'express';
  import Reducto from "reductoai";
  import { Webhook } from "svix";

  const app = express();
  const client = new Reducto();
  const WEBHOOK_SECRET = "whsec_your_secret";  // From Svix dashboard

  app.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
    const wh = new Webhook(WEBHOOK_SECRET);
    let payload;
    
    try {
      payload = wh.verify(req.body, {
        'svix-id': req.headers['svix-id'] as string,
        'svix-timestamp': req.headers['svix-timestamp'] as string,
        'svix-signature': req.headers['svix-signature'] as string
      });
    } catch {
      return res.status(401).json({ error: "Invalid signature" });
    }
    
    if (payload.status === "Completed") {
      const job = await client.job.get(payload.job_id);
      // Use job.result
    }
    
    res.status(200).json({ received: true });
  });
  ```
</CodeGroup>

## Channel routing

Use channels to route webhooks to different endpoints (e.g., production vs development):

```python  theme={null}
# Production endpoint receives this
client.parse.run_job(
    input="https://example.com/document.pdf",
    async_={"webhook": {"mode": "svix", "channels": ["production"]}}
)

# Development endpoint receives this
client.parse.run_job(
    input="https://example.com/test.pdf",
    async_={"webhook": {"mode": "svix", "channels": ["development"]}}
)
```

Configure which channels each endpoint listens to in the Svix dashboard under endpoint settings.

## Troubleshooting

<AccordionGroup>
  <Accordion title="Webhooks not received">
    1. Check the Svix dashboard "Message Attempts" for delivery status
    2. Verify your endpoint URL is publicly accessible
    3. Ensure your endpoint returns 2xx status codes within 15 seconds
  </Accordion>

  <Accordion title="Signature verification failing">
    1. Verify you're using the correct secret from the Svix dashboard
    2. Pass the raw request body (not parsed JSON) to verification
    3. Check all three headers are present: `svix-id`, `svix-timestamp`, `svix-signature`
  </Accordion>

  <Accordion title="Webhook timeouts">
    Return 2xx immediately and process results asynchronously. Svix expects responses within 15 seconds.
  </Accordion>

  <Accordion title="How do I replay a failed webhook?">
    In the Svix dashboard, click on a failed message attempt and use the "Resend" button to replay it.
  </Accordion>
</AccordionGroup>

## Best practices

1. **Always verify signatures** in production
2. **Return quickly** (within 15 seconds), process results asynchronously
3. **Be idempotent**: Svix may retry, use `svix-id` header as idempotency key
4. **Use HTTPS** for your webhook endpoint

For simpler use cases or prototyping, see [Direct Webhooks](/workflows/direct-webhooks).


---

> To find navigation and other pages in this documentation, fetch the llms.txt file at: https://docs.reducto.ai/llms.txt

# Svix Webhooks

> Enterprise-grade webhook delivery with signing, retries, and dashboard

Svix webhooks provide cryptographic request signing, automatic retries with exponential backoff, and a delivery dashboard for debugging. Use Svix for production applications.

## Accessing the Svix dashboard

You can access your Svix webhook dashboard in two ways:

<Tabs>
  <Tab title="Via Studio">
    In [Reducto Studio](https://studio.reducto.ai), go to **Account → Webhooks**. This opens your Svix dashboard directly.
  </Tab>

  <Tab title="Via API">
    Call the `/configure_webhook` endpoint to get a dashboard URL:

    <CodeGroup>
      ```python Python theme={null}
      import requests

      response = requests.post(
          "https://platform.reducto.ai/configure_webhook",
          headers={"Authorization": "Bearer YOUR_API_KEY"},
      )
      print(response.text)  # Returns Svix dashboard URL
      ```

      ```typescript TypeScript theme={null}
      const response = await fetch("https://platform.reducto.ai/configure_webhook", {
        method: "POST",
        headers: { "Authorization": "Bearer YOUR_API_KEY" }
      });
      console.log(await response.text());
      ```

      ```bash cURL theme={null}
      curl -X POST https://platform.reducto.ai/configure_webhook \
        -H "Authorization: Bearer $REDUCTO_API_KEY"
      ```
    </CodeGroup>
  </Tab>
</Tabs>

## Adding an endpoint

In the Svix dashboard, click **+ Add Endpoint** to configure where webhooks are delivered:

<Frame>
  <img src="https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-add-endpoint.png?fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=6b254e98f34be9f81628a59e271c3634" alt="Add endpoint dialog in Svix" data-og-width="948" width="948" data-og-height="1079" height="1079" data-path="images/svix-add-endpoint.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-add-endpoint.png?w=280&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=620b10fd2d392e0eb372e2140b5ef39b 280w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-add-endpoint.png?w=560&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=2cc9fb7169a1458c7eacd4ecd3e648ba 560w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-add-endpoint.png?w=840&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=72dca55ac580e62e383421a11c0e3555 840w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-add-endpoint.png?w=1100&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=b6b3676eeac153ec92c0c1cb02f767f0 1100w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-add-endpoint.png?w=1650&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=7bfbc9dad3d402f7fc9480b97949bb7b 1650w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-add-endpoint.png?w=2500&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=652db72e3962a52073c5bff174f9205a 2500w" />
</Frame>

Enter your endpoint URL (must be HTTPS for production). You can use [webhook.site](https://webhook.site) for testing.

Once added, you'll see your endpoint in the list:

<Frame>
  <img src="https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-endpoints.png?fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=5b80ff423defbe53c7a7393537652d4c" alt="Svix endpoints list" data-og-width="1255" width="1255" data-og-height="461" height="461" data-path="images/svix-endpoints.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-endpoints.png?w=280&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=aa22a3f92d1d0795ea3bf06ef8a1ae3c 280w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-endpoints.png?w=560&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=b9fb20648c4fdf2d958066a3eb5391a8 560w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-endpoints.png?w=840&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=14cf04ac1123a77c95d41d9ba0030813 840w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-endpoints.png?w=1100&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=ef43b07662c7fe09da0dbf80ea70d678 1100w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-endpoints.png?w=1650&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=5b0823c5b0948592fd10c16194a621cf 1650w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-endpoints.png?w=2500&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=145b89c8d2cf9cfda7abbb0886ceaf0f 2500w" />
</Frame>

## Submitting jobs with webhooks

When submitting async jobs, include the webhook configuration:

<CodeGroup>
  ```python Python theme={null}
  from reducto import Reducto

  client = Reducto()

  job = client.parse.run_job(
      input="https://example.com/document.pdf",
      async_={
          "webhook": {
              "mode": "svix",
              "channels": []  # Optional: route to specific endpoints
          },
          "metadata": {
              "user_id": "123",
              "document_type": "invoice"
          }
      }
  )
  print(f"Job ID: {job.job_id}")
  ```

  ```typescript TypeScript theme={null}
  import Reducto from "reductoai";

  const client = new Reducto();

  const job = await client.parse.runJob({
    input: "https://example.com/document.pdf",
    async: {
      webhook: {
        mode: "svix",
        channels: []
      },
      metadata: { userId: "123", documentType: "invoice" }
    }
  });
  ```

  ```bash cURL theme={null}
  curl -X POST https://platform.reducto.ai/parse_async \
    -H "Authorization: Bearer $REDUCTO_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "input": "https://example.com/document.pdf",
      "async": {
        "webhook": {"mode": "svix", "channels": []},
        "metadata": {"user_id": "123"}
      }
    }'
  ```
</CodeGroup>

Works with all async endpoints: `/parse_async`, `/extract_async`, `/split_async`, `/pipeline_async`.

## Viewing deliveries

When a job completes, Reducto sends an `async.update` event to Svix, which delivers it to your endpoint. You can monitor deliveries in the dashboard:

<Frame>
  <img src="https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-webhook-success.png?fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=94f788a985333e5972627d2cbb74227e" alt="Successful webhook delivery in Svix" data-og-width="1004" width="1004" data-og-height="803" height="803" data-path="images/svix-webhook-success.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-webhook-success.png?w=280&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=3025cb6b127ecd2271f8322b196116cb 280w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-webhook-success.png?w=560&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=fdf783c3359a890065f1d540948e65a7 560w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-webhook-success.png?w=840&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=344f2d6e9bf2bd3339017943c252052b 840w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-webhook-success.png?w=1100&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=f896b4703f7c73e80232ef9b5bca4695 1100w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-webhook-success.png?w=1650&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=753daa325911e20a053043a4ecbe26a8 1650w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/svix-webhook-success.png?w=2500&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=9846447103b7f82da7a2b432ad710648 2500w" />
</Frame>

The dashboard shows:

* **Delivery stats**: Success/failure rates
* **Message attempts**: Each delivery with timestamp and status
* **Signing secret**: For verifying webhooks in your handler

## Webhook payload

Your endpoint receives:

```json  theme={null}
{
  "status": "Completed",
  "job_id": "a1b9090e-c9ae-420b-9726-f658afbbe338",
  "metadata": {
    "user_id": "123",
    "document_type": "invoice"
  }
}
```

The `status` is either `Completed` or `Failed`. Use `job_id` to retrieve results.

## Handling webhooks with signature verification

Always verify webhook signatures in production. Get your signing secret from the Svix dashboard (starts with `whsec_`):

<CodeGroup>
  ```python Python theme={null}
  from flask import Flask, request, jsonify
  from reducto import Reducto
  from svix.webhooks import Webhook, WebhookVerificationError

  app = Flask(__name__)
  client = Reducto()
  WEBHOOK_SECRET = "whsec_your_secret"  # From Svix dashboard

  @app.route('/webhook', methods=['POST'])
  def handle_webhook():
      # Verify signature
      wh = Webhook(WEBHOOK_SECRET)
      try:
          payload = wh.verify(request.data, {
              'svix-id': request.headers.get('svix-id'),
              'svix-timestamp': request.headers.get('svix-timestamp'),
              'svix-signature': request.headers.get('svix-signature')
          })
      except WebhookVerificationError:
          return jsonify({"error": "Invalid signature"}), 401
      
      # Process webhook
      if payload['status'] == "Completed":
          job = client.job.get(payload['job_id'])
          # Use job.result
      
      return jsonify({"received": True}), 200
  ```

  ```typescript TypeScript theme={null}
  import express from 'express';
  import Reducto from "reductoai";
  import { Webhook } from "svix";

  const app = express();
  const client = new Reducto();
  const WEBHOOK_SECRET = "whsec_your_secret";  // From Svix dashboard

  app.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
    const wh = new Webhook(WEBHOOK_SECRET);
    let payload;
    
    try {
      payload = wh.verify(req.body, {
        'svix-id': req.headers['svix-id'] as string,
        'svix-timestamp': req.headers['svix-timestamp'] as string,
        'svix-signature': req.headers['svix-signature'] as string
      });
    } catch {
      return res.status(401).json({ error: "Invalid signature" });
    }
    
    if (payload.status === "Completed") {
      const job = await client.job.get(payload.job_id);
      // Use job.result
    }
    
    res.status(200).json({ received: true });
  });
  ```
</CodeGroup>

## Channel routing

Use channels to route webhooks to different endpoints (e.g., production vs development):

```python  theme={null}
# Production endpoint receives this
client.parse.run_job(
    input="https://example.com/document.pdf",
    async_={"webhook": {"mode": "svix", "channels": ["production"]}}
)

# Development endpoint receives this
client.parse.run_job(
    input="https://example.com/test.pdf",
    async_={"webhook": {"mode": "svix", "channels": ["development"]}}
)
```

Configure which channels each endpoint listens to in the Svix dashboard under endpoint settings.

## Troubleshooting

<AccordionGroup>
  <Accordion title="Webhooks not received">
    1. Check the Svix dashboard "Message Attempts" for delivery status
    2. Verify your endpoint URL is publicly accessible
    3. Ensure your endpoint returns 2xx status codes within 15 seconds
  </Accordion>

  <Accordion title="Signature verification failing">
    1. Verify you're using the correct secret from the Svix dashboard
    2. Pass the raw request body (not parsed JSON) to verification
    3. Check all three headers are present: `svix-id`, `svix-timestamp`, `svix-signature`
  </Accordion>

  <Accordion title="Webhook timeouts">
    Return 2xx immediately and process results asynchronously. Svix expects responses within 15 seconds.
  </Accordion>

  <Accordion title="How do I replay a failed webhook?">
    In the Svix dashboard, click on a failed message attempt and use the "Resend" button to replay it.
  </Accordion>
</AccordionGroup>

## Best practices

1. **Always verify signatures** in production
2. **Return quickly** (within 15 seconds), process results asynchronously
3. **Be idempotent**: Svix may retry, use `svix-id` header as idempotency key
4. **Use HTTPS** for your webhook endpoint

For simpler use cases or prototyping, see [Direct Webhooks](/workflows/direct-webhooks).


---

> To find navigation and other pages in this documentation, fetch the llms.txt file at: https://docs.reducto.ai/llms.txt

# Batch Processing

> Process multiple documents in parallel

When you need to process many documents, batch processing lets you run multiple requests concurrently. This is faster than processing documents sequentially and more suitable for immediate results than webhooks.

## When to use batch processing

| Approach                                 | Best for                                                |
| ---------------------------------------- | ------------------------------------------------------- |
| **Batch processing** (this page)         | Processing many documents, need results immediately     |
| **[Webhooks](/workflows/svix-webhooks)** | Fire-and-forget, long documents, notification when done |
| **Sequential**                           | Simple scripts, debugging, rate-limited scenarios       |

## Async Python (recommended)

Use `AsyncReducto` with `asyncio` for the best performance. The semaphore controls concurrency to avoid overwhelming the API.

### Processing URLs

If your documents are already hosted (S3, web server, etc.), process URLs directly:

```python  theme={null}
import asyncio
from reducto import AsyncReducto

client = AsyncReducto()

async def batch_parse_urls(urls: list[str], max_concurrency: int = 50):
    """Parse multiple URLs concurrently."""
    sem = asyncio.Semaphore(max_concurrency)
    
    async def process(url: str):
        async with sem:
            result = await client.parse.run(input=url)
            return {"url": url, "pages": result.usage.num_pages}
    
    tasks = [process(url) for url in urls]
    return await asyncio.gather(*tasks)

# Usage
urls = [
    "https://example.com/doc1.pdf",
    "https://example.com/doc2.pdf",
    "https://example.com/doc3.pdf",
]
results = asyncio.run(batch_parse_urls(urls))
```

### Processing local files

For local files, upload first then parse:

```python  theme={null}
import asyncio
from pathlib import Path
from reducto import AsyncReducto

client = AsyncReducto()

async def batch_parse_files(files: list[Path], max_concurrency: int = 50):
    """Parse multiple local files concurrently."""
    sem = asyncio.Semaphore(max_concurrency)
    
    async def process(path: Path):
        async with sem:
            upload = await client.upload(file=path)
            result = await client.parse.run(input=upload)
            return {"file": path.name, "pages": result.usage.num_pages}
    
    tasks = [process(path) for path in files]
    return await asyncio.gather(*tasks)

# Usage
files = list(Path("documents").glob("*.pdf"))
results = asyncio.run(batch_parse_files(files))

for r in results:
    print(f"{r['file']}: {r['pages']} pages")
```

### With progress bar

```python  theme={null}
import asyncio
from pathlib import Path
from reducto import AsyncReducto
from tqdm.asyncio import tqdm

client = AsyncReducto()

async def batch_parse_with_progress(files: list[Path], max_concurrency: int = 50):
    sem = asyncio.Semaphore(max_concurrency)
    
    async def process(path: Path):
        async with sem:
            upload = await client.upload(file=path)
            result = await client.parse.run(input=upload)
            return {"file": path.name, "pages": result.usage.num_pages}
    
    tasks = [process(path) for path in files]
    return await tqdm.gather(*tasks, desc="Processing documents")

files = list(Path("documents").glob("*.pdf"))
results = asyncio.run(batch_parse_with_progress(files))
```

### With error handling

Some documents may fail (corrupt files, unsupported formats). Handle errors gracefully to avoid losing all results:

```python  theme={null}
import asyncio
from pathlib import Path
from reducto import AsyncReducto

client = AsyncReducto()

async def batch_parse_safe(files: list[Path], max_concurrency: int = 50):
    """Parse files with error handling."""
    sem = asyncio.Semaphore(max_concurrency)
    
    async def process(path: Path):
        async with sem:
            try:
                upload = await client.upload(file=path)
                result = await client.parse.run(input=upload)
                return {"file": path.name, "success": True, "pages": result.usage.num_pages}
            except Exception as e:
                return {"file": path.name, "success": False, "error": str(e)}
    
    tasks = [process(path) for path in files]
    results = await asyncio.gather(*tasks)
    
    successes = [r for r in results if r["success"]]
    failures = [r for r in results if not r["success"]]
    
    print(f"Processed {len(successes)} successfully, {len(failures)} failed")
    return results

files = list(Path("documents").glob("*.pdf"))
results = asyncio.run(batch_parse_safe(files))
```

## Sync Python with threading

If you can't use async, use `ThreadPoolExecutor` with the synchronous client:

```python  theme={null}
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from reducto import Reducto

client = Reducto()

def batch_parse_sync(files: list[Path], max_workers: int = 10):
    """Parse files using thread pool."""
    
    def process(path: Path):
        upload = client.upload(file=path)
        result = client.parse.run(input=upload)
        return {"file": path.name, "pages": result.usage.num_pages}
    
    results = []
    with ThreadPoolExecutor(max_workers=max_workers) as executor:
        futures = {executor.submit(process, f): f for f in files}
        for future in as_completed(futures):
            try:
                results.append(future.result())
            except Exception as e:
                results.append({"file": futures[future].name, "error": str(e)})
    
    return results

files = list(Path("documents").glob("*.pdf"))
results = batch_parse_sync(files)
```

## Batch extraction

The same patterns work for extraction. Define your schema once and apply it to all documents:

```python  theme={null}
import asyncio
from reducto import AsyncReducto

client = AsyncReducto()

INVOICE_SCHEMA = {
    "type": "object",
    "properties": {
        "invoice_number": {"type": "string", "description": "Invoice number"},
        "date": {"type": "string", "description": "Invoice date"},
        "total": {"type": "number", "description": "Total amount"}
    }
}

async def batch_extract(urls: list[str], schema: dict, max_concurrency: int = 20):
    sem = asyncio.Semaphore(max_concurrency)
    
    async def extract(url: str):
        async with sem:
            result = await client.extract.run(
                input=url,
                instructions={"schema": schema}
            )
            return {"url": url, "data": result.result}
    
    tasks = [extract(url) for url in urls]
    return await asyncio.gather(*tasks)

urls = ["https://example.com/invoice1.pdf", "https://example.com/invoice2.pdf"]
results = asyncio.run(batch_extract(urls, INVOICE_SCHEMA))
```

## JavaScript / TypeScript

```javascript  theme={null}
import Reducto from 'reductoai';
import fs from 'fs';
import { glob } from 'glob';

const client = new Reducto();

async function batchParse(files) {
  const results = await Promise.all(
    files.map(async (file) => {
      try {
        const upload = await client.upload({ file: fs.createReadStream(file) });
        const result = await client.parse.run({ input: upload });
        return { file, pages: result.usage.num_pages, success: true };
      } catch (error) {
        return { file, error: error.message, success: false };
      }
    })
  );
  return results;
}

const files = glob.sync('documents/*.pdf');
const results = await batchParse(files);
console.log(results);
```

## Saving results

Save results as you process to avoid losing work:

```python  theme={null}
import asyncio
import json
from pathlib import Path
from reducto import AsyncReducto

client = AsyncReducto()

async def batch_parse_and_save(files: list[Path], output_dir: Path, max_concurrency: int = 50):
    output_dir.mkdir(exist_ok=True)
    sem = asyncio.Semaphore(max_concurrency)
    
    async def process(path: Path):
        async with sem:
            upload = await client.upload(file=path)
            result = await client.parse.run(input=upload)
            
            # Save immediately
            output_path = output_dir / f"{path.stem}.json"
            output_path.write_text(result.model_dump_json(indent=2))
            
            return {"file": path.name, "output": str(output_path)}
    
    tasks = [process(path) for path in files]
    return await asyncio.gather(*tasks)

files = list(Path("documents").glob("*.pdf"))
results = asyncio.run(batch_parse_and_save(files, Path("output")))
```

## Concurrency limits

| Method                 | Recommended concurrency    |
| ---------------------- | -------------------------- |
| `AsyncReducto`         | 50-200 concurrent requests |
| `ThreadPoolExecutor`   | 10-50 workers              |
| `run_job()` (webhooks) | Unlimited                  |

Higher concurrency means faster processing but may hit rate limits. Start with lower values and increase as needed.

## What about cURL?

Batch processing requires programming constructs (loops, concurrency control, error handling) that aren't practical in cURL. For single-document processing via cURL, see the [API reference](/api-reference/parse).

For batch workflows without writing code, consider:

* [Reducto CLI](/cli) for scripting
* [Studio pipelines](/studio-quickstart) for visual configuration

## Best practices

1. **Use async when possible**: `AsyncReducto` is more efficient than threading
2. **Handle errors gracefully**: Don't let one failure stop the entire batch
3. **Save incrementally**: Write results to disk as they complete
4. **Monitor progress**: Use `tqdm` or logging to track progress
5. **Set reasonable concurrency**: Start low (20-50) and increase if stable

For very large batches or long-running documents, consider [webhooks](/workflows/svix-webhooks) instead. They're better suited for fire-and-forget processing where you don't need immediate results.


---

> To find navigation and other pages in this documentation, fetch the llms.txt file at: https://docs.reducto.ai/llms.txt