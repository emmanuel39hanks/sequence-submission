# Sequence

**Transform legal documents into structured, actionable data.**

[![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)](https://nextjs.org/)
[![Convex](https://img.shields.io/badge/Convex-Realtime-orange)](https://convex.dev/)
[![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4-green)](https://openai.com/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

---

## 🎯 What is Sequence?

Sequence is an AI-powered loan management platform that automatically extracts obligations, covenants, and deadlines from legal agreements. No more Ctrl+F through 200-page PDFs.

**Built for:**
- Loan Administrators
- Legal & Compliance Teams
- Portfolio Managers
- Financial Analysts

---

## ✨ Features

### 📄 Document Processing
- **Drag & drop upload** - PDF and Markdown support
- **Intelligent parsing** - Extracts structure, clauses, and sections
- **Real-time processing** - Watch extraction happen live

### 🤖 AI-Powered Analysis
- **Natural language queries** - "What covenants are breached?"
- **RAG pipeline** - Answers grounded in document text
- **Citation support** - Every answer cites the source clause

### 📊 Compliance Dashboard
- **Financial covenants** - Track ratios and thresholds
- **Obligation tracking** - Status indicators (compliant, at-risk, breached)
- **Calendar view** - All deadlines visualized

### ⚡ Real-time Updates
- **Live sync** - Changes propagate instantly
- **Collaboration ready** - Multiple users, same data
- **Activity logging** - Full audit trail

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- Convex account (free tier available)
- OpenAI API key

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/sequence.git
cd sequence

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
```

### Environment Variables

Create a `.env.local` file:

```env
# Convex
NEXT_PUBLIC_CONVEX_URL=your_convex_url
CONVEX_DEPLOY_KEY=your_deploy_key

# OpenAI
OPENAI_API_KEY=your_openai_key

# Auth (optional)
AUTH_SECRET=your_auth_secret
```

### Run Development Server

```bash
# Terminal 1: Start Convex
npx convex dev

# Terminal 2: Start Next.js
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🏗️ Architecture

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Next.js 15    │────▶│     Convex      │────▶│     OpenAI      │
│   (Frontend)    │◀────│   (Backend)     │◀────│   (AI/LLM)      │
└─────────────────┘     └─────────────────┘     └─────────────────┘
        │                       │
        │                       ▼
        │               ┌─────────────────┐
        │               │  Vector Store   │
        │               │  (Embeddings)   │
        │               └─────────────────┘
        ▼
┌─────────────────┐
│   Reducto API   │
│  (PDF Parsing)  │
└─────────────────┘
```

### Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 15, React, Tailwind CSS |
| Backend | Convex (serverless functions + database) |
| AI/ML | OpenAI GPT-4, text-embedding-3-small |
| PDF Processing | Reducto API |
| Auth | Convex Auth |
| Deployment | Vercel |

---

## 📁 Project Structure

```
sequence/
├── app/                    # Next.js app router
│   ├── console/           # Main application
│   │   ├── documents/     # Document management
│   │   ├── calendar/      # Deadline calendar
│   │   ├── covenants/     # Financial covenants
│   │   ├── obligations/   # Obligation tracking
│   │   └── upload/        # File upload
│   └── components/        # React components
├── convex/                # Convex backend
│   ├── actions.ts         # AI extraction jobs
│   ├── documents.ts       # Document mutations
│   ├── vector.ts          # Vector search
│   └── schema.ts          # Database schema
├── lib/                   # Utilities
└── public/                # Static assets
```

---

## 🔧 Key Concepts

### Document Processing Pipeline

1. **Upload** - File stored in Convex storage
2. **Parse** - Reducto extracts text/structure from PDFs
3. **Extract** - GPT-4 identifies obligations & covenants
4. **Embed** - Text chunks converted to vectors
5. **Index** - Vectors stored for semantic search

### RAG (Retrieval-Augmented Generation)

```
User Query → Embed Query → Vector Search → Top K Results → LLM + Context → Answer
```

Every AI response is grounded in document text, with citations to specific clauses.

---

## 📖 API Reference

### Convex Functions

#### Documents
- `documents.create` - Create new document
- `documents.list` - List all documents
- `documents.get` - Get document by ID

#### Obligations
- `obligations.list` - List obligations
- `obligations.byDocument` - Get obligations for document

#### Covenants
- `covenants.list` - List financial covenants
- `covenants.updateValue` - Update covenant value

#### Vector Search
- `vector.search` - Semantic search across documents

---

## 🧪 Demo

Try the demo with sample documents:

1. Start the dev server
2. Go to `/console/upload`
3. Upload `demo_vulnerable_loan.md`
4. Explore the extracted data
5. Ask the AI: "What covenants are breached?"

---

## 🤝 Contributing

Contributions are welcome! Please read our [Contributing Guide](CONTRIBUTING.md) first.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- [Convex](https://convex.dev/) - Real-time backend
- [OpenAI](https://openai.com/) - AI capabilities
- [Reducto](https://reducto.ai/) - PDF processing
- [Vercel](https://vercel.com/) - Deployment platform

---

## 📬 Contact

**Emmanuel Hanks** - [@emmanuel39hanks](https://twitter.com/emmanuel39hanks)

Project Link: [https://github.com/emmanuel39hanks/sequence](https://github.com/emmanuel39hanks/sequence)

---

<p align="center">
  <b>Stop managing documents. Start managing data.</b>
</p>
