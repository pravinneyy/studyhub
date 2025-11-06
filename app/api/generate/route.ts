import { NextResponse } from 'next/server';

// This function handles POST requests to /api/generate
export async function POST(req: Request) {
  try {
    // 1. Get the user's prompt from the request body
    const { userQuery, systemPrompt } = await req.json();

    // 2. Get the Gemini API key from environment variables
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not set in environment variables.");
    }

    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;

    // 3. Construct the payload for the Gemini API
    const payload = {
      contents: [{ parts: [{ text: userQuery }] }],
      systemInstruction: {
        parts: [{ text: systemPrompt }]
      },
    };

    // 4. Make the API call to Gemini
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error("Gemini API request failed:", errorBody);
      throw new Error(`API request failed with status ${response.status}`);
    }

    const result = await response.json();
    const candidate = result.candidates?.[0];

    // 5. Extract and send back the AI's response text
    if (candidate && candidate.content?.parts?.[0]?.text) {
      const aiResponse = candidate.content.parts[0].text;
      return NextResponse.json({ text: aiResponse });
    } else {
      throw new Error("Invalid response structure from API.");
    }

  } catch (error) {
    // 6. Handle any errors
    console.error("Error in /api/generate route:", error);
    let errorMessage = "An unknown error occurred.";
    if (error instanceof Error) {
      errorMessage = error.message;
    }
    
    // Send a 500 Internal Server Error response
    return new NextResponse(
      JSON.stringify({ error: "Failed to get AI response.", details: errorMessage }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}