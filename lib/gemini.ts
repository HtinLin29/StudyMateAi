const GEMINI_MODELS = [
  "gemini-3.5-flash",
  "gemini-3.1-flash-lite",
  "gemini-3-flash-preview",
] as const;

const MAX_RETRIES_PER_MODEL = 3;
const RETRY_BASE_MS = 800;

export type GenerateTextOptions = {
  jsonMode?: boolean;
};

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function endpointFor(model: string) {
  return `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
}

function isRetryableStatus(status: number) {
  return status === 429 || status === 503;
}

async function callGemini(
  apiKey: string,
  model: string,
  prompt: string,
  options: GenerateTextOptions = {}
): Promise<string> {
  const body: Record<string, unknown> = {
    contents: [
      {
        parts: [{ text: prompt }],
      },
    ],
  };

  if (options.jsonMode) {
    body.generationConfig = {
      responseMimeType: "application/json",
    };
  }

  const response = await fetch(`${endpointFor(model)}?key=${apiKey}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => "");
    const error = new Error(
      `Gemini API request failed (${response.status}): ${
        errorBody || response.statusText
      }`
    ) as Error & { status?: number };
    error.status = response.status;
    throw error;
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts
    ?.map((part: { text?: string }) => part.text ?? "")
    .join("")
    .trim();

  if (!text) {
    throw new Error("Gemini returned an empty response.");
  }

  return text;
}

export async function generateText(
  prompt: string,
  options: GenerateTextOptions = {}
): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured on the server.");
  }

  let lastError: Error | null = null;

  for (const model of GEMINI_MODELS) {
    for (let attempt = 1; attempt <= MAX_RETRIES_PER_MODEL; attempt++) {
      try {
        return await callGemini(apiKey, model, prompt, options);
      } catch (error) {
        const err =
          error instanceof Error
            ? error
            : new Error("Unexpected error while calling Gemini.");
        lastError = err;

        const status = (err as Error & { status?: number }).status;
        if (
          status &&
          isRetryableStatus(status) &&
          attempt < MAX_RETRIES_PER_MODEL
        ) {
          await sleep(RETRY_BASE_MS * attempt);
          continue;
        }

        if (status === 404 || isRetryableStatus(status ?? 0)) {
          break;
        }

        throw err;
      }
    }
  }

  throw (
    lastError ??
    new Error(
      "Gemini is temporarily unavailable due to high demand. Please try again in a moment."
    )
  );
}
