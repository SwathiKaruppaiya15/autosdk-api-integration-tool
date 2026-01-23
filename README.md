# AutoSDK – Smart Developer Tool for API Integration

AutoSDK transforms API documentation into production-ready SDKs automatically. Given any API documentation URL, it ingests the docs, extracts endpoints, and generates a complete SDK package with client libraries, examples, and documentation.

## Overview

AutoSDK solves the tedious manual process of creating SDKs for APIs. Instead of spending hours writing boilerplate code, developers can simply provide an API documentation URL and receive a complete, ready-to-use SDK in minutes.

### What AutoSDK Does

1. **Ingest Documentation**: Automatically reads and parses API documentation
2. **Extract Endpoints**: Identifies all available API endpoints, methods, and parameters
3. **Generate SDK**: Creates a complete Python client library with proper error handling
4. **Package Delivery**: Provides a downloadable ZIP package with client, README, and examples

## Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   External      │
│   (React)       │◄──►│   (FastAPI)     │◄──►│   APIs/Docs     │
│                 │    │                 │    │                 │
│ • URL Input     │    │ • Document      │    │ • REST APIs     │
│ • Progress UI   │    │   Ingestion     │    │ • GraphQL       │
│ • Download UI   │    │ • Endpoint      │    │ • OpenAPI/Swagger│
│                 │    │   Extraction    │    │                 │
│                 │    │ • SDK Generation│    │                 │
│                 │    │ • ZIP Packaging │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                              │
                              ▼
                       ┌─────────────────┐
                       │   LLM Services  │
                       │                 │
                       │ • Content       │
                       │   Analysis      │
                       │ • Code          │
                       │   Generation     │
                       └─────────────────┘
```

## Features

- **End-to-End Automation**: Complete flow from URL to working SDK
- **Multi-API Support**: Works with REST APIs, GraphQL, OpenAPI/Swagger
- **Production-Ready Code**: Generated SDKs include proper error handling and authentication
- **Secure Token Management**: Environment variables only, no hardcoded secrets
- **ZIP Packaging**: Complete SDK package with client, README, and examples
- **Real Demo**: Tested with GitHub REST API and other popular APIs

## Installation

### Prerequisites

- Python 3.8+
- Node.js 16+
- npm or yarn

### Backend Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd autosdk
```

2. Install Python dependencies:
```bash
cd backend
pip install -r requirements.txt
```

3. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your API keys and tokens
```

4. Start the backend server:
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The backend API will be available at `http://localhost:8000`

### Frontend Setup

1. Install Node.js dependencies:
```bash
cd frontend
npm install
```

2. Start the development server:
```bash
npm start
```

The frontend will be available at `http://localhost:3000`

## Usage Example

### Basic Usage

1. Open the web interface at `http://localhost:3000`
2. Enter an API documentation URL (e.g., GitHub API docs)
3. Click "Generate SDK"
4. Wait for the process to complete
5. Download the generated SDK package

### Example: GitHub REST API

```bash
# Using the generated SDK
unzip sdk.zip
cd sdk

# Set up authentication
export GITHUB_TOKEN=your_github_token

# Use the SDK
python example.py
```

The generated SDK will include:
- `client.py`: Main API client with all endpoints
- `README.md`: Usage instructions and API documentation
- `example.py`: Working code examples

## API Reference

### Backend Endpoints

#### POST /ingest
Ingest API documentation from a URL.

**Request:**
```json
{
  "url": "https://api.example.com/docs"
}
```

**Response:**
```json
{
  "status": "success",
  "content": "Extracted documentation content"
}
```

#### POST /extract
Extract API endpoints from ingested documentation.

**Request:**
```json
{
  "content": "Documentation content"
}
```

**Response:**
```json
{
  "endpoints": [
    {
      "method": "GET",
      "path": "/users",
      "description": "Get all users"
    }
  ]
}
```

#### POST /generate-sdk
Generate Python SDK from extracted endpoints.

**Request:**
```json
{
  "base_url": "https://api.example.com",
  "auth": {
    "type": "bearer",
    "location": "header"
  },
  "endpoints": [...]
}
```

**Response:**
```json
{
  "code": "Generated Python SDK code",
  "readme": "README content",
  "example": "Example code"
}
```

#### POST /download-sdk
Download complete SDK package as ZIP file.

**Request:**
```json
{
  "base_url": "https://api.example.com",
  "auth": {...},
  "endpoints": [...]
}
```

**Response:** ZIP file containing:
- `client.py`: Generated SDK
- `README.md`: Documentation
- `example.py`: Usage examples

## Security

AutoSDK follows security best practices:

### Environment Variables Only

All sensitive data is handled through environment variables:

```bash
# Required for GitHub API access
GITHUB_TOKEN=<YOUR_GITHUB_TOKEN_HERE>

# Optional: Other API keys
API_KEY=<YOUR_API_KEY_HERE>
```

### No Hardcoded Secrets

- Never commit API keys or tokens to the repository
- Use placeholder values in documentation
- Comprehensive `.gitignore` rules prevent accidental commits

### Authentication Handling

Generated SDKs support multiple authentication methods:

```python
# Environment variable (recommended)
client = APIClient()  # Uses GITHUB_TOKEN

# Explicit parameter
client = APIClient(api_key="your_token")
```

## Development

### Project Structure

```
autosdk/
├── backend/
│   ├── main.py              # FastAPI application
│   ├── services/
│   │   ├── ingestor.py      # Document ingestion
│   │   ├── extractor.py     # Endpoint extraction
│   │   └── sdk_generator.py # SDK generation
│   └── routes/
│       ├── ingest.py        # Ingestion endpoints
│       ├── extract.py       # Extraction endpoints
│       └── download.py      # Download endpoints
├── frontend/
│   ├── src/
│   │   ├── App.js           # Main React component
│   │   ├── services/
│   │   │   └── api.js       # API service
│   │   └── utils/
│   │       └── helpers.js    # Utility functions
│   └── package.json
├── .env.example              # Environment variables template
└── README.md
```

### Adding New API Support

To add support for new API documentation formats:

1. Update `backend/services/ingestor.py` with new parsing logic
2. Modify `backend/services/extractor.py` for endpoint detection
3. Test with the new API documentation format

## Real-World Applications

AutoSDK is valuable for several scenarios:

### API Providers
- **Rapid SDK Development**: Generate SDKs for new APIs instantly
- **Multi-Language Support**: Extend to generate SDKs in different languages
- **Documentation Integration**: Keep SDKs synchronized with API docs

### Development Teams
- **Third-Party Integration**: Quickly integrate external APIs
- **Internal APIs**: Generate SDKs for internal microservices
- **API Testing**: Create client libraries for API testing

### Product Companies
- **Customer Onboarding**: Provide ready-to-use SDKs to customers
- **Developer Experience**: Improve developer experience with professional SDKs
- **API Adoption**: Increase API adoption with easy integration

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For questions, issues, or contributions:
- Create an issue in the repository
- Check the documentation for common solutions
- Review the security guidelines for token handling
