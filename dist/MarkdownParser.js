"use strict";
const blogpostMarkdown = `# control

*humans should focus on bigger problems*

## Setup

\`\`\`bash
git clone git@github.com:anysphere/control
\`\`\`

\`\`\`bash
./init.sh
\`\`\`

## Folder structure

**The most important folders are:**

1. \`vscode\`: this is our fork of vscode, as a submodule.
2. \`milvus\`: this is where our Rust server code lives.
3. \`schema\`: this is our Protobuf definitions for communication between the client and the server.

Each of the above folders should contain fairly comprehensive README files; please read them. If something is missing, or not working, please add it to the README!

Some less important folders:

1. \`release\`: this is a collection of scripts and guides for releasing various things.
2. \`infra\`: infrastructure definitions for the on-prem deployment.
3. \`third_party\`: where we keep our vendored third party dependencies.

## Miscellaneous things that may or may not be useful

##### Where to find rust-proto definitions

They are in a file called \`aiserver.v1.rs\`. It might not be clear where that file is. Run \`rg --files --no-ignore bazel-out | rg aiserver.v1.rs\` to find the file.

## Releasing

Within \`vscode/\`:

- Bump the version
- Then:

\`\`\`
git checkout build-todesktop
git merge main
git push origin build-todesktop
\`\`\`

- Wait for 14 minutes for gulp and ~30 minutes for todesktop
- Go to todesktop.com, test the build locally and hit release
`;
let currentContainer = null;
// Do not edit this method
function runStream() {
    currentContainer = document.getElementById('markdownContainer');
    // this randomly split the markdown into tokens between 2 and 20 characters long
    // simulates the behavior of an ml model thats giving you weirdly chunked tokens
    const tokens = [];
    let remainingMarkdown = blogpostMarkdown;
    while (remainingMarkdown.length > 0) {
        const tokenLength = Math.floor(Math.random() * 18) + 2;
        const token = remainingMarkdown.slice(0, tokenLength);
        tokens.push(token);
        remainingMarkdown = remainingMarkdown.slice(tokenLength);
    }
    const toCancel = setInterval(() => {
        const token = tokens.shift();
        if (token) {
            addToken(token);
        }
        else {
            clearInterval(toCancel);
        }
    }, 20);
}
/*
Streaming markdown parser implementation
*/
// State
let backtickBuffer = '';
let inInlineCode = false;
let inCodeBlock = false;
let currentElement = null;
let skipUntilNewline = false; // Skip language identifier after opening ```
function processBackticks() {
    const count = backtickBuffer.length;
    if (count >= 3) {
        // Code block (triple backticks)
        if (inCodeBlock) {
            inCodeBlock = false;
            currentElement = null;
        }
        else if (!inInlineCode) {
            inCodeBlock = true;
            skipUntilNewline = true; // Skip language identifier
            currentElement = document.createElement('pre');
            currentElement.style.backgroundColor = '#f4f4f4';
            currentElement.style.padding = '10px';
            currentElement.style.borderRadius = '4px';
            currentElement.style.border = '1px solid #ddd';
            currentElement.style.fontFamily = 'monospace';
            currentContainer.appendChild(currentElement);
        }
    }
    else {
        // Inline code (single or double backticks)
        for (let i = 0; i < count; i++) {
            if (inInlineCode) {
                inInlineCode = false;
                currentElement = null;
            }
            else if (!inCodeBlock) {
                inInlineCode = true;
                currentElement = document.createElement('code');
                currentElement.style.backgroundColor = '#f0f0f0';
                currentElement.style.padding = '2px 4px';
                currentElement.style.borderRadius = '3px';
                currentElement.style.fontFamily = 'monospace';
                currentElement.style.color = '#c7254e';
                currentContainer.appendChild(currentElement);
            }
        }
    }
    backtickBuffer = '';
}
function addChar(char) {
    // Skip language identifier after opening ```
    if (skipUntilNewline) {
        if (char === '\n') {
            skipUntilNewline = false;
            // Add the newline
            if (currentElement) {
                currentElement.appendChild(document.createTextNode(char));
            }
        }
        return; // Skip this character
    }
    if (currentElement) {
        currentElement.appendChild(document.createTextNode(char));
    }
    else {
        const span = document.createElement('span');
        span.textContent = char;
        currentContainer.appendChild(span);
    }
}
function addToken(token) {
    if (!currentContainer)
        return;
    for (const char of token) {
        if (char === '`') {
            backtickBuffer += char;
        }
        else {
            // Process any pending backticks before adding the character
            if (backtickBuffer.length > 0) {
                processBackticks();
            }
            addChar(char);
        }
    }
    // Process backticks if we have 1 or 2 at end of token (can't be start of triple)
    // For 3+, wait for next token to see if more backticks follow
    if (backtickBuffer.length === 1 || backtickBuffer.length === 2) {
        processBackticks();
    }
}
//# sourceMappingURL=MarkdownParser.js.map