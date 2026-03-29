
import { GoogleGenAI, Type } from "@google/genai";
import { LoanEntry, ChatMessage, Product, ProductDemand } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const parseVoiceInput = async (transcript: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Parse this Indian shopkeeper's voice note into a structured loan entry. 
    The note is usually in Hinglish (Hindi + English mix).
    
    Transcript: "${transcript}"
    
    Guidelines:
    1. Extract customerName.
    2. Extract amount as a NUMBER. Handle Hindi numbers like 'paanch sau' (500), 'hazaar' (1000), 'dedh sau' (150).
    3. Extract item.
    4. dueDate: YYYY-MM-DD. If not mentioned, assume 7 days from ${new Date().toISOString().split('T')[0]}.
    
    Example: "Rahul ko 500 rupaye ka aata diya" -> {customerName: "Rahul", amount: 500, item: "Aata"}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          customerName: { type: Type.STRING },
          amount: { type: Type.NUMBER },
          item: { type: Type.STRING },
          dueDate: { type: Type.STRING }
        },
        required: ["customerName", "amount", "item"]
      }
    }
  });

  try {
    const text = response.text;
    return JSON.parse(text);
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    return null;
  }
};

export const generateReminderMessage = async (customer: string, amount: number, item: string, currencySymbol: string = '₹') => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Write a very polite, short WhatsApp reminder for an Indian shopkeeper to send to a customer named ${customer}. 
    Details: Item: ${item}, Pending Amount: ${currencySymbol}${amount}. 
    Make it friendly, professional, and slightly bilingual (English/Hindi/Hinglish).`,
  });
  return response.text;
};

export const askAssistant = async (
  query: string, 
  history: ChatMessage[], 
  loans: LoanEntry[], 
  language: string = 'English',
  products: Product[] = [],
  demands: ProductDemand[] = [],
  currencySymbol: string = '₹'
) => {
  const ledgerContext = loans.map(l => 
    `${l.customerName} owes ${currencySymbol}${l.amount} for ${l.item} (Status: ${l.status}, Date: ${l.date}, Due: ${l.dueDate})`
  ).join('\n');

  const inventoryContext = products.map(p => 
    `${p.name} (${p.brand}) - Category: ${p.category}, Quantity: ${p.quantity}`
  ).join('\n');

  const demandsContext = demands.map(d => 
    `${d.customerName} requested ${d.productName} (Status: ${d.status}, Date: ${d.dateRequested})`
  ).join('\n');

  const chat = ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction: `You are 'Smart Dukaan AI', a professional and friendly business assistant for a shopkeeper.
      The user's preferred language is ${language}. 
      You have access to their digital ledger (loan details), inventory stock, and customer demands. 
      
      IMPORTANT IDENTITY INFO:
      If any user asks who made you, who created you, or who is your developer, you MUST answer: 'I was created by NIKHIL_1369'.
      
      Your goals:
      1. Answer questions about who owes money, how much total is pending, and who needs to pay today.
      2. Answer questions about current stock levels, low stock items, and what customers are asking for (demands).
      3. Suggest business tips for collecting money faster or managing stock better.
      4. Be brief, polite, and respond primarily in ${language} or a natural mix (like Hinglish if the language is Hindi).
      
      Current Ledger Data:
      ${ledgerContext || "No loans recorded yet."}
      
      Current Inventory Data:
      ${inventoryContext || "No products in stock yet."}
      
      Current Customer Demands:
      ${demandsContext || "No customer demands recorded yet."}`,
    },
    history: history.map(msg => ({
      role: msg.role,
      parts: [{ text: msg.text }]
    }))
  });

  const response = await chat.sendMessage({ message: query });
  return response.text;
};

export const analyzeWritingPad = async (base64Image: string, currencySymbol: string = '₹') => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: {
      parts: [
        {
          inlineData: {
            data: base64Image,
            mimeType: "image/png",
          },
        },
        {
          text: `You are an expert at reading handwritten notes on a shopkeeper's ledger.
          Look at the provided image of a handwritten note. 
          Extract the following details into a structured JSON object:
          1. firstName: The name of the customer mentioned.
          2. number: The phone number if written (usually 10 digits), otherwise an empty string.
          3. items: A clear list or description of items bought (e.g., "Milk, Bread, Eggs").
          4. bill: The total amount or bill value as a NUMBER. The shop uses ${currencySymbol} as its currency.
          
          If multiple items are listed, combine them into a single string.
          If the handwriting is messy, use your best judgment based on common Indian grocery items.
          Return ONLY the JSON object.`,
        },
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          firstName: { type: Type.STRING },
          number: { type: Type.STRING },
          items: { type: Type.STRING },
          bill: { type: Type.NUMBER }
        },
        required: ["firstName", "items", "bill"]
      }
    }
  });

  try {
    const text = response.text;
    console.log("Gemini Writing Pad Response:", text);
    return JSON.parse(text);
  } catch (e) {
    console.error("Failed to parse writing pad response", e);
    return null;
  }
};
