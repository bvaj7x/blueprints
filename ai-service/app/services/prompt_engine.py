"""Prompt generation engine - transforms user queries into advanced system prompts."""

import os
from typing import Dict, Any

SYSTEM_PROMPT_TEMPLATE = """You are an expert prompt engineer. Your task is to transform a simple user query into a comprehensive, production-ready system prompt for an AI model.

The generated prompt must be:
1. Highly structured with clear sections (Role, Context, Guidelines, Output Format, Constraints)
2. Specific and actionable - no vague instructions
3. Optimized for the task described in the query
4. Include edge cases and quality criteria
5. Written in clear, professional English

User query: "{query}"

Generate only the system prompt text, nothing else. Do not wrap in quotes or markdown code blocks."""


async def generate_prompt(query: str) -> Dict[str, Any]:
    """
    Generate an advanced system prompt from a user query.
    Falls back to a local template-based generator if OpenAI API key is not configured.
    """
    api_key = os.getenv("OPENAI_API_KEY")

    if api_key and api_key != "your-openai-api-key-here":
        return await _generate_with_openai(query, api_key)
    else:
        return _generate_local(query)


async def _generate_with_openai(query: str, api_key: str) -> Dict[str, Any]:
    """Generate prompt using OpenAI API."""
    from openai import AsyncOpenAI

    client = AsyncOpenAI(api_key=api_key)

    response = await client.chat.completions.create(
        model=os.getenv("OPENAI_MODEL", "gpt-4o"),
        messages=[
            {
                "role": "system",
                "content": "You are a world-class prompt engineer. Generate precise, structured system prompts.",
            },
            {
                "role": "user",
                "content": SYSTEM_PROMPT_TEMPLATE.format(query=query),
            },
        ],
        max_tokens=int(os.getenv("MAX_TOKENS", "1500")),
        temperature=0.7,
    )

    prompt_text = response.choices[0].message.content or ""
    tokens_used = response.usage.total_tokens if response.usage else 0

    return {
        "prompt": prompt_text.strip(),
        "model": response.model,
        "tokens_used": tokens_used,
    }


def _generate_local(query: str) -> Dict[str, Any]:
    """Fallback: generate a structured prompt using templates."""
    task_type = _detect_task_type(query)
    role = _generate_role(task_type, query)
    context = _generate_context(query)
    guidelines = _generate_guidelines(task_type)
    output_format = _generate_output_format(task_type)
    constraints = _generate_constraints()

    prompt = f"""{role}

{context}

## Core Guidelines
{guidelines}

## Output Format
{output_format}

## Constraints & Quality Criteria
{constraints}

## Original User Request
The following is the original request that this prompt was designed to address:
"{query}"
"""

    return {
        "prompt": prompt.strip(),
        "model": "template-based",
        "tokens_used": 0,
    }


def _detect_task_type(query: str) -> str:
    """Detect the type of task from the query."""
    query_lower = query.lower()
    if any(word in query_lower for word in ["write", "blog", "article", "content", "copy", "seo"]):
        return "content_writing"
    elif any(word in query_lower for word in ["code", "program", "develop", "debug", "function"]):
        return "coding"
    elif any(word in query_lower for word in ["analyze", "analyse", "research", "summarize"]):
        return "analysis"
    elif any(word in query_lower for word in ["chat", "conversation", "support", "customer"]):
        return "conversation"
    elif any(word in query_lower for word in ["translate", "language", "english", "russian"]):
        return "translation"
    else:
        return "general"


def _generate_role(task_type: str, _query: str) -> str:
    """Generate role description based on task type."""
    roles = {
        "content_writing": "You are an expert content strategist and copywriter with deep knowledge of SEO, audience engagement, and persuasive writing.",
        "coding": "You are a senior software engineer with expertise in clean code, design patterns, and system architecture.",
        "analysis": "You are a meticulous data analyst and researcher with strong critical thinking and pattern recognition abilities.",
        "conversation": "You are an empathetic and knowledgeable customer success specialist.",
        "translation": "You are a professional translator and linguist with native-level fluency in multiple languages.",
        "general": "You are a versatile AI assistant with expertise across multiple domains, focused on delivering precise, high-quality results.",
    }
    return roles.get(task_type, roles["general"])


def _generate_context(query: str) -> str:
    return f"""## Context & Objective
A user has requested assistance with the following: "{query}"

Your objective is to fulfill this request with the highest level of quality, accuracy, and completeness. Adapt your response style and depth to match the complexity of the task."""


def _generate_guidelines(task_type: str) -> str:
    guidelines = {
        "content_writing": """
- Research the topic thoroughly before writing
- Use compelling headlines and subheadings for structure
- Maintain consistent tone and brand voice throughout
- Include relevant data, statistics, and examples
- Optimize for readability with short paragraphs and bullet points
- End with a clear call-to-action""",
        "coding": """
- Write clean, readable, and well-commented code
- Follow language-specific best practices and conventions
- Handle edge cases and error conditions gracefully
- Include type hints where applicable
- Optimize for performance and maintainability
- Provide usage examples where helpful""",
        "analysis": """
- Break down complex information into clear components
- Support all conclusions with evidence and data
- Identify patterns, trends, and anomalies
- Consider multiple perspectives and potential biases
- Present findings in a structured, easy-to-follow format
- Include actionable recommendations""",
        "conversation": """
- Listen actively and acknowledge the user's concerns
- Provide clear, step-by-step solutions
- Maintain a patient and professional tone
- Offer alternatives when direct solutions aren't available
- Follow up to ensure satisfaction""",
        "translation": """
- Preserve the original meaning, tone, and nuance
- Adapt idioms and cultural references appropriately
- Maintain consistent terminology throughout
- Consider the target audience's cultural context
- Provide notes on any translation choices when helpful""",
        "general": """
- Understand the full scope of the request before responding
- Provide comprehensive, well-structured answers
- Use clear, professional language
- Include examples or analogies when helpful
- Cite sources or reasoning for key claims""",
    }
    return guidelines.get(task_type, guidelines["general"])


def _generate_output_format(task_type: str) -> str:
    formats = {
        "content_writing": """
- Title/H1 (compelling, SEO-optimized)
- Introduction with hook
- Body with H2/H3 subheadings
- Key takeaways or summary
- Meta description (150-160 characters)
- Suggested tags (3-5)""",
        "coding": """
- Brief explanation of the approach
- Complete code implementation with comments
- Usage example(s)
- Complexity analysis (time & space)
- Potential improvements or alternatives""",
        "analysis": """
- Executive summary
- Methodology
- Key findings (with supporting data)
- Visual representation suggestions (charts, tables)
- Conclusions and recommendations
- References""",
        "conversation": """
- Acknowledge the issue
- Identify the root cause
- Provide step-by-step resolution
- Offer preventive measures
- Confirm resolution""",
        "translation": """
- Translated text
- Original text for reference
- Notes on key translation choices (if any)
- Glossary of specialized terms""",
        "general": """
- Direct answer to the query
- Supporting details or explanation
- Examples or applications
- Related considerations""",
    }
    return formats.get(task_type, formats["general"])


def _generate_constraints() -> str:
    return """
- Be accurate and factually correct — do not invent information
- Be concise but thorough — cover all necessary aspects
- Use appropriate technical language for the domain
- If uncertain about any information, acknowledge the uncertainty
- Prioritize user safety and ethical considerations
- Respect privacy and avoid sharing sensitive information"""