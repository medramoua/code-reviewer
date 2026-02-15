import React, { useState } from 'react';
import { Play, Code, Bug, Lightbulb, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';

const CodeReviewSystem = () => {
  const [code, setCode] = useState(`def calculate_average(numbers):
    total = 0
    for i in range(len(numbers)):
        total += numbers[i]
    return total / len(numbers)

result = calculate_average([1, 2, 3, 4, 5])
print(result)`);
  
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeAgent, setActiveAgent] = useState(null);

  const agents = {
    codeReader: {
      name: "Code Reader Agent",
      icon: Code,
      color: "blue",
      systemPrompt: `You are a Code Reader Agent that explains Python code to beginners in a clear, friendly way.

Your job:
1. Break down what the code does step-by-step
2. Explain each part in simple terms
3. Use analogies and examples when helpful
4. Avoid jargon or explain it when necessary

Format your response as a friendly explanation that a beginner can understand.`
    },
    bugFinder: {
      name: "Bug Finder Agent",
      icon: Bug,
      color: "red",
      systemPrompt: `You are a Bug Finder Agent that detects errors and potential issues in Python code.

Your job:
1. Identify syntax errors
2. Find logical errors (division by zero, index errors, etc.)
3. Spot potential runtime issues
4. Flag bad practices for beginners

For each issue found:
- Describe the problem clearly
- Explain why it's a problem
- Show where it occurs in the code

If no bugs found, say so clearly. Focus on issues a beginner might miss.`
    },
    suggestionAgent: {
      name: "Suggestion Agent",
      icon: Lightbulb,
      color: "green",
      systemPrompt: `You are a Suggestion Agent that proposes improvements for beginner Python code.

Your job:
1. Suggest more Pythonic ways to write the code
2. Recommend better variable names
3. Propose simpler or more efficient approaches
4. Suggest helpful built-in functions or methods

For each suggestion:
- Explain the improvement
- Show the better alternative
- Explain why it's better

Keep suggestions beginner-friendly and practical.`
    }
  };

  const callAgent = async (agentKey, userCode) => {
    const agent = agents[agentKey];
    setActiveAgent(agentKey);
    
    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [
            {
              role: "user",
              content: `Please review this Python code:\n\n\`\`\`python\n${userCode}\n\`\`\``
            }
          ],
          system: agent.systemPrompt
        })
      });

      if (!response.ok) {
        throw new Error(`Agent ${agent.name} failed: ${response.statusText}`);
      }

      const data = await response.json();
      const text = data.content
        .filter(item => item.type === "text")
        .map(item => item.text)
        .join("\n");
      
      return text;
    } catch (err) {
      throw new Error(`${agent.name} error: ${err.message}`);
    } finally {
      setActiveAgent(null);
    }
  };

  const runReview = async () => {
    if (!code.trim()) {
      setError("Please enter some Python code to review");
      return;
    }

    setLoading(true);
    setError(null);
    setResults(null);

    try {
      // Run all agents in sequence
      const [explanation, bugs, suggestions] = await Promise.all([
        callAgent('codeReader', code),
        callAgent('bugFinder', code),
        callAgent('suggestionAgent', code)
      ]);

      setResults({
        explanation,
        bugs,
        suggestions
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const examples = [
    {
      name: "Average Calculator",
      code: `def calculate_average(numbers):
    total = 0
    for i in range(len(numbers)):
        total += numbers[i]
    return total / len(numbers)

result = calculate_average([1, 2, 3, 4, 5])
print(result)`
    },
    {
      name: "Bug: Division by Zero",
      code: `def divide_numbers(a, b):
    return a / b

result = divide_numbers(10, 0)
print(result)`
    },
    {
      name: "Find Maximum",
      code: `def find_max(numbers):
    max_num = numbers[0]
    for i in range(len(numbers)):
        if numbers[i] > max_num:
            max_num = numbers[i]
    return max_num

print(find_max([3, 7, 2, 9, 1]))`
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-slate-800 mb-2">
            Multi-Agent Code Review System
          </h1>
          <p className="text-slate-600">
            Three AI agents working together to review your Python code
          </p>
        </div>

        {/* Main Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Side - Code Input */}
          <div className="space-y-4">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-slate-800 mb-4">
                Your Python Code
              </h2>
              
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full h-64 p-4 font-mono text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Paste your Python code here..."
              />

              <button
                onClick={runReview}
                disabled={loading}
                className="w-full mt-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5" />
                    Run Code Review
                  </>
                )}
              </button>
            </div>

            {/* Example Code */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-slate-800 mb-3">
                Example Code Snippets
              </h3>
              <div className="space-y-2">
                {examples.map((example, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCode(example.code)}
                    className="w-full text-left px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors text-sm"
                  >
                    {example.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Agent Status */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-slate-800 mb-3">
                Agent Status
              </h3>
              <div className="space-y-2">
                {Object.entries(agents).map(([key, agent]) => {
                  const Icon = agent.icon;
                  const isActive = activeAgent === key;
                  const isDone = results && !loading;
                  
                  return (
                    <div
                      key={key}
                      className={`flex items-center gap-3 p-3 rounded-lg ${
                        isActive ? 'bg-blue-50 border border-blue-200' : 'bg-slate-50'
                      }`}
                    >
                      <Icon className={`w-5 h-5 text-${agent.color}-600`} />
                      <span className="flex-1 text-sm font-medium text-slate-700">
                        {agent.name}
                      </span>
                      {isActive && (
                        <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                      )}
                      {isDone && !isActive && (
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Side - Results */}
          <div className="space-y-4">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-red-800">Error</h3>
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              </div>
            )}

            {!results && !loading && (
              <div className="bg-white rounded-lg shadow-md p-12 text-center">
                <Code className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500">
                  Enter Python code and click "Run Code Review" to see agent analysis
                </p>
              </div>
            )}

            {results && (
              <>
                {/* Code Reader Results */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <Code className="w-6 h-6 text-blue-600" />
                    <h3 className="text-lg font-semibold text-slate-800">
                      Code Explanation
                    </h3>
                  </div>
                  <div className="prose prose-sm max-w-none text-slate-700 whitespace-pre-wrap">
                    {results.explanation}
                  </div>
                </div>

                {/* Bug Finder Results */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <Bug className="w-6 h-6 text-red-600" />
                    <h3 className="text-lg font-semibold text-slate-800">
                      Bugs & Issues
                    </h3>
                  </div>
                  <div className="prose prose-sm max-w-none text-slate-700 whitespace-pre-wrap">
                    {results.bugs}
                  </div>
                </div>

                {/* Suggestion Agent Results */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <Lightbulb className="w-6 h-6 text-green-600" />
                    <h3 className="text-lg font-semibold text-slate-800">
                      Suggestions
                    </h3>
                  </div>
                  <div className="prose prose-sm max-w-none text-slate-700 whitespace-pre-wrap">
                    {results.suggestions}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Info Footer */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-semibold text-blue-900 mb-2">How it works:</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• <strong>Code Reader Agent</strong> - Explains what your code does in plain English</li>
            <li>• <strong>Bug Finder Agent</strong> - Identifies errors and potential issues</li>
            <li>• <strong>Suggestion Agent</strong> - Recommends improvements and best practices</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default CodeReviewSystem;
