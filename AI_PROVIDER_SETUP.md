# AI Provider Setup

Galaxy Design Studio supports request-scoped API keys for OpenAI, Google Gemini, and Anthropic.

## Setup
1. Open Galaxy Design Studio in the app.
2. Select your provider and model.
3. Paste your own API key into the password field.
4. Describe the theme you want and generate.

The key is held only in the active screen's React state. It is not written to localStorage, project exports, or GitHub. The key is sent over HTTPS to the app's backend endpoint, which forwards the request to the selected provider. Clear the field when finished or leave the screen to discard it.

## Provider billing
API calls are billed by the selected provider under the account associated with the key. A ChatGPT subscription does not include OpenAI API credits.

## Backend notes
- Endpoint: POST /api/ai/customize
- Providers: OpenAI Chat Completions, Gemini generateContent, Anthropic Messages
- Request limits: 12 requests per 15 minutes per client IP
- Prompt limit: 8,000 characters
- Provider keys are not persisted by this application.

For production, keep the app served over HTTPS and configure ALLOWED_ORIGINS / APP_URL to restrict browser origins. Render free services may sleep while idle; provider availability and app-host availability are separate concerns.
