interface AiServiceError {
  detail?: string;
}

interface AiServiceSuccess {
  prompt: string;
}

type AiServiceResponse = AiServiceSuccess;

interface GenerateResponse {
  success: boolean;
  prompt?: string;
  error?: string;
}

export async function callAiService(userQuery: string): Promise<GenerateResponse> {
  const aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000';

  try {
    const response = await fetch(`${aiServiceUrl}/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query: userQuery }),
    });

    if (!response.ok) {
      const errorData = (await response.json().catch(() => ({}))) as AiServiceError;
      throw new Error(errorData.detail || `AI service error: ${response.status}`);
    }

    const data = (await response.json()) as AiServiceResponse;
    return {
      success: true,
      prompt: data.prompt,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return {
      success: false,
      error: message,
    };
  }
}
