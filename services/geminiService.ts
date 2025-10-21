import { GoogleGenAI, Type } from "@google/genai";
import type { Scorecard, ScorecardReview, FinancialData, ComprehensiveFinancialAnalysis, KPI, FinancialHealthReview, SuggestedKPI } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // In a real app, you might want to handle this more gracefully.
  // For this context, we assume the key is always present.
  console.warn("API_KEY environment variable not set. Gemini API calls will fail.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

export const generateHiringCriteria = async (roleTitle: string): Promise<string[]> => {
  if (!API_KEY) return ["API Key not configured."];
  try {
    const prompt = `As an expert HR consultant specializing in the Ugandan job market, suggest 5-7 key hiring criteria (competencies) for a "${roleTitle}". Focus on practical skills and cultural attributes vital for success. Examples could include 'integrity', 'adaptability', 'resourcefulness', 'navigating bureaucracy', or 'strong local network'. Return the response as a simple JSON array of strings.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING,
            description: "A single key hiring competency."
          }
        },
      },
    });
    
    const jsonStr = response.text.trim();
    const criteria = JSON.parse(jsonStr);
    return Array.isArray(criteria) ? criteria : [];
  } catch (error) {
    console.error("Error generating hiring criteria:", error);
    return ["Failed to generate criteria. Please try again."];
  }
};

export const generatePrioritiesQuestions = async (businessContext: string): Promise<string[]> => {
  if (!API_KEY) return ["API Key not configured. Please set the API_KEY environment variable."];
  try {
    const prompt = `Based on the leadership principles of "Power Score" by Geoff Smart and the financial discipline principles from "Simple Numbers, Straight Talk, Big Profits!" by Greg Crabtree, generate 5 insightful, thought-provoking questions to help a leader in Uganda define their top priorities. The business context is: "${businessContext}". Questions should be practical and consider local market dynamics, talent pool, and financial viability (like profitability and cash flow). Return the response as a simple JSON array of strings.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING,
            description: "A single insightful question for a Ugandan leader."
          }
        },
      },
    });
    
    const jsonStr = response.text.trim();
    const questions = JSON.parse(jsonStr);
    return Array.isArray(questions) ? questions : [];
  } catch (error) {
    console.error("Error generating priorities questions:", error);
    return ["Failed to generate questions. Please check the console for more details."];
  }
};

export const generateInterviewQuestions = async (role: string, competencies: string[], feedback?: string): Promise<string> => {
    if (!API_KEY) return "API Key not configured.";
    if (competencies.length === 0) return "Please add at least one competency.";
    try {
        let prompt = `You are an expert HR consultant specializing in Geoff Smart's "Who: The A Method for Hiring". A company in Uganda is hiring for a "${role}". The key competencies are: ${competencies.join(', ')}.
        
For each competency, generate 2-3 behavioral interview questions. The questions should be structured to uncover past performance and fit within a Ugandan business context.`;

        if (feedback) {
            prompt += `\n\nCRITICAL: Refine the questions based on the following instruction: "${feedback}". Generate a new set of questions incorporating this feedback.`;
        }

        prompt += `\n\nFormat the output as clean markdown, with each competency as a heading, and questions as a numbered list.`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        return response.text || '';
    } catch (error) {
        console.error("Error generating interview questions:", error);
        return "An error occurred while generating interview questions.";
    }
};

export const getCoachingTip = async (section: 'mission' | 'outcomes' | 'competencies', roleTitle: string, existingItems: string[]): Promise<string> => {
    if (!API_KEY) return "API Key not configured.";
    
    let prompt = `You are an expert HR coach specializing in Geoff Smart's "Who" method. A leader in Uganda is creating a scorecard for the role of "${roleTitle}". `;

    switch(section) {
        case 'mission':
            prompt += `Provide a short, actionable tip (2-3 sentences) on how to write a compelling 'Mission' for this role. The tip should be relevant to the Ugandan business context and explain why it's important.`;
            break;
        case 'outcomes':
            prompt += `Provide a short, actionable tip (2-3 sentences) for defining 'Measurable Outcomes'. The tip should emphasize financially meaningful and quantifiable results (like improving gross margin, reducing customer acquisition cost, or increasing labor efficiency) that are ambitious but achievable in the Ugandan context. Give one strong example outcome for the "${roleTitle}" role that ties directly to profitability.`;
            break;
        case 'competencies':
            prompt += `Provide a short, actionable tip (2-3 sentences) for selecting 'Required Competencies'. Suggest 1-2 examples of competencies that are particularly valuable in the Ugandan market, explaining why.`;
            if (existingItems.length > 0) {
                prompt += ` The user has already listed: ${existingItems.join(', ')}. Your suggestions should complement these.`
            }
            break;
        default:
            return "Invalid section provided for coaching tip.";
    }

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text || '';
    } catch (error) {
        console.error("Error generating coaching tip:", error);
        return "An error occurred while generating a coaching tip.";
    }
};

export const reviewScorecard = async (roleTitle: string, scorecard: Scorecard): Promise<ScorecardReview> => {
  if (!API_KEY) {
    return {
      missionFeedback: "API Key not configured.",
      outcomesFeedback: "",
      competenciesFeedback: "",
    };
  }

  try {
    const prompt = `As a top-tier HR consultant specializing in the Ugandan job market and Geoff Smart's "Who" methodology, please review the following scorecard for a "${roleTitle}" position. Provide concise, actionable feedback for each section.

**Scorecard Details:**
- **Mission:** ${scorecard.mission}
- **Outcomes:** ${scorecard.outcomes.join(', ')}
- **Competencies:** ${scorecard.competencies.join(', ')}

**Review Criteria:**
1.  **Mission Feedback:** Is it clear, inspiring, and relevant for a professional in Uganda? Suggest a more powerful phrasing if needed.
2.  **Outcomes Feedback:** Are they measurable (SMART)? Are they ambitious yet realistic for the Ugandan context? Suggest improvements to make them more results-oriented.
3.  **Competencies Feedback:** Are these the most critical competencies for this role in Uganda? Are they specific and easy to assess in an interview? Suggest any missing competencies or ways to refine existing ones.

Return the feedback as a JSON object.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            missionFeedback: {
              type: Type.STRING,
              description: "Actionable feedback on the mission statement."
            },
            outcomesFeedback: {
              type: Type.STRING,
              description: "Actionable feedback on the outcomes."
            },
            competenciesFeedback: {
              type: Type.STRING,
              description: "Actionable feedback on the competencies."
            }
          },
        }
      }
    });

    const jsonStr = response.text.trim();
    const review = JSON.parse(jsonStr);
    return review as ScorecardReview;

  } catch (error) {
    console.error("Error reviewing scorecard:", error);
    return {
      missionFeedback: "Failed to generate review. Please check the console for details.",
      outcomesFeedback: "",
      competenciesFeedback: "",
    };
  }
};

export const reviewMissionStatement = async (roleTitle: string, mission: string): Promise<string> => {
    if (!API_KEY) return "API Key not configured.";
    try {
        const prompt = `As a top-tier HR consultant specializing in the Ugandan job market, please review the following mission statement for a "${roleTitle}" position.
        
        **Mission:** "${mission}"

        Provide concise, actionable feedback. Focus on making it more inspiring and relevant for a professional in Uganda. Suggest a more powerful phrasing if needed. Return only the feedback text.`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        return response.text || '';
    } catch (error) {
        console.error("Error reviewing mission statement:", error);
        return "Failed to generate mission feedback. Please try again.";
    }
};

export const getAnswerFeedback = async (roleTitle: string, question: string, answer: string): Promise<string> => {
    if (!API_KEY) return "API Key not configured.";
    try {
        const prompt = `You are an expert interview coach for leaders in Uganda. A candidate is practicing for a "${roleTitle}" position.
        
        Question: "${question}"
        Candidate's Answer: "${answer}"

        Provide concise, constructive, and encouraging feedback on their answer. Focus on whether they used specific examples (like the STAR method) and how well they linked their experience to the role's requirements. Keep feedback to 3-4 sentences.`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        return response.text || 'Could not generate feedback.';
    } catch (error) {
        console.error("Error generating answer feedback:", error);
        return "An error occurred while generating feedback.";
    }
};

export const generateInterviewSummary = async (roleTitle: string, interviewHistory: { question: string, answer: string }[]): Promise<string> => {
    if (!API_KEY) return "API Key not configured.";
    try {
        const transcript = interviewHistory.map(turn => `Question: ${turn.question}\nAnswer: ${turn.answer}`).join('\n\n---\n\n');

        const prompt = `You are an expert hiring manager providing a performance review for an interview practice session.
        
        Role: "${roleTitle}"
        Interview Transcript:
        ${transcript}

        Based on the transcript, provide a summary report. Structure your feedback using the following markdown format:
        
        **Overall Impression:** A brief, holistic summary of the candidate's performance.
        
        **Key Strengths:**
        * Strength 1 (e.g., "Provided specific, data-backed examples of achievements.")
        * Strength 2 (e.g., "Clearly articulated their thought process.")
        
        **Areas for Improvement:**
        * Improvement 1 (e.g., "Could better structure answers using the STAR method to improve clarity.")
        * Improvement 2 (e.g., "Connect personal experiences more directly to the mission of this specific role.")
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        return response.text || 'Could not generate a summary.';
    } catch (error) {
        console.error("Error generating interview summary:", error);
        return "An error occurred while generating the summary.";
    }
};


export const getComprehensiveFinancialAnalysis = async (data: FinancialData): Promise<ComprehensiveFinancialAnalysis> => {
  const defaultErrorResponse = {
    profitabilityAnalysis: "Analysis failed. Please check your inputs or the console for more details.",
    laborEfficiencyAnalysis: "",
    cashFlowAnalysis: "",
    overallSummary: "",
    recommendations: []
  };

  if (!API_KEY) {
    return { ...defaultErrorResponse, overallSummary: "API Key not configured." };
  }

  try {
    const prompt = `You are an expert financial analyst embodying the principles of Gregory Burges Crabtree from his books "Simple Numbers, Straight Talk, Big Profits!" and "Simple Numbers 2.0". A business leader in Uganda has provided their key monthly financial data. Your task is to conduct a comprehensive analysis and provide actionable advice tailored to their context.

**Here is the data:**
- Monthly Revenue: ${data.revenue}
- Monthly Cost of Goods Sold (COGS): ${data.cogs}
- Monthly Direct Labor Costs: ${data.directLabor}
- Monthly Overhead/Operating Expenses: ${data.overhead}
- Monthly Owner's Salary: ${data.ownerSalary}
- Current Cash Balance: ${data.cashBalance}
- Monthly Debt Payments: ${data.monthlyDebt}

**Analysis Steps (Follow these precisely):**

1.  **Profitability Analysis:**
    - Calculate Gross Profit (Revenue - COGS).
    - Calculate Pre-Tax Profit (Gross Profit - Direct Labor - Overhead - Owner's Salary).
    - Calculate Pre-Tax Profit Margin percentage.
    - Compare the profit margin to Crabtree's target of 10-15%. Provide commentary on their profitability. Is the owner's salary reasonable or is it masking true profit?

2.  **Labor Efficiency Analysis:**
    - Calculate the Direct Labor Efficiency Ratio (DLER) (Gross Profit / Direct Labor Costs).
    - Analyze the DLER. A healthy ratio is typically 3.0 or higher for service businesses. Explain what their DLER means for their business's scalability and profitability.

3.  **Cash Flow Analysis (The 4 Forces):**
    - Calculate the estimated monthly cash needed for taxes (assume a ~30% tax rate on Pre-Tax Profit).
    - Calculate the Core Capital Target (2 months of operating expenses: (Direct Labor + Overhead) * 2).
    - Compare the Current Cash Balance to the Core Capital Target.
    - Analyze their ability to cover the 4 Forces: Taxes, Debt Repayment, building Core Capital, and potential for Profit Distribution. Calculate their cash runway if applicable (Cash Balance / Monthly Operating Expenses).

4.  **Overall Summary & Recommendations:**
    - Provide a concise overall summary of their financial health.
    - Generate 2-3 specific, actionable recommendations based on your analysis to improve their financial position, referencing Crabtree's principles.

Return the entire analysis as a single JSON object.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            profitabilityAnalysis: {
              type: Type.STRING,
              description: "Detailed analysis of the business's profitability, including calculated metrics and comparison to Crabtree's benchmarks."
            },
            laborEfficiencyAnalysis: {
              type: Type.STRING,
              description: "Detailed analysis of the Direct Labor Efficiency Ratio (DLER), its implications, and how it measures up."
            },
            cashFlowAnalysis: {
              type: Type.STRING,
              description: "Detailed analysis of cash flow based on the 4 Forces, including core capital and runway calculations."
            },
            overallSummary: {
              type: Type.STRING,
              description: "A concise summary of the overall financial health of the business."
            },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "A list of 2-3 specific, actionable recommendations for financial improvement."
            }
          }
        }
      }
    });

    const jsonStr = response.text.trim();
    return JSON.parse(jsonStr) as ComprehensiveFinancialAnalysis;
  } catch (error) {
    console.error("Error generating comprehensive financial analysis:", error);
    return defaultErrorResponse;
  }
};

export const getFinancialHealthInsights = async (kpis: KPI[]): Promise<FinancialHealthReview> => {
  const defaultErrorResponse = {
    laborEfficiencyFeedback: "Could not generate feedback.",
    profitabilityFeedback: "Could not generate feedback.",
    cashFlowFeedback: "Could not generate feedback.",
  };

  if (!API_KEY) {
    return { ...defaultErrorResponse, profitabilityFeedback: "API Key not configured." };
  }

  try {
    const kpiString = kpis.map(k => `- ${k.name}: ${k.currentValue} ${k.unit} (Target: ${k.targetValue} ${k.unit})`).join('\n');
    const prompt = `You are a financial analyst specializing in Gregory Burges Crabtree's "Simple Numbers" principles for a business in Uganda. Based on the following KPIs, provide concise feedback on Labor Efficiency, Profitability, and Cash Flow.

**KPI Data:**
${kpiString}

**Analysis Required:**
1.  **Labor Efficiency Feedback:** Analyze the relationship between Gross Profit and Direct Labor costs. Is the team generating enough profit relative to their cost?
2.  **Profitability Feedback:** Comment on the Gross Profit and overall profitability. Are they on track to meet a healthy pre-tax profit margin (10-15%)?
3.  **Cash Flow Feedback:** Assess the cash position. Is the cash balance sufficient for operating expenses?

Return the feedback as a JSON object.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            laborEfficiencyFeedback: { type: Type.STRING, description: "Feedback on labor efficiency." },
            profitabilityFeedback: { type: Type.STRING, description: "Feedback on profitability." },
            cashFlowFeedback: { type: Type.STRING, description: "Feedback on cash flow." },
          },
        },
      },
    });

    const jsonStr = response.text.trim();
    return JSON.parse(jsonStr) as FinancialHealthReview;
  } catch (error) {
    console.error("Error generating financial health insights:", error);
    return defaultErrorResponse;
  }
};

export const suggestKpis = async (financialData: FinancialData, existingKpis: KPI[]): Promise<SuggestedKPI[]> => {
  if (!API_KEY) return [];
  try {
      const prompt = `
      You are an expert business consultant specializing in KPIs for SMEs in Uganda, using the principles of "Simple Numbers, Straight Talk, Big Profits!".

      Analyze the following financial data for a business:
      - Monthly Revenue: ${financialData.revenue}
      - Monthly COGS: ${financialData.cogs}
      - Monthly Direct Labor: ${financialData.directLabor}
      - Monthly Overhead: ${financialData.overhead}
      - Current Cash Balance: ${financialData.cashBalance}
      
      The business is already tracking these KPIs:
      ${existingKpis.map(k => `- ${k.name}`).join('\n')}

      Based on the financial data, suggest 3-4 *new* and highly relevant KPIs that this business should track to improve profitability and operational efficiency. For each KPI:
      1. Provide a clear name.
      2. Suggest a realistic monthly target value based on the provided financials.
      3. Specify the unit (e.g., 'USD', '%', 'days').
      4. Provide a brief rationale (1-2 sentences) explaining *why* this KPI is important for this specific business.

      Return the response as a JSON array of objects.
      `;
      
      const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
          config: {
              responseMimeType: 'application/json',
              responseSchema: {
                  type: Type.ARRAY,
                  items: {
                      type: Type.OBJECT,
                      properties: {
                          name: { type: Type.STRING, description: "The name of the KPI." },
                          targetValue: { type: Type.NUMBER, description: "A suggested realistic monthly target value." },
                          unit: { type: Type.STRING, description: "The unit of measurement." },
                          rationale: { type: Type.STRING, description: "A brief explanation of the KPI's importance." }
                      }
                  }
              }
          }
      });
      
      const jsonStr = response.text.trim();
      return JSON.parse(jsonStr) as SuggestedKPI[];
  } catch (error) {
      console.error("Error suggesting KPIs:", error);
      return [];
  }
};