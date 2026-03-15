# AI Copilot

This is an AI-powered coding assistant built as a Visual Studio Code extension. It leverages the Gemini API to help developers understand, test, fix, and complete code directly within their editor.

## Project Structure

This repository contains two main components:

1.  **`backend`**: A FastAPI web server that handles communication with the Gemini API.
2.  **`Copilot`**: The Visual Studio Code extension frontend.

## Features

The AI Copilot integrates directly into your VS Code environment, providing intuitive AI assistance at your fingertips.

### 1. The Copilot Panel
<img src="./assets/media__1773590516227.png" width="600" alt="Copilot Panel Interface">

Access the Copilot by selecting any valid code snippet (`.py`, `.ts`, etc.), right-clicking, and selecting **Open Copilot Panel**. This opens a dedicated sidebar where you can interact with the selected code, type custom prompts, or use the quick-action buttons below.

### 2. Explain Code
<img src="./assets/media__1773590516254.png" width="600" alt="Explain Code Feature">

If you encounter complex or unfamiliar code, simply click the **Explain Code** button. The Copilot will break down the selected snippet line-by-line, providing clear, beginner-friendly explanations of what the code is doing and why.

### 3. Write Tests
<img src="./assets/media__1773590516242.png" width="600" alt="Write Tests Feature">

Testing is crucial but often tedious. Click **Write Tests** to automatically generate comprehensive unit tests for your selected function or class. The AI writes the tests using standard testing frameworks (like `unittest` for Python), saving you valuable time.

### 4. Custom Prompts and Fixes
You can use the chat input box to ask open-ended questions. For example, if you notice a bug, you can type **"Fix this code"** or **"Optimize this function"** and click **Send**. The Copilot will analyze your request in the context of your selected code and provide a corrected version.

### 5. Apply Changes Seamlessly
Once the Copilot generates a code snippet (whether it's a test, a fix, or a completion), you can click the **Apply** button at the bottom right. This will automatically inject the AI's suggested code back into your editor, replacing your original selection without requiring manual copy-pasting.

## Prerequisites

-   **Node.js** (v18 or higher recommended)
-   **Python** (3.9 to 3.12 recommended)
-   **Visual Studio Code** (v1.80.0 or higher)
-   A **Gemini API Key** from Google AI Studio.

---

## Setup Instructions

### 1. Backend Setup

The backend handles the AI processing and needs to be running for the extension to work.

1.  Navigate to the `backend` directory:
    ```bash
    cd backend
    ```
2.  Create a virtual environment (optional but recommended):
    ```bash
    python3 -m venv venv
    source venv/bin/activate
    ```
3.  Install Python dependencies:
    ```bash
    pip install -r requirements.txt
    ```
4.  Configure Environment Variables:
    -   Create a `.env` file in the `backend` directory.
    -   Add your API key:
        ```env
        GEMINI_API_KEY=your_actual_api_key_here
        ```
5.  Start the FastAPI Server:
    ```bash
    python -m uvicorn main:app --reload --port 8000
    ```
    *(If using a virtual environment, ensure you run this command while the virtual environment is active.)*

### 2. Extension Setup

1.  Open the `Copilot` directory as your workspace in VS Code. Do not open the root directory (`AI_Copilot`); open the `Copilot` folder specifically.
    ```bash
    cd Copilot
    code .
    ```
2.  Install Node dependencies:
    ```bash
    npm install
    ```
3.  Launch the Extension:
    -   Press **`F5`** (or go to *Run* -> *Start Debugging*).
    -   This will compile the extension and open a new VS Code window titled `[Extension Development Host]`.

## Usage

1.  In the `[Extension Development Host]` window, open any code file (`.py`, `.ts`, `.js`, etc.).
2.  Highlight a block of code.
3.  **Right-click** on the highlighted code and select **Open Copilot Panel** from the context menu.
4.  Use the buttons in the Copilot panel to format, fix, test, or explain your code!

## Contributing

Feel free to open issues or submit pull requests for new features, bug fixes, or improvements.
