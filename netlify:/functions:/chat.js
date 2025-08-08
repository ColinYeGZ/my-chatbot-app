// /netlify/functions/chat.js

/**
 * This is the serverless function that acts as a proxy.
 * It receives the chat history from the frontend, calls the 
 * Google Gemini API with a secret key, and streams the response back.
 */
exports.handler = async function(event) {
  // We only accept POST requests
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    // Get the chat history from the request body sent by the frontend
    const { history } = JSON.parse(event.body);
    
    // Get the secret API key from Netlify's environment variables
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      throw new Error('API key is not set in environment variables.');
    }
    
    if (!history) {
        return { statusCode: 400, body: 'Bad Request: history is required.' };
    }

    // The URL for the Google Gemini API
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;

    const payload = {
      contents: history
    };

    // Make the request to the Google API
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorBody = await response.json();
      console.error('Google API Error:', errorBody);
      return {
        statusCode: response.status,
        body: JSON.stringify({ error: `Google API Error: ${errorBody.error.message}` })
      };
    }

    const data = await response.json();

    // Send the successful response back to the frontend
    return {
      statusCode: 200,
      body: JSON.stringify(data),
    };

  } catch (error) {
    console.error('Error in serverless function:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message }),
    };
  }
};
