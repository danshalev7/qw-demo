import React, { useState, useEffect } from 'react';
import { CheckIcon } from '../constants';

type Language = 'python' | 'nodejs' | 'curl' | 'javascript' | 'php' | 'java';

interface ApiCodeGeneratorDialogProps {
    isOpen: boolean;
    onClose: () => void;
    query: string;
}

const LANGUAGES: { id: Language, name: string }[] = [
    { id: 'python', name: 'Python (requests)' },
    { id: 'nodejs', name: 'Node.js (axios)' },
    { id: 'javascript', name: 'JavaScript (fetch)' },
    { id: 'curl', name: 'cURL' },
    { id: 'php', name: 'PHP (curl)' },
    { id: 'java', name: 'Java (OkHttp)' },
];

const getCodeSnippet = (lang: Language, query: string): string => {
    const escapedQuery = JSON.stringify(query);
    const codeTemplates: Record<Language, string> = {
        python: `
import requests
import json

# Your QueryWeaver API key
API_KEY = "YOUR_API_KEY"
API_URL = "https://api.queryweaver.com/v1/query"

headers = {
    "Authorization": f"Bearer {API_KEY}",
    "Content-Type": "application/json"
}

payload = {
    "query": ${escapedQuery}
}

try:
    response = requests.post(API_URL, headers=headers, json=payload)
    response.raise_for_status()  # Raise an exception for bad status codes (4xx or 5xx)
    
    data = response.json()
    print("Successfully retrieved data:")
    print(json.dumps(data, indent=2))

except requests.exceptions.HTTPError as http_err:
    print(f"HTTP error occurred: {http_err}")
except Exception as err:
    print(f"An error occurred: {err}")
`,
        nodejs: `
const axios = require('axios');

// Your QueryWeaver API key
const API_KEY = 'YOUR_API_KEY';
const API_URL = 'https://api.queryweaver.com/v1/query';

const headers = {
    'Authorization': \`Bearer \${API_KEY}\`,
    'Content-Type': 'application/json'
};

const payload = {
    query: ${escapedQuery}
};

async function fetchData() {
    try {
        const response = await axios.post(API_URL, payload, { headers });
        console.log('Successfully retrieved data:');
        console.log(JSON.stringify(response.data, null, 2));
    } catch (error) {
        if (error.response) {
            // The request was made and the server responded with a status code
            // that falls out of the range of 2xx
            console.error('Error fetching data:', error.response.status, error.response.data);
        } else if (error.request) {
            // The request was made but no response was received
            console.error('No response received:', error.request);
        } else {
            // Something happened in setting up the request that triggered an Error
            console.error('Error:', error.message);
        }
    }
}

fetchData();
`,
        javascript: `
// Your QueryWeaver API key
const API_KEY = 'YOUR_API_KEY';
const API_URL = 'https://api.queryweaver.com/v1/query';

const headers = {
    'Authorization': \`Bearer \${API_KEY}\`,
    'Content-Type': 'application/json'
};

const payload = {
    query: ${escapedQuery}
};

async function fetchData() {
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: headers,
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            throw new Error(\`HTTP error! status: \${response.status}\`);
        }

        const data = await response.json();
        console.log('Successfully retrieved data:');
        console.log(JSON.stringify(data, null, 2));
    } catch (error) {
        console.error('Error fetching data:', error);
    }
}

fetchData();
`,
        curl: `
curl -X POST "https://api.queryweaver.com/v1/query" \\
-H "Authorization: Bearer YOUR_API_KEY" \\
-H "Content-Type: application/json" \\
-d '{
  "query": ${escapedQuery}
}'
`,
        php: `
<?php

// Your QueryWeaver API key
$apiKey = 'YOUR_API_KEY';
$apiUrl = 'https://api.queryweaver.com/v1/query';

$payload = json_encode(['query' => ${escapedQuery}]);

$headers = [
    'Authorization: Bearer ' . $apiKey,
    'Content-Type: application/json',
];

$ch = curl_init($apiUrl);

curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, $payload);
curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);

if ($httpCode >= 400) {
    echo "HTTP Error: " . $httpCode . "\\n";
    echo "Response: " . $response;
} else if (curl_errno($ch)) {
    echo 'Curl error: ' . curl_error($ch);
} else {
    echo "Successfully retrieved data:\\n";
    $data = json_decode($response, true);
    print_r($data);
}

curl_close($ch);

?>
`,
        java: `
import okhttp3.*;
import java.io.IOException;

public class QueryWeaverClient {
    // Your QueryWeaver API key
    private static final String API_KEY = "YOUR_API_KEY";
    private static final String API_URL = "https://api.queryweaver.com/v1/query";
    private static final OkHttpClient client = new OkHttpClient();
    private static final MediaType JSON = MediaType.get("application/json; charset=utf-8");

    public static void main(String[] args) throws IOException {
        String query = ${escapedQuery};
        String jsonPayload = "{\\"query\\":\\"" + query.replace("\"", "\\\\\"") + "\\"}"

        RequestBody body = RequestBody.create(jsonPayload, JSON);
        Request request = new Request.Builder()
                .url(API_URL)
                .header("Authorization", "Bearer " + API_KEY)
                .post(body)
                .build();

        try (Response response = client.newCall(request).execute()) {
            if (!response.isSuccessful()) {
                throw new IOException("Unexpected code " + response);
            }
            
            System.out.println("Successfully retrieved data:");
            System.out.println(response.body().string());
        }
    }
}
`
    };
    return codeTemplates[lang].trim();
};

const highlightCode = (code: string) => {
    let highlighted = code;
    // Basic highlighting for demonstration purposes
    const keywords = ['import', 'requests', 'json', 'try', 'except', 'print', 'const', 'require', 'async', 'function', 'await', 'catch', 'console', 'log', 'fetch', 'throw', 'new', 'Error', 'if', 'else', 'public', 'class', 'static', 'void', 'main', 'String', 'return', 'let', 'module', 'exports'];
    const constants = ['true', 'false', 'null', 'undefined'];

    highlighted = highlighted.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    highlighted = highlighted.replace(new RegExp(`\\b(${keywords.join('|')})\\b`, 'g'), '<span class="text-cyan-400">$1</span>');
    highlighted = highlighted.replace(new RegExp(`\\b(${constants.join('|')})\\b`, 'g'), '<span class="text-purple-400">$1</span>');
    highlighted = highlighted.replace(/('[^']*'|"[^"]*")/g, '<span class="text-green-400">$1</span>');
    highlighted = highlighted.replace(/(#.*|\/\/.*)/g, '<span class="text-gray-500">$1</span>');
    highlighted = highlighted.replace(/(\d+)/g, '<span class="text-yellow-400">$1</span>');
    highlighted = highlighted.replace(/(\(|\)|\{|\}|\[|\])/g, '<span class="text-gray-400">$1</span>');

    return highlighted;
};

const ApiCodeGeneratorDialog: React.FC<ApiCodeGeneratorDialogProps> = ({ isOpen, onClose, query }) => {
    const [selectedLang, setSelectedLang] = useState<Language>('python');
    const [copyText, setCopyText] = useState('Copy');

    useEffect(() => {
        if (isOpen) {
            setCopyText('Copy');
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const code = getCodeSnippet(selectedLang, query);
    const highlightedCode = highlightCode(code);

    const handleCopy = () => {
        navigator.clipboard.writeText(code);
        setCopyText('Copied!');
        setTimeout(() => setCopyText('Copy'), 2000);
    };

    return (
        <div className="fixed inset-0 bg-gray-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-white border border-gray-300 rounded-lg shadow-2xl w-full max-w-3xl flex flex-col h-[80vh] animate-fade-in-up" onClick={e => e.stopPropagation()}>
                <div className="p-4 border-b border-gray-300 flex-shrink-0">
                    <h2 className="text-lg font-bold text-gray-900">Generate API Code</h2>
                    <p className="text-sm text-gray-500 mt-1">Copy and paste this code into your application to run this query programmatically.</p>
                </div>

                <div className="flex-grow flex overflow-hidden">
                    <div className="w-48 bg-gray-100 p-2 border-r border-gray-300 overflow-y-auto">
                        <nav className="flex flex-col space-y-1">
                            {LANGUAGES.map(lang => (
                                <button
                                    key={lang.id}
                                    onClick={() => setSelectedLang(lang.id)}
                                    className={`w-full text-left px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${selectedLang === lang.id ? 'bg-primary-blue text-white' : 'text-gray-700 hover:bg-gray-200'}`}
                                >
                                    {lang.name}
                                </button>
                            ))}
                        </nav>
                    </div>

                    <div className="flex-grow relative bg-gray-900">
                        <button
                            onClick={handleCopy}
                            className="absolute top-3 right-3 bg-gray-700 text-gray-200 px-3 py-1 rounded-md text-xs font-semibold hover:bg-gray-600 transition-colors flex items-center gap-1.5 z-10"
                        >
                            {copyText === 'Copied!' ? <CheckIcon className="h-4 w-4 text-green-400" /> : null}
                            {copyText}
                        </button>
                        <pre className="h-full overflow-auto p-4 text-sm font-mono">
                            <code dangerouslySetInnerHTML={{ __html: highlightedCode }} />
                        </pre>
                    </div>
                </div>

                <div className="p-3 bg-gray-50 rounded-b-lg flex justify-end items-center gap-3 border-t border-gray-300 flex-shrink-0">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-semibold text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-md transition-colors">
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ApiCodeGeneratorDialog;