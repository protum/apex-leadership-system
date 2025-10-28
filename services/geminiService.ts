import { GoogleGenAI, Type } from '@google/genai';
import type {
  Scorecard,
  ScorecardReview,
  FinancialData,
  ComprehensiveFinancialAnalysis,
  KPI,
  FinancialHealthReview,
  SuggestedKPI,
} from '../types';
import {
  validateInput,
  validateStringArray,
  validateNumber,
  parseAndValidate,
  StringArraySchema,
  ScorecardReviewSchema,
  ComprehensiveFinancialAnalysisSchema,
  FinancialHealthReviewSchema,
  SuggestedKPIsArraySchema,
} from '../utils/validation';

const API_KEY = process.env['API_KEY'];

if (!API_KEY) {
  console.warn('API_KEY environment variable not set. Gemini API calls will fail.');
}

const ai = new GoogleGenAI({ apiKey: API_KEY || '' });

const checkApiKey = (): void => {
  if (!API_KEY) {
    throw new Error('API Key not configured. Please set GEMINI_API_KEY in your .env.local file.');
  }
};

const getResponseText = (response: { text?: string }): string => {
  if (!response.text) {
    throw new Error('No response text received from API');
  }
  return response.text.trim();
};

export const generateHiringCriteria = async (roleTitle: string): Promise<string[]> => {
  try {
    checkApiKey();
    const validatedRole = validateInput(roleTitle, 100, 'Role title');

    const prompt = `As an expert HR consultant specializing in the Ugandan job market, suggest 5-7 key hiring criteria (competencies) for a "${validatedRole}". Focus on practical skills and cultural attributes vital for success. Examples could include 'integrity', 'adaptability', 'resourcefulness', 'navigating bureaucracy', or 'strong local network'. Return the response as a simple JSON array of strings.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING,
            description: 'A single key hiring competency.',
          },
        },
      },
    });

    const jsonStr = getResponseText(response);
    return parseAndValidate(jsonStr, StringArraySchema);
  } catch (error) {
    console.error('Error generating hiring criteria:', error);
    throw error;
  }
};

export const generatePrioritiesQuestions = async (businessContext: string): Promise<string[]> => {
  try {
    checkApiKey();
    const validatedContext = validateInput(businessContext, 1000, 'Business context');

    const prompt = `Based on the leadership principles of "Power Score" by Geoff Smart and the financial discipline principles from "Simple Numbers, Straight Talk, Big Profits!" by Greg Crabtree, generate 5 insightful, thought-provoking questions to help a leader in Uganda define their top priorities. The business context is: "${validatedContext}". Questions should be practical and consider local market dynamics, talent pool, and financial viability (like profitability and cash flow). Return the response as a simple JSON array of strings.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING,
            description: 'A single insightful question for a Ugandan leader.',
          },
        },
      },
    });

    const jsonStr = getResponseText(response);
    return parseAndValidate(jsonStr, StringArraySchema);
  } catch (error) {
    console.error('Error generating priorities questions:', error);
    throw error;
  }
};

export const generateInterviewQuestions = async (
  role: string,
  competencies: string[],
  feedback?: string
): Promise<string> => {
  try {
    checkApiKey();
    const validatedRole = validateInput(role, 100, 'Role');
    const validatedCompetencies = validateStringArray(competencies, 100, 1, 20, 'Competencies');

    let prompt = `You are an expert HR consultant specializing in Geoff Smart's "Who: The A Method for Hiring". A company in Uganda is hiring for a "${validatedRole}". The key competencies are: ${validatedCompetencies.join(', ')}.

For each competency, generate 2-3 behavioral interview questions. The questions should be structured to uncover past performance and fit within a Ugandan business context.`;

    if (feedback) {
      const validatedFeedback = validateInput(feedback, 500, 'Feedback');
      prompt += `\n\nCRITICAL: Refine the questions based on the following instruction: "${validatedFeedback}". Generate a new set of questions incorporating this feedback.`;
    }

    prompt += `\n\nFormat the output as clean markdown, with each competency as a heading, and questions as a numbered list.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || '';
  } catch (error) {
    console.error('Error generating interview questions:', error);
    throw error;
  }
};

export const getCoachingTip = async (
  section: 'mission' | 'outcomes' | 'competencies',
  roleTitle: string,
  existingItems: string[]
): Promise<string> => {
  try {
    checkApiKey();
    const validatedRole = validateInput(roleTitle, 100, 'Role title');

    let prompt = `You are an expert HR coach specializing in Geoff Smart's "Who" method. A leader in Uganda is creating a scorecard for the role of "${validatedRole}". `;

    switch (section) {
      case 'mission':
        prompt += `Provide a short, actionable tip (2-3 sentences) on how to write a compelling 'Mission' for this role. The tip should be relevant to the Ugandan business context and explain why it's important.`;
        break;
      case 'outcomes':
        prompt += `Provide a short, actionable tip (2-3 sentences) for defining 'Measurable Outcomes'. The tip should emphasize financially meaningful and quantifiable results (like improving gross margin, reducing customer acquisition cost, or increasing labor efficiency) that are ambitious but achievable in the Ugandan context. Give one strong example outcome for the "${validatedRole}" role that ties directly to profitability.`;
        break;
      case 'competencies':
        prompt += `Provide a short, actionable tip (2-3 sentences) for selecting 'Required Competencies'. Suggest 1-2 examples of competencies that are particularly valuable in the Ugandan market, explaining why.`;
        if (existingItems.length > 0) {
          const validatedItems = validateStringArray(existingItems, 100, 0, 20, 'Existing items');
          prompt += ` The user has already listed: ${validatedItems.join(', ')}. Your suggestions should complement these.`;
        }
        break;
      default:
        throw new Error('Invalid section provided for coaching tip.');
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || '';
  } catch (error) {
    console.error('Error generating coaching tip:', error);
    throw error;
  }
};

export const reviewScorecard = async (
  roleTitle: string,
  scorecard: Scorecard
): Promise<ScorecardReview> => {
  try {
    checkApiKey();
    const validatedRole = validateInput(roleTitle, 100, 'Role title');
    const validatedMission = validateInput(scorecard.mission, 500, 'Mission');
    const validatedOutcomes = validateStringArray(scorecard.outcomes, 200, 1, 10, 'Outcomes');
    const validatedCompetencies = validateStringArray(
      scorecard.competencies,
      100,
      1,
      20,
      'Competencies'
    );

    const prompt = `As a top-tier HR consultant specializing in the Ugandan job market and Geoff Smart's "Who" methodology, please review the following scorecard for a "${validatedRole}" position. Provide concise, actionable feedback for each section.

**Scorecard Details:**
- **Mission:** ${validatedMission}
- **Outcomes:** ${validatedOutcomes.join(', ')}
- **Competencies:** ${validatedCompetencies.join(', ')}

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
              description: 'Actionable feedback on the mission statement.',
            },
            outcomesFeedback: {
              type: Type.STRING,
              description: 'Actionable feedback on the outcomes.',
            },
            competenciesFeedback: {
              type: Type.STRING,
              description: 'Actionable feedback on the competencies.',
            },
          },
        },
      },
    });

    const jsonStr = getResponseText(response);
    return parseAndValidate(jsonStr, ScorecardReviewSchema);
  } catch (error) {
    console.error('Error reviewing scorecard:', error);
    throw error;
  }
};

export const reviewMissionStatement = async (
  roleTitle: string,
  mission: string
): Promise<string> => {
  try {
    checkApiKey();
    const validatedRole = validateInput(roleTitle, 100, 'Role title');
    const validatedMission = validateInput(mission, 500, 'Mission');

    const prompt = `As a top-tier HR consultant specializing in the Ugandan job market, please review the following mission statement for a "${validatedRole}" position.

        **Mission:** "${validatedMission}"

        Provide concise, actionable feedback. Focus on making it more inspiring and relevant for a professional in Uganda. Suggest a more powerful phrasing if needed. Return only the feedback text.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || '';
  } catch (error) {
    console.error('Error reviewing mission statement:', error);
    throw error;
  }
};

export const getAnswerFeedback = async (
  roleTitle: string,
  question: string,
  answer: string
): Promise<string> => {
  try {
    checkApiKey();
    const validatedRole = validateInput(roleTitle, 100, 'Role title');
    const validatedQuestion = validateInput(question, 500, 'Question');
    const validatedAnswer = validateInput(answer, 2000, 'Answer');

    const prompt = `You are an expert interview coach for leaders in Uganda. A candidate is practicing for a "${validatedRole}" position.

        Question: "${validatedQuestion}"
        Candidate's Answer: "${validatedAnswer}"

        Provide concise, constructive, and encouraging feedback on their answer. Focus on whether they used specific examples (like the STAR method) and how well they linked their experience to the role's requirements. Keep feedback to 3-4 sentences.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || 'Could not generate feedback.';
  } catch (error) {
    console.error('Error generating answer feedback:', error);
    throw error;
  }
};

export const generateInterviewSummary = async (
  roleTitle: string,
  interviewHistory: { question: string; answer: string }[]
): Promise<string> => {
  try {
    checkApiKey();
    const validatedRole = validateInput(roleTitle, 100, 'Role title');

    if (!Array.isArray(interviewHistory) || interviewHistory.length === 0) {
      throw new Error('Interview history must be a non-empty array');
    }

    const transcript = interviewHistory
      .map((turn) => {
        const validatedQ = validateInput(turn.question, 500, 'Question');
        const validatedA = validateInput(turn.answer, 2000, 'Answer');
        return `Question: ${validatedQ}\nAnswer: ${validatedA}`;
      })
      .join('\n\n---\n\n');

    const prompt = `You are an expert hiring manager providing a performance review for an interview practice session.

        Role: "${validatedRole}"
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
    console.error('Error generating interview summary:', error);
    throw error;
  }
};

export const getComprehensiveFinancialAnalysis = async (
  data: FinancialData
): Promise<ComprehensiveFinancialAnalysis> => {
  try {
    checkApiKey();

    // Validate all financial inputs
    const validatedData = {
      revenue: validateNumber(data.revenue, 0, 1_000_000_000, 'Monthly Revenue'),
      cogs: validateNumber(data.cogs, 0, 1_000_000_000, 'COGS'),
      directLabor: validateNumber(data.directLabor, 0, 1_000_000_000, 'Direct Labor'),
      overhead: validateNumber(data.overhead, 0, 1_000_000_000, 'Overhead'),
      ownerSalary: validateNumber(data.ownerSalary, 0, 1_000_000_000, "Owner's Salary"),
      cashBalance: validateNumber(data.cashBalance, 0, 10_000_000_000, 'Cash Balance'),
      monthlyDebt: validateNumber(data.monthlyDebt, 0, 1_000_000_000, 'Monthly Debt'),
    };

    const prompt = `You are an expert financial analyst embodying the principles of Gregory Burges Crabtree from his books "Simple Numbers, Straight Talk, Big Profits!" and "Simple Numbers 2.0". A business leader in Uganda has provided their key monthly financial data. Your task is to conduct a comprehensive analysis and provide actionable advice tailored to their context.

**Here is the data:**
- Monthly Revenue: ${validatedData.revenue}
- Monthly Cost of Goods Sold (COGS): ${validatedData.cogs}
- Monthly Direct Labor Costs: ${validatedData.directLabor}
- Monthly Overhead/Operating Expenses: ${validatedData.overhead}
- Monthly Owner's Salary: ${validatedData.ownerSalary}
- Current Cash Balance: ${validatedData.cashBalance}
- Monthly Debt Payments: ${validatedData.monthlyDebt}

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
              description:
                "Detailed analysis of the business's profitability, including calculated metrics and comparison to Crabtree's benchmarks.",
            },
            laborEfficiencyAnalysis: {
              type: Type.STRING,
              description:
                'Detailed analysis of the Direct Labor Efficiency Ratio (DLER), its implications, and how it measures up.',
            },
            cashFlowAnalysis: {
              type: Type.STRING,
              description:
                'Detailed analysis of cash flow based on the 4 Forces, including core capital and runway calculations.',
            },
            overallSummary: {
              type: Type.STRING,
              description: 'A concise summary of the overall financial health of the business.',
            },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description:
                'A list of 2-3 specific, actionable recommendations for financial improvement.',
            },
          },
        },
      },
    });

    const jsonStr = getResponseText(response);
    return parseAndValidate(jsonStr, ComprehensiveFinancialAnalysisSchema);
  } catch (error) {
    console.error('Error generating comprehensive financial analysis:', error);
    throw error;
  }
};

export const getFinancialHealthInsights = async (kpis: KPI[]): Promise<FinancialHealthReview> => {
  try {
    checkApiKey();

    if (!Array.isArray(kpis) || kpis.length === 0) {
      throw new Error('KPIs must be a non-empty array');
    }

    const kpiString = kpis
      .map((k) => {
        const name = validateInput(k.name, 100, 'KPI name');
        const currentValue = validateNumber(
          k.currentValue,
          -1_000_000_000,
          1_000_000_000,
          'Current value'
        );
        const targetValue = validateNumber(
          k.targetValue,
          -1_000_000_000,
          1_000_000_000,
          'Target value'
        );
        const unit = validateInput(k.unit, 20, 'Unit');
        return `- ${name}: ${currentValue} ${unit} (Target: ${targetValue} ${unit})`;
      })
      .join('\n');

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
            laborEfficiencyFeedback: {
              type: Type.STRING,
              description: 'Feedback on labor efficiency.',
            },
            profitabilityFeedback: { type: Type.STRING, description: 'Feedback on profitability.' },
            cashFlowFeedback: { type: Type.STRING, description: 'Feedback on cash flow.' },
          },
        },
      },
    });

    const jsonStr = getResponseText(response);
    return parseAndValidate(jsonStr, FinancialHealthReviewSchema);
  } catch (error) {
    console.error('Error generating financial health insights:', error);
    throw error;
  }
};

export const suggestKpis = async (
  financialData: FinancialData,
  existingKpis: KPI[]
): Promise<SuggestedKPI[]> => {
  try {
    checkApiKey();

    // Validate financial data
    const validatedData = {
      revenue: validateNumber(financialData.revenue, 0, 1_000_000_000, 'Revenue'),
      cogs: validateNumber(financialData.cogs, 0, 1_000_000_000, 'COGS'),
      directLabor: validateNumber(financialData.directLabor, 0, 1_000_000_000, 'Direct Labor'),
      overhead: validateNumber(financialData.overhead, 0, 1_000_000_000, 'Overhead'),
      cashBalance: validateNumber(financialData.cashBalance, 0, 10_000_000_000, 'Cash Balance'),
    };

    const existingKpiNames = existingKpis.map((k) => validateInput(k.name, 100, 'KPI name'));

    const prompt = `
      You are an expert business consultant specializing in KPIs for SMEs in Uganda, using the principles of "Simple Numbers, Straight Talk, Big Profits!".

      Analyze the following financial data for a business:
      - Monthly Revenue: ${validatedData.revenue}
      - Monthly COGS: ${validatedData.cogs}
      - Monthly Direct Labor: ${validatedData.directLabor}
      - Monthly Overhead: ${validatedData.overhead}
      - Current Cash Balance: ${validatedData.cashBalance}

      The business is already tracking these KPIs:
      ${existingKpiNames.map((name) => `- ${name}`).join('\n')}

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
              name: { type: Type.STRING, description: 'The name of the KPI.' },
              targetValue: {
                type: Type.NUMBER,
                description: 'A suggested realistic monthly target value.',
              },
              unit: { type: Type.STRING, description: 'The unit of measurement.' },
              rationale: {
                type: Type.STRING,
                description: "A brief explanation of the KPI's importance.",
              },
            },
          },
        },
      },
    });

    const jsonStr = getResponseText(response);
    return parseAndValidate(jsonStr, SuggestedKPIsArraySchema);
  } catch (error) {
    console.error('Error suggesting KPIs:', error);
    throw error;
  }
};
