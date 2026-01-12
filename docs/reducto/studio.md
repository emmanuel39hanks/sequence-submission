# Studio Quickstart

> Parse your first document in Reducto Studio and deploy it for API access.

Reducto Studio is a browser-based interface for building document processing pipelines. You configure parsing, extraction, and editing visually, test on real documents, then deploy to get a Pipeline ID you can call from code. This guide walks you through parsing your first document and deploying it for production use.

***

## 1. Open Studio

<img src="https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-home.png?fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=3ef4f6986d13e4242568821bb1ea8aea" data-og-width="2824" width="2824" data-og-height="1702" height="1702" data-path="images/studio-home.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-home.png?w=280&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=7b818954c304acfe91575c7bc8b5c528 280w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-home.png?w=560&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=db01290fb74a72d41e6bfcd684a6fee0 560w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-home.png?w=840&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=1a5c1397962747201367a173caffb3fd 840w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-home.png?w=1100&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=207308ee12fa68dd86a89e5f0fabbe39 1100w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-home.png?w=1650&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=3f98e6e6fb556c7ba2bb7e0efd02e1a6 1650w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-home.png?w=2500&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=37e1589321a3024587f5824287b55879 2500w" />

Visit [studio.reducto.ai](https://studio.reducto.ai/). You can explore the demo pipelines immediately without creating an account. To upload your own documents and create custom pipelines, you'll need to sign up or log in.

<Note>
  If you're part of an organization, your administrator must enable Studio access for your account.
</Note>

***

## 2. Parse your first document

The goal here is to upload a document and see the structured output Reducto produces. Parse pipelines extract text, tables, figures, and document structure, returning everything as markdown with bounding box coordinates.

<Steps>
  <Step title="Create a Parse pipeline">
    Click **Create pipeline** in the top right, select **Parse** as the pipeline type, and give it a descriptive name.

    <Frame>
      <img src="https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-create-parse-pipeline.png?fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=7db8815757f93b697c7ecf75e248d2b7" alt="Create pipeline dialog" data-og-width="2816" width="2816" data-og-height="1380" height="1380" data-path="images/studio-create-parse-pipeline.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-create-parse-pipeline.png?w=280&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=f0eb6b18bd1683fe956b3e777f6d74ca 280w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-create-parse-pipeline.png?w=560&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=33eb02fa3237bc621c7c218f022ed2bd 560w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-create-parse-pipeline.png?w=840&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=ba06bfda384bdc3b7199ba72b8305a13 840w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-create-parse-pipeline.png?w=1100&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=900f1c03e555ce584662f9516398bc3e 1100w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-create-parse-pipeline.png?w=1650&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=582fb638b48d3ac44d4b90c05234a516 1650w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-create-parse-pipeline.png?w=2500&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=e7e052a35123b1bf228f630648a7bc57 2500w" />
    </Frame>
  </Step>

  <Step title="Upload a document and run">
    Reducto supports [30+ file formats](/upload/overview#supported-file-types) including PDFs, images, Word documents, spreadsheets, and presentations.

    <Frame>
      <img src="https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-parse-pipeline.png?fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=849cc049159d8353b9acadf2f2b0284b" alt="Upload document" data-og-width="2830" width="2830" data-og-height="1702" height="1702" data-path="images/studio-parse-pipeline.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-parse-pipeline.png?w=280&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=70480fc4480ababa57415c873662d4e8 280w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-parse-pipeline.png?w=560&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=cb801d17ff323376e1717206278cacb3 560w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-parse-pipeline.png?w=840&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=d25632625a9bf80103dd226ce38d23e0 840w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-parse-pipeline.png?w=1100&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=62e4becf1922f1077ddaa9c9f40a12f5 1100w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-parse-pipeline.png?w=1650&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=d1df7c4587ab4f1521d74a6f3f7e6581 1650w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-parse-pipeline.png?w=2500&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=027bddbc62d74720c50c1a986deb3553 2500w" />
    </Frame>

    Click **Run** to view the result of the document parse.
  </Step>

  <Step title="Review the results">
    The left panel shows your original document with colored bounding boxes overlaid on detected content. The right panel shows the parsed output as structured markdown.

    <Frame>
      <img src="https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-parse-result.png?fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=29abe76ea515a387e793ddaeb9bef2a2" alt="Parsed results" data-og-width="2824" width="2824" data-og-height="1702" height="1702" data-path="images/studio-parse-result.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-parse-result.png?w=280&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=378fc583700337f9455a642aa88db02a 280w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-parse-result.png?w=560&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=298d6991b135f231e3ae1a3cbc8ee06d 560w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-parse-result.png?w=840&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=15f4ab07ce58f54f875c5e24abb8ac46 840w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-parse-result.png?w=1100&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=9fc0529a876d82a248bbf5e1dc1b2277 1100w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-parse-result.png?w=1650&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=0fcffa0b451a74ef8997872fc4bfb56d 1650w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-parse-result.png?w=2500&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=764475a08a7e1e2998a07521fea936d7 2500w" />
    </Frame>
  </Step>
</Steps>

The bounding box colors indicate content types: orange for text blocks, green for tables, purple for figures, red for headers, blue for key-value pairs, and grey for footers. This visual feedback helps you quickly assess whether Reducto correctly identified the document structure.

***

## 3. Adjust configurations (optional)

The default settings handle most documents well, but you can fine-tune parsing behavior in the **Configurations** tab. Studio offers two configuration modes:

**Simple mode** provides quick toggles for the most common settings:

<Frame>
  <img src="https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/parse-simple-config.png?fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=a157ce3ba6f68274c6968f7b9fa0649e" alt="Simple configuration mode" data-og-width="1342" width="1342" data-og-height="1002" height="1002" data-path="images/parse-simple-config.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/parse-simple-config.png?w=280&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=a39d7bf0c804995fc2cb7ecdaf96d5db 280w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/parse-simple-config.png?w=560&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=7992e18b42ab0f9d34c052109bf68ff7 560w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/parse-simple-config.png?w=840&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=19789410495f9237b5479bdd87111548 840w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/parse-simple-config.png?w=1100&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=82ae38849f3d4d96d1db9cbe84620fee 1100w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/parse-simple-config.png?w=1650&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=51dc99e32f002cbf231e9d7f6f26001b 1650w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/parse-simple-config.png?w=2500&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=0e1b8193736d0592e397dc93d4c39e69 2500w" />
</Frame>

* **Contains Handwritten Text**: Enables agentic processing for better handwriting recognition
* **Enable AI Summarization**: Generates descriptions of figures and charts
* **Return Figure/Table Images**: Includes extracted images as URLs in the output

**Advanced mode** exposes the full configuration surface, organized into the same groups as the API:

<Frame>
  <img src="https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/parse-advanced-config.png?fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=8bfb3086f420a1b4f6417d1f3120ae13" alt="Advanced configuration mode" data-og-width="1366" width="1366" data-og-height="1424" height="1424" data-path="images/parse-advanced-config.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/parse-advanced-config.png?w=280&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=37b8ed49ad20afc6178b375fda631ff4 280w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/parse-advanced-config.png?w=560&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=a06641c8642d0146bbbdee3f6ced68d8 560w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/parse-advanced-config.png?w=840&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=e81091499882019538dea415c7649f1e 840w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/parse-advanced-config.png?w=1100&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=11740be7d2f10a6b30618027e2825784 1100w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/parse-advanced-config.png?w=1650&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=3afb7be8d0834f492a371a0d398a0557 1650w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/parse-advanced-config.png?w=2500&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=765e66b6519c66796bd2756d2f5e0b82 2500w" />
</Frame>

| Group           | Purpose                          | Documentation                                                                                                                                                          |
| --------------- | -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Enhance**     | AI-powered accuracy improvements | [Agentic modes](/configs/parse/agentic-modes) for text, table, and figure enhancement; [Chart extraction](/configs/parse/chart-extraction) for data from charts        |
| **Retrieval**   | RAG and search optimization      | [Chunking methods](/configs/parse/chunking-methods) for segmenting content                                                                                             |
| **Formatting**  | Output structure and styling     | [Table formats](/configs/parse/table-output-formats) for markdown, HTML, JSON output; [Additional document data](/configs/parse/additional-document-data) for metadata |
| **Spreadsheet** | Excel and CSV handling           | [Spreadsheet processing](/configs/parse/spreadsheet) for multi-sheet documents                                                                                         |
| **Settings**    | Core processing controls         | [OCR settings](/configs/parse/ocr-settings) for extraction mode and language; [Page ranges](/configs/parse/page-ranges) for partial processing                         |

These options map directly to the API configuration parameters. See [Parse Configurations](/configs/overview) for the complete reference.

Each change takes effect when you click **Run** again, letting you iterate until the output matches your requirements.

***

## 4. Deploy for API access

Click **Deploy** when you're ready to use your configuration from code.

<Frame caption="Deploying a pipeline in Reducto Studio">
  <img src="https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-deploy-pipeline.png?fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=c750a3ba851c046a206c40285012d339" alt="Deploy dialog" data-og-width="1512" width="1512" data-og-height="1228" height="1228" data-path="images/studio-deploy-pipeline.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-deploy-pipeline.png?w=280&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=87d5e12587f6944b45e556ebd5c81e4e 280w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-deploy-pipeline.png?w=560&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=51dcbd9067216c8ff90a3c1137c08b99 560w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-deploy-pipeline.png?w=840&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=cc8bb840ef2f6db340b48f3bab912913 840w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-deploy-pipeline.png?w=1100&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=6269937aefc7736ca83c817a68e64cd9 1100w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-deploy-pipeline.png?w=1650&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=646e0605be18bc14a1080161e2db3618 1650w, https://mintcdn.com/reducto/Ya0_HQxb9L1990IV/images/studio-deploy-pipeline.png?w=2500&fit=max&auto=format&n=Ya0_HQxb9L1990IV&q=85&s=7160bb34829826ccc1f70a8bbac24b9a 2500w" />
</Frame>

**Pipeline** gives you a single Pipeline ID that encapsulates your entire workflow. Whether you built a simple parse or a multi-step flow (parse → extract → edit), your code just passes the ID and Reducto handles the rest. Update settings in Studio, redeploy, and all API calls automatically use the new configuration.

**Direct API Call** exports the raw configuration as code. For multi-step workflows, this means separate API calls for each step, each with its own configuration block. Use this if you need to modify settings dynamically at runtime or want configs in version control.

For most cases, use Pipeline—it's cleaner code and lets non-engineers iterate on settings without redeploying your application.

See [Pipeline Basics](/workflows/pipeline-basics) for multi-step workflows.

***

## Next steps

<CardGroup cols={2}>
  <Card title="Parse Pipeline" href="/studio-parse">
    Detailed configuration options for OCR, chunking, table extraction, and agentic enhancement modes.
  </Card>

  <Card title="Extract Pipeline" href="/studio-extract">
    Define JSON schemas to pull structured data from documents, with automatic field detection and confidence scoring.
  </Card>

  <Card title="Edit Pipeline" href="/studio-edit">
    Automate form filling using natural language instructions or structured field mapping.
  </Card>

  <Card title="Deploy to Production" href="/studio-deploy-pipeline">
    Publishing workflows, API integration patterns, and monitoring deployed pipelines.
  </Card>
</CardGroup>


---

> To find navigation and other pages in this documentation, fetch the llms.txt file at: https://docs.reducto.ai/llms.txt