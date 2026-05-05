# Caching Proxy CLI

A high-performance CLI tool that starts a caching proxy server. It forwards requests to an origin server and caches responses. Subsequent requests for the same resource are served directly from the local cache if they are within the TTL window.

## Features
- **Streaming Architecture**: Efficiently handles large responses (like images/videos) by piping data directly from origin to client and disk.
- **TTL Support**: Automatically expires cache entries based on a configurable time-to-live.
- **Protocol Agnostic**: Seamlessly handles both `http` and `https` origin servers.
- **Detailed Logging**: Color-coded terminal output using `chalk` to track HIT/MISS status.

## Installation
1. Clone the repo: `git clone <your-repo-url>`
2. Install dependencies: `npm install`
3. Ensure the script is executable: `chmod +x bin/index.js`

## Usage
Start the proxy server with your specific settings:
\`\`\`bash
node bin/index.js --port 4000 --origin https://jsonplaceholder.typicode.com --ttl 10
\`\`\`

### Flags
- \`--port, -p\`: Port to run the proxy on (e.g., 4000).
- \`--origin, -o\`: The URL of the server to proxy (e.g., https://jsonplaceholder.typicode.com).
- \`--ttl, -t\`: Cache time-to-live in seconds (e.g., 10).
- \`--clear-cache\`: Wipes all locally stored cache files in the \`.cache\` directory.

## Testing
Open your browser or use \`curl\` to hit the proxy:
\`\`\`bash
curl -I http://localhost:4000/todos/1
\`\`\`
Check the \`X-Cache\` header in the response to see if it was a \`HIT\` or a \`MISS\`.