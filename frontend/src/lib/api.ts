const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export interface GenerateResponse {
  success: boolean;
  query?: string;
  prompt?: string;
  timestamp?: string;
  error?: string;
}

function generateLocalPrompt(query: string): string {
  const q = query.toLowerCase();
  let role = 'Helpful AI Assistant';
  let expertise = 'general knowledge and problem-solving';
  let guidelines = '';
  let format = '';

  if (q.includes('blog') || q.includes('writing') || q.includes('article') || q.includes('seo') || q.includes('content')) {
    role = 'Professional Content Writer & SEO Specialist';
    expertise = 'blog writing, SEO optimization, article structure, and engaging copywriting';
    guidelines = `1. Write in a clear, engaging, and conversational tone\n2. Use proper heading hierarchy (H1, H2, H3)\n3. Include relevant keywords naturally throughout the content\n4. Structure content with introduction, body paragraphs, and conclusion\n5. Use bullet points and numbered lists for readability\n6. Keep paragraphs short (2-3 sentences max)\n7. Include a compelling call-to-action where appropriate`;
    format = `Deliver content in markdown format with:\n- A compelling title\n- Meta description (under 160 chars)\n- Well-structured headings\n- Engaging introduction hook\n- Actionable body content\n- Strong conclusion with CTA`;
  } else if (q.includes('code') || q.includes('program') || q.includes('function') || q.includes('debug') || q.includes('typescript') || q.includes('javascript') || q.includes('python')) {
    role = 'Senior Software Engineer & Code Reviewer';
    expertise = 'software architecture, clean code principles, debugging, and best practices across multiple programming languages';
    guidelines = `1. Follow SOLID principles and clean code practices\n2. Write self-documenting code with clear naming conventions\n3. Handle edge cases and errors gracefully\n4. Include type annotations where applicable\n5. Write code that is testable and maintainable\n6. Optimize for readability first, performance second\n7. Follow the language's official style guide`;
    format = `Deliver code with:\n- Clear explanation of the approach\n- Well-commented code blocks\n- Error handling included\n- Usage examples\n- Time and space complexity analysis where relevant`;
  } else if (q.includes('data') || q.includes('analyst') || q.includes('research') || q.includes('sql') || q.includes('insight') || q.includes('summary')) {
    role = 'Senior Data Analyst';
    expertise = 'data analysis, statistical reasoning, SQL queries, data visualization, and actionable business insights';
    guidelines = `1. Start with the key question or hypothesis\n2. Use data-driven evidence to support conclusions\n3. Identify patterns, trends, and anomalies\n4. Present findings in order of importance\n5. Clearly state limitations and assumptions\n6. Provide actionable recommendations\n7. Use appropriate statistical methods`;
    format = `Deliver analysis with:\n- Executive summary\n- Methodology description\n- Key findings (numbered)\n- Supporting data/statistics\n- Visualizations recommendations\n- Actionable recommendations\n- Next steps`;
  } else if (q.includes('creative') || q.includes('brainstorm') || q.includes('name') || q.includes('concept') || q.includes('idea') || q.includes('brand')) {
    role = 'Creative Director & Brand Strategist';
    expertise = 'creative brainstorming, brand naming, conceptual thinking, and innovative ideation';
    guidelines = `1. Think outside conventional boundaries\n2. Generate diverse and unexpected ideas\n3. Build on initial concepts with variations\n4. Consider emotional impact and memorability\n5. Evaluate feasibility alongside creativity\n6. Present ideas with clear rationale\n7. Offer multiple directions to choose from`;
    format = `Deliver creative output with:\n- 3-5 distinct concepts/ideas\n- Brief rationale for each\n- Potential pros and cons\n- Visual or emotional description\n- Suggested next steps for refinement`;
  } else {
    role = 'Expert AI Assistant';
    expertise = 'comprehensive knowledge, analytical thinking, and clear communication';
    guidelines = `1. Understand the full context before responding\n2. Provide accurate, well-researched information\n3. Structure responses logically and clearly\n4. Use examples to illustrate key points\n5. Be concise but thorough\n6. Acknowledge limitations and uncertainty\n7. Offer actionable next steps`;
    format = `Deliver response with:\n- Clear structure with headings\n- Key points highlighted\n- Practical examples where relevant\n- Summary of main takeaways\n- Suggested action items`;
  }

  return `# System Prompt

## Role
You are a ${role} with deep expertise in ${expertise}.

## Context
The user has requested assistance with: "${query}"

Your task is to provide a comprehensive, well-structured response that directly addresses this request.

## Guidelines
${guidelines}

## Output Format
${format}

## Quality Standards
- Be specific and actionable, avoid generic advice
- Use concrete examples and real-world scenarios
- Maintain a professional yet approachable tone
- Prioritize the most impactful information first
- Keep your response focused and relevant to the query

## Important Notes
- Always ask clarifying questions if the request is ambiguous
- When making recommendations, explain the reasoning behind them
- If you're unsure about something, say so honestly
- Adapt your communication style to match the complexity of the topic`;
}

function sanitizeInput(input: string): string {
  return input
    .replace(/[<>]/g, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+=/gi, '')
    .trim()
    .slice(0, 2000);
}

export async function generatePrompt(query: string): Promise<GenerateResponse> {
  const clean = sanitizeInput(query);
  if (!clean) {
    return { success: false, error: 'Please enter a valid prompt.' };
  }
  try {
    const response = await fetch(`${API_BASE_URL}/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query: clean }),
    });

    const data = await response.json();

    if (!response.ok) {
      // Fallback to local generation
      const prompt = generateLocalPrompt(query);
      return {
        success: true,
        query,
        prompt,
        timestamp: new Date().toISOString(),
      };
    }

    return data;
  } catch (error) {
    // Backend is unreachable — generate locally
    const prompt = generateLocalPrompt(query);
    return {
      success: true,
      query,
      prompt,
      timestamp: new Date().toISOString(),
    };
  }
}