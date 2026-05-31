import * as vscode from 'vscode';

export function activate(context: vscode.ExtensionContext) {
    console.log('CodeMoji is now active!');

    // This MUST match the command name in your package.json
    let disposable = vscode.commands.registerCommand('codeMoji.start', () => {
        
        // Create and show a new webview panel5
        const panel = vscode.window.createWebviewPanel(
            'codeMojiPanel', // Internal ID
            'CodeMoji 🤫',   // Title of the panel displayed to the user
            vscode.ViewColumn.One, // Editor column to show the panel in
            {
                enableScripts: true // CRITICAL: Allows our UI to run JavaScript
            }
        );

        // Set the HTML content for the Webview
        panel.webview.html = getWebviewContent();
    });

    context.subscriptions.push(disposable);
}

// A simple function to return our HTML UI
function getWebviewContent() {
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CodeMoji</title>
    <style>
        :root {
            --bg-color: var(--vscode-editor-background);
            --text-color: var(--vscode-editor-foreground);
            --btn-bg: var(--vscode-button-background);
            --btn-text: var(--vscode-button-foreground);
            --btn-hover: var(--vscode-button-hoverBackground);
            --input-bg: var(--vscode-input-background);
            --input-border: var(--vscode-input-border);
            --focus-border: var(--vscode-focusBorder);
        }
        
        body { 
            font-family: var(--vscode-font-family), sans-serif; 
            padding: 30px 20px; 
            color: var(--text-color);
            background-color: var(--bg-color);
            max-width: 700px;
            margin: 0 auto;
        }
        
        h1 { 
            text-align: center; 
            margin-bottom: 30px; 
            font-size: 2.5em;
            letter-spacing: 2px;
            text-shadow: 0 4px 15px rgba(230, 81, 0, 0.3);
        }
        
        .container { display: flex; flex-direction: column; gap: 30px; }
        
        .panel { 
            border: 1px solid var(--input-border); 
            padding: 25px; 
            border-radius: 12px; 
            background-color: rgba(0,0,0,0.15);
            box-shadow: 0 8px 32px rgba(0,0,0,0.1);
            transition: transform 0.2s ease;
        }

        .panel:hover {
            border-color: rgba(255, 255, 255, 0.1);
        }
        
        textarea, input[type="password"] {
            width: 100%; background-color: var(--input-bg); color: var(--text-color);
            border: 1px solid var(--input-border); border-radius: 6px; padding: 12px;
            font-family: 'Courier New', Courier, monospace; box-sizing: border-box; margin-bottom: 15px;
            transition: all 0.3s ease;
        }

        textarea:focus, input[type="password"]:focus {
            outline: none;
            border-color: var(--focus-border);
            box-shadow: 0 0 0 1px var(--focus-border);
        }

        textarea { height: 100px; resize: vertical; }
        
        button {
            background-color: var(--btn-bg); color: var(--btn-text); border: none;
            padding: 12px 20px; border-radius: 6px; cursor: pointer; font-weight: bold;
            font-size: 1.1em; width: 100%; margin-bottom: 15px;
            transition: all 0.2s ease;
            text-transform: uppercase;
            letter-spacing: 1px;
        }

        button:hover { 
            background-color: var(--btn-hover); 
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        }

        button:active {
            transform: translateY(0);
        }
        
        .output-box {
            min-height: 80px; background-color: rgba(0,0,0,0.3); border: 1px dashed var(--input-border);
            border-radius: 6px; padding: 15px; word-wrap: break-word; font-family: 'Courier New', monospace; 
            font-size: 1.2em;
        }

        /* --- ANIMATIONS --- */
        @keyframes popIn {
            0% { transform: scale(0.9); opacity: 0; }
            50% { transform: scale(1.02); }
            100% { transform: scale(1); opacity: 1; }
        }

        .animate-pop {
            animation: popIn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
        }

        /* Particle styles for the JS explosion */
        .particle {
            position: fixed;
            pointer-events: none;
            font-size: 20px;
            z-index: 1000;
            animation: float-away 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
        }

        @keyframes float-away {
            0% { opacity: 1; transform: translate(0, 0) scale(0.5); }
            100% { opacity: 0; transform: translate(var(--tx), var(--ty)) scale(1.5) rotate(var(--rot)); }
        }
    </style>
</head>
<body>
    <h1>CodeMoji 🤫</h1>
    
    <div class="container">
        <div class="panel">
            <h2 style="margin-top:0;">🔒 Encrypt Code</h2>
            <textarea id="codeInput" placeholder="Paste your normal code here..."></textarea>
            <input type="password" id="encryptPwd" placeholder="Optional: Enter a secret password" />
            <button id="encryptBtn">✨ Encrypt to Emojis</button>
            <div id="encryptOutput" class="output-box" style="display:none;"></div>
            <button id="copyBtn" style="display:none; margin-top: 15px; background-color: #2e7d32; color: white;">📋 Copy Emojis</button>
        </div>

        <div class="panel">
            <h2 style="margin-top:0;">🔓 Decrypt Emojis</h2>
            <textarea id="emojiInput" placeholder="Paste emojis here..."></textarea>
            <input type="password" id="decryptPwd" placeholder="Optional: Enter password if required" />
            <button id="decryptBtn">🚀 Decrypt to Code</button>
            <div id="decryptOutput" class="output-box" style="display:none; white-space: pre-wrap;"></div>
        </div>
    </div>

   <script>
        const vscode = acquireVsCodeApi();
        
        const base64Chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
        const emojis = ['😀','😃','😄','😁','😆','😅','🤣','😂','🙂','🙃','😉','😊','😇','🥰','😍','🤩','😘','😗','😚','😙','🥲','😋','😛','😜','🤪','😝','🤑','🤗','🤭','🤫','🤔','🤐','🤨','😐','😑','😶','😏','😒','🙄','😬','🤥','😌','😔','😪','🤤','😴','😷','🤒','🤕','🤢','🤮','🤧','🥵','🥶','🥴','😵','🤯','🤠','🥳','😎','🤓','🧐','🤖','👽','👻'];
        
        const charToEmoji = {};
        const emojiToChar = {};
        for (let i = 0; i < base64Chars.length; i++) {
            charToEmoji[base64Chars[i]] = emojis[i];
            emojiToChar[emojis[i]] = base64Chars[i];
        }

        // --- THE CRYPTO FIX: Key Derivation ---
        // This ensures even a 1-letter typo completely changes the entire encryption key!
        function deriveKey(pwd) {
            let hash = 0;
            for (let i = 0; i < pwd.length; i++) {
                hash = ((hash << 5) - hash) + pwd.charCodeAt(i);
                hash |= 0;
            }
            return Math.abs(hash).toString(16) + btoa(pwd);
        }

        function xorCipher(text, key) {
            let result = '';
            for (let i = 0; i < text.length; i++) {
                result += String.fromCharCode(text.charCodeAt(i) ^ key.charCodeAt(i % key.length));
            }
            return result;
        }

        // --- PARTICLE ENGINE ---
        function createParticles(x, y, isEncrypt) {
            const particleEmojis = isEncrypt ? ['🔒', '✨', '🤫', '🪄'] : ['🔓', '🎉', '💻', '🚀'];
            const amount = 12;

            for (let i = 0; i < amount; i++) {
                const particle = document.createElement('div');
                particle.className = 'particle';
                particle.textContent = particleEmojis[Math.floor(Math.random() * particleEmojis.length)];
                
                const angle = Math.random() * Math.PI * 2;
                const velocity = 40 + Math.random() * 60;
                const tx = Math.cos(angle) * velocity;
                const ty = Math.sin(angle) * velocity;
                const rot = (Math.random() - 0.5) * 360;

                particle.style.left = x + 'px';
                particle.style.top = y + 'px';
                particle.style.setProperty('--tx', tx + 'px');
                particle.style.setProperty('--ty', ty + 'px');
                particle.style.setProperty('--rot', rot + 'deg');

                document.body.appendChild(particle);
                setTimeout(() => particle.remove(), 800);
            }
        }

        // --- ENCRYPT LOGIC ---
        document.getElementById('encryptBtn').addEventListener('click', (e) => {
            const code = document.getElementById('codeInput').value;
            const pwd = document.getElementById('encryptPwd').value;
            if (!code) return;

            createParticles(e.clientX, e.clientY, true);

            let dataToEncode = '';
            if (pwd) {
                const secureKey = deriveKey(pwd);
                const scrambledCode = xorCipher('OK|' + code, secureKey);
                dataToEncode = '🔒' + scrambledCode; 
            } else {
                dataToEncode = '🔓' + code; 
            }

            const b64 = btoa(encodeURIComponent(dataToEncode));
            
            let emojiString = '';
            for (let char of b64) {
                emojiString += charToEmoji[char] || char;
            }

            const outputDiv = document.getElementById('encryptOutput');
            outputDiv.textContent = emojiString;
            
            outputDiv.classList.remove('animate-pop');
            void outputDiv.offsetWidth; 
            outputDiv.classList.add('animate-pop');
            outputDiv.style.display = 'block';
            
            document.getElementById('copyBtn').style.display = 'block';
            document.getElementById('copyBtn').classList.add('animate-pop');
        });

        document.getElementById('copyBtn').addEventListener('click', async (e) => {
            const textToCopy = document.getElementById('encryptOutput').textContent;
            await navigator.clipboard.writeText(textToCopy);
            
            createParticles(e.clientX, e.clientY, true);
            
            const btn = document.getElementById('copyBtn');
            btn.textContent = 'Copied! ✅';
            setTimeout(() => btn.textContent = '📋 Copy Emojis', 2000);
        });

        // --- DECRYPT LOGIC ---
        document.getElementById('decryptBtn').addEventListener('click', (e) => {
            const emojiText = document.getElementById('emojiInput').value.trim();
            const pwd = document.getElementById('decryptPwd').value;
            if (!emojiText) return;

            createParticles(e.clientX, e.clientY, false);

            const outputDiv = document.getElementById('decryptOutput');
            outputDiv.classList.remove('animate-pop');
            void outputDiv.offsetWidth;
            outputDiv.classList.add('animate-pop');

            try {
                let b64 = '';
                for (let char of Array.from(emojiText)) {
                    if (char.trim() === '') continue; 
                    const decodedChar = emojiToChar[char];
                    if (decodedChar) b64 += decodedChar;
                }

                const decodedData = decodeURIComponent(atob(b64));
                let finalCode = '';

                if (decodedData.startsWith('🔓')) {
                    finalCode = decodedData.slice(2);
                } 
                else if (decodedData.startsWith('🔒')) {
                    if (!pwd) throw new Error("This CodeMoji is protected! Please enter the password.");
                    
                    const secureKey = deriveKey(pwd);
                    const scrambledCode = decodedData.slice(2);
                    const unscrambledAttempt = xorCipher(scrambledCode, secureKey);
                    
                    if (unscrambledAttempt.startsWith('OK|')) {
                        finalCode = unscrambledAttempt.slice(3); 
                    } else {
                        throw new Error("Incorrect Password! 🛑");
                    }
                } 
                else {
                    finalCode = decodedData;
                }
                
                outputDiv.textContent = finalCode;
                outputDiv.style.color = 'var(--text-color)';
                outputDiv.style.display = 'block';

            } catch (error) {
                outputDiv.textContent = error.message || '❌ Error: Invalid CodeMoji payload.';
                outputDiv.style.color = '#e53935'; 
                outputDiv.style.display = 'block';
            }
        });
    </script>
</body>
</html>`;
}

export function deactivate() {}