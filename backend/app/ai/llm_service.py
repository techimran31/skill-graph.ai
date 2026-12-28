"""Thin LLM client.

Works with any OpenAI-compatible chat-completions endpoint. When no API key is
configured the caller should fall back to deterministic templated text so the
product stays fully functional offline.
"""

import json

import httpx

from app.config import settings


class LLMService:
    @property
    def enabled(self) -> bool:
        return bool(settings.llm_api_key)

    async def chat(self, system: str, user: str, temperature: float = 0.4) -> str | None:
        if not self.enabled:
            return None
        payload = {
            "model": settings.llm_model,
            "temperature": temperature,
            "messages": [
                {"role": "system", "content": system},
                {"role": "user", "content": user},
            ],
        }
        try:
            async with httpx.AsyncClient(timeout=45) as client:
                res = await client.post(
                    f"{settings.llm_base_url.rstrip('/')}/chat/completions",
                    headers={"Authorization": f"Bearer {settings.llm_api_key}"},
                    json=payload,
                )
                res.raise_for_status()
                return res.json()["choices"][0]["message"]["content"]
        except (httpx.HTTPError, KeyError, json.JSONDecodeError):
            return None


llm_service = LLMService()
