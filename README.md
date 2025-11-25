# KiteXAi

KiteXAi is a full-stack web application that integrates Zerodha's Kite Connect API with an AI-powered chat interface. It allows users to view their portfolio holdings, get real-time news updates for their stocks, and interact with an AI assistant to ask questions about their investments.

## Features

## Features

### 📊 Portfolio Dashboard
-   **Real-time Holdings**: View your current stock holdings with live prices (LTP).
-   **Comprehensive Metrics**: Track Total Investment, Current Value, Total P&L, and **Day Change**.
-   **Interactive Table**: Sort holdings by any column (Instrument, Qty, Price, P&L, etc.) in ascending or descending order.
-   **Day Change Tracking**: Visual indicators for daily performance (Green/Red arrows).

### 🔐 Zerodha Integration
-   **Secure OAuth**: Connect your Zerodha account securely.
-   **Session Management**: Login and Logout functionality.
-   **Mock Mode**: Automatically falls back to mock data if no API keys are provided (great for testing).

### 📰 Smart News Feed
-   **Holdings-Centric**: Automatically fetches news **only for stocks in your portfolio**.
-   **Smart Filtering**: Shows relevant news from the **last 7 days**.
-   **Card Layout**: Beautiful grid layout with headlines, sources, and dates.

### 🧮 Forward Earning Calculator
-   **Wealth Projection**: Project future portfolio value based on Bear, Neutral, and Bull market scenarios.
-   **Auto-Sync**: Automatically uses your current portfolio value as the starting capital.
-   **SIP Integration**: Add monthly SIP amounts to see the compounding effect.
-   **Customizable**: Adjust time horizon (years) and expected growth rates.

### 🤖 AI Chat Assistant
-   **Portfolio Aware**: Chat with an AI (Groq) that knows your holdings.
-   **Market Queries**: Ask questions like "What is my P&L?" or "News for HDFC".

## Tech Stack

### Frontend
-   **Framework**: React 19 (via Vite)
-   **Styling**: Tailwind CSS v4
-   **Icons**: Lucide React
-   **Routing**: React Router DOM
-   **HTTP Client**: Axios

### Backend
-   **Framework**: FastAPI (Python)
-   **Server**: Uvicorn
-   **Integrations**:
    -   `kiteconnect`: Official Zerodha Kite Connect Python client
    -   `groq`: Groq Python client for LLM capabilities
    -   `feedparser`: For parsing Google News RSS feeds

## Prerequisites

-   Node.js (v16+)
-   Python (v3.8+)
-   Zerodha Kite Connect API credentials (API Key & Secret)
-   Groq API Key

## Setup & Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/rwishavg/KiteXAi.git
    cd KiteXAi
    ```

2.  **Configure Environment Variables:**
    Create a `.env` file in the `backend/` directory. You can use the template below.

    **`backend/.env`**
    ```env
    # Zerodha Kite Connect Credentials
    KITE_API_KEY=your_kite_api_key_here
    KITE_API_SECRET=your_kite_api_secret_here

    # Groq API Key for AI Chat
    GROQ_API_KEY=your_groq_api_key_here

    # Optional: Access token (automatically generated after login)
    KITE_ACCESS_TOKEN=
    ```

    > **Mock Data Note**: If you don't have valid Kite credentials, the application uses mock data for demonstration purposes until you authenticate.

3.  **Run the Application:**
    We provide a convenience script to start both backend and frontend servers.

    ```bash
    chmod +x start.sh
    ./start.sh
    ```

    This script will:
    -   Create a Python virtual environment in `backend/venv` (if not exists)
    -   Install backend dependencies
    -   Start the FastAPI backend on `http://localhost:8000`
    -   Start the Vite frontend dev server on `http://localhost:5173`

## Usage

1.  Open your browser and navigate to `http://localhost:5173`.
2.  **Dashboard**: You will see a "Connect to Zerodha" card. Click it to initiate the OAuth flow.
3.  **Login**: Authenticate on the Zerodha page. You will be redirected back to the dashboard.
4.  **Holdings**: Once connected, your actual holdings and P&L will be displayed.
5.  **News**: Go to the "News" tab to see curated news articles for the stocks in your portfolio.
6.  **Chat**: Use the "Chat" tab to ask the AI assistant about your portfolio or general market queries.

## Project Structure

```
KiteXAi/
├── backend/                 # FastAPI Backend
│   ├── routers/            # API Routes (auth, holdings, news, chat)
│   ├── services/           # Business logic & integrations
│   ├── main.py             # App entry point
│   ├── requirements.txt    # Python dependencies
│   └── .env                # Environment variables
├── frontend/                # React Frontend
│   ├── src/
│   │   ├── pages/          # Page components (Dashboard, News, Chat)
│   │   ├── App.jsx         # Main component & routing
│   │   └── index.css       # Global styles & Tailwind setup
│   ├── package.json        # Node dependencies
│   └── vite.config.js      # Vite configuration
└── start.sh                # Startup script
```

## License

MIT
