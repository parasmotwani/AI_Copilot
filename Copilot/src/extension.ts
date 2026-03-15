import * as vscode from "vscode";

function extractRawCode(text: string): string {
  // Removes ```python, ```js, ``` etc. and any closing ```
  return text
    .replace(/```[a-zA-Z]*\r?\n?/g, "")
    .replace(/```/g, "")
    .trim();
}

export function activate(context: vscode.ExtensionContext) {
  console.log('Congratulations, your extension "Copilot" is now active!');

  const disposable = vscode.commands.registerCommand(
    "Copilot.openPanel",
    () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) {
        vscode.window.showErrorMessage("No active editor!");
        return;
      }
      const fullText = editor.document.getText();
      const selection = editor.selection;
      const selectedText = editor.document.getText(selection);

      CopilotPanel.show(
        context.extensionUri,
        fullText,
        selectedText,
        selection
      );
    }
  );

  context.subscriptions.push(disposable);
}

class CopilotPanel {
  public static currentPanel: CopilotPanel | undefined;
  private readonly _panel: vscode.WebviewPanel;
  private _disposables: vscode.Disposable[] = [];
  private _lastResult: string | undefined = undefined;
  private _selection: vscode.Selection;

  static show(
    extensionUri: vscode.Uri,
    fullText: string,
    selectedText: string,
    selection: vscode.Selection
  ) {
    const column = vscode.ViewColumn.Beside;
    if (CopilotPanel.currentPanel) {
      CopilotPanel.currentPanel._panel.reveal(column);
    } else {
      const panel = vscode.window.createWebviewPanel(
        "copilotPanel",
        "AI Copilot",
        column,
        {
          enableScripts: true,
        }
      );
      CopilotPanel.currentPanel = new CopilotPanel(
        panel,
        fullText,
        selectedText,
        selection
      );
    }
  }

  constructor(
    panel: vscode.WebviewPanel,
    fullText: string,
    selectedText: string,
    selection: vscode.Selection
  ) {
    this._panel = panel;
    this._selection = selection;
    this._panel.webview.html = this._getHtml(selectedText, fullText);

    this._panel.webview.onDidReceiveMessage(
      async (msg) => {
        switch (msg.type) {
          case "userPrompt":
          case "explain":
          case "tests":
          case "regenerate": {
            let endpoint = "explain";
            if (msg.type === "tests") {
              endpoint = "generate_tests";
            }
            if (msg.type === "regenerate") {
              endpoint = "complete";
            }
            if (
              msg.type === "userPrompt" &&
              msg.prompt?.toLowerCase().includes("fix")
            ) {
              endpoint = "fix";
            }

            const payload = {
              code: msg.code,
              context: msg.context,
              prompt: msg.prompt ?? "",
            };

            try {
              const resp = await fetch("http://localhost:8000/" + endpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
              });
              const data = (await resp.json()) as { result: string };
              const codeOnly = extractRawCode(data.result);

              // Store result for "apply"
              this._lastResult = codeOnly;

              this._panel.webview.postMessage({
                type: "result",
                data: codeOnly,
              });
            } catch (e) {
              this._panel.webview.postMessage({
                type: "result",
                data: "Backend error: " + e,
              });
            }
            break;
          }
          case "apply":
            if (this._lastResult) {
              const editor = vscode.window.activeTextEditor;
              if (editor) {
                editor.edit((editBuilder) => {
                  editBuilder.replace(this._selection, this._lastResult!);
                });
              }
              vscode.window.showInformationMessage("Code applied!");
            } else {
              vscode.window.showWarningMessage("No result to apply yet.");
            }
            break;
        }
      },
      undefined,
      this._disposables
    );

    this._panel.onDidDispose(() => this.dispose(), null, this._disposables);
  }

  private _getHtml(selectedText: string, fullText: string): string {
    // Escape for HTML
    const safeText = selectedText.replace(/</g, "&lt;").replace(/>/g, "&gt;");

    return /* html */ `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <style>
          body {
            background: #1e1e1e;
            color: #d4d4d4;
            font-family: "Segoe UI", "SF Pro Text", "Ubuntu", "Droid Sans", "sans-serif";
            margin: 0;
            padding: 0;
          }
          .container {
            max-width: 740px;
            margin: 32px auto;
            background: #232323;
            border-radius: 12px;
            box-shadow: 0 2px 16px #000a;
            padding: 32px 32px 24px 32px;
          }
          h2 {
            margin-top: 0;
            color: #52c7fa;
            font-size: 1.5rem;
            font-weight: 500;
            letter-spacing: 0.01em;
          }
          .selected-label {
            color: #aaaaaa;
            margin-bottom: 2px;
            font-size: 0.95rem;
          }
          pre {
            background: #181818;
            color: #f8f8f2;
            padding: 12px;
            border-radius: 6px;
            font-size: 0.98rem;
            overflow-x: auto;
            margin-top: 0;
            margin-bottom: 20px;
          }
          #chat {
            min-height: 90px;
            background: #232323;
            border: 1px solid #222;
            border-radius: 7px;
            padding: 10px;
            margin-bottom: 14px;
            color: #d4d4d4;
            font-size: 1.02rem;
            line-height: 1.5;
            white-space: pre-wrap;
            word-break: break-word;
          }
          .input-row {
            display: flex;
            gap: 8px;
            margin-bottom: 14px;
          }
          #prompt {
            flex: 1;
            background: #252526;
            color: #d4d4d4;
            border: 1px solid #333;
            border-radius: 6px;
            padding: 7px 10px;
            font-size: 1rem;
            outline: none;
          }
          #prompt:focus {
            border-color: #0078d4;
          }
          button {
            background: #262b31;
            color: #d4d4d4;
            border: 1px solid #333;
            border-radius: 6px;
            padding: 7px 18px;
            font-size: 1rem;
            font-weight: 500;
            cursor: pointer;
            transition: background 0.13s, border-color 0.13s;
          }
          button:hover {
            background: #3a3d41;
            border-color: #0078d4;
            color: #fff;
          }
          .button-row {
            display: flex;
            flex-wrap: wrap;       /* allow wrapping onto multiple lines */
            gap: 10px;
            overflow-x: auto;      /* optional: horizontal scroll if you’d rather keep them on one line */
            padding-bottom: 8px;    /* give a bit of breathing room if they wrap */
          }
          .button-row button {
            flex: 1 1 auto;        /* let buttons grow/shrink evenly */
            min-width: 100px;      /* avoid them getting too squished */
            }
        </style>
      </head>
      <body>
        <div class="container">
          <h2>AI Copilot</h2>
          <div class="selected-label">Selected code:</div>
          <pre>${safeText}</pre>
          <div id="chat"></div>
          <div class="input-row">
            <input id="prompt" placeholder="Ask Copilot (e.g. Fix, Explain, Write tests)"/>
            <button onclick="send()">Send</button>
          </div>
          <div class="button-row">
            <button onclick="regenerate()">Regenerate</button>
            <button onclick="explain()">Explain Code</button>
            <button onclick="tests()">Write Tests</button>
            <button onclick="apply()">Apply</button>
          </div>
        </div>
        <script>
          const vscode = acquireVsCodeApi();
          const selectedText = ${JSON.stringify(selectedText)};
          const fullText = ${JSON.stringify(fullText)};
  
          function send() {
            const prompt = document.getElementById('prompt').value;
            vscode.postMessage({ type: 'userPrompt', prompt, code: selectedText, context: fullText });
          }
          function regenerate() {
            vscode.postMessage({ type: 'regenerate', code: selectedText, context: fullText });
          }
          function explain() {
            vscode.postMessage({ type: 'explain', code: selectedText, context: fullText });
          }
          function tests() {
            vscode.postMessage({ type: 'tests', code: selectedText, context: fullText });
          }
          function apply() {
            vscode.postMessage({ type: 'apply', code: selectedText, context: fullText });
          }
          window.addEventListener('message', event => {
            const message = event.data;
            if (message.type === 'result') {
              document.getElementById('chat').innerText = message.data;
            }
          });
        </script>
      </body>
      </html>
    `;
  }

  public dispose() {
    CopilotPanel.currentPanel = undefined;
    this._panel.dispose();
    this._disposables.forEach((d) => d.dispose());
  }
}

export function deactivate() {}
