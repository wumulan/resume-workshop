import { NextRequest } from "next/server";
import { LLMClient, Config, HeaderUtils } from "coze-coding-dev-sdk";
import { ResumeData, ResumeSection } from "@/types/resume";

const SYSTEM_PROMPT = `你是一位资深简历优化专家。你的任务是帮助用户优化简历内容，使其更加专业、有力和吸引人。

优化原则：
1. 使用强有力的动作动词开头（如：主导、设计、实现、优化、推动）
2. 尽量量化成果（如：提升30%、覆盖90%、节省2周）
3. 突出业务影响和技术深度
4. 语言精练，避免空洞描述
5. 保持内容真实，不做虚假夸大

你必须返回严格的JSON格式数据，不要包含任何其他文字。返回的JSON中只包含需要更新的字段。

对于不同section的优化策略：
- basicInfo: 优化summary字段，使其更加凝练有力，突出核心竞争力
- education: 优化每条education的description，补充可量化的成就
- workExperience: 优化每条workExperience的description，转为要点式描述，突出业绩
- projects: 优化每条project的highlights，提炼核心亮点；优化description
- skills: 根据简历整体内容推荐更完整的技能列表

返回格式示例（根据section不同而不同，只返回需要更新的字段，不要包含type和data包装）：
{"basicInfo":{"summary":"优化后的简介..."}}
{"workExperience":[{"id":"xxx","company":"...","position":"...","startDate":"...","endDate":"...","description":"优化后的描述..."}]}
{"skills":["JavaScript","TypeScript","React",...]}

重要：返回的JSON必须在一行内，不要换行。只返回JSON，不要有其他内容。不要用markdown代码块包裹。`;

function buildUserPrompt(section: ResumeSection, data: ResumeData): string {
  switch (section) {
    case "basicInfo":
      return `请优化以下简历的基本信息部分，特别是个人简介（summary）。要求简洁有力，3-4句话突出核心竞争力。\n\n当前数据：${JSON.stringify(data.basicInfo)}`;
    case "education":
      return `请优化以下教育经历，使描述更加充实，补充可量化的成就（如GPA、排名、奖项等）。\n\n当前数据：${JSON.stringify(data.education)}`;
    case "workExperience":
      return `请优化以下工作经历，将描述转为要点式，使用动作动词开头，量化业绩成果。每条工作经历描述用换行符分隔要点。\n\n当前数据：${JSON.stringify(data.workExperience)}`;
    case "projects":
      return `请优化以下项目经历，提炼和优化项目亮点（highlights），使每条亮点更加有力、具体、可量化。同时优化项目描述。\n\n当前数据：${JSON.stringify(data.projects)}`;
    case "skills":
      return `请根据以下简历整体内容，推荐更完整的技能列表。保留用户已有的技能，补充相关技术栈。\n\n当前技能：${JSON.stringify(data.skills)}\n其他信息：${JSON.stringify({ work: data.workExperience, projects: data.projects })}`;
    default:
      return `请优化以下简历数据：${JSON.stringify(data)}`;
  }
}

export async function POST(request: NextRequest) {
  try {
    const { section, data } = (await request.json()) as {
      section: ResumeSection;
      data: ResumeData;
    };

    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = new Config();
    const client = new LLMClient(config, customHeaders);

    const messages = [
      { role: "system" as const, content: SYSTEM_PROMPT },
      { role: "user" as const, content: buildUserPrompt(section, data) },
    ];

    const stream = client.stream(messages, {
      model: "doubao-seed-2-0-lite-260215",
      temperature: 0.7,
    });

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        let fullContent = "";
        try {
          for await (const chunk of stream) {
            if (chunk.content) {
              fullContent += chunk.content.toString();
            }
          }

          // Try to parse the accumulated content as JSON
          let parsed: Record<string, unknown>;
          try {
            // Extract JSON from the content (might have markdown code blocks)
            let jsonStr = fullContent.trim();
            const jsonMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/);
            if (jsonMatch) {
              jsonStr = jsonMatch[1].trim();
            }
            // Remove any leading/trailing non-JSON characters
            const firstBrace = jsonStr.indexOf("{");
            const lastBrace = jsonStr.lastIndexOf("}");
            if (firstBrace !== -1 && lastBrace !== -1) {
              jsonStr = jsonStr.substring(firstBrace, lastBrace + 1);
            }
            parsed = JSON.parse(jsonStr);

            // Unwrap if LLM returned {type, data} format by mistake
            if (
              parsed.type === "optimized" &&
              typeof parsed.data === "object" &&
              parsed.data !== null
            ) {
              parsed = parsed.data as Record<string, unknown>;
            }
          } catch {
            // If parsing fails, try to send the raw content for the client to handle
            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({ type: "raw", content: fullContent })}\n\n`
              )
            );
            controller.enqueue(encoder.encode("data: [DONE]\n\n"));
            controller.close();
            return;
          }

          // Send the optimized data - wrap the parsed section data with type marker
          const result = { type: "optimized", data: parsed };
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(result)}\n\n`)
          );
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "优化失败";
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ type: "error", message: errorMessage })}\n\n`)
          );
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
        }
        controller.close();
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "服务器错误";
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
