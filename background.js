// API Configuration - User must set their own API key
let ANTHROPIC_API_KEY = '';
const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages';

// Load API key from storage
chrome.storage.local.get(['apiKey'], (result) => {
  if (result.apiKey) {
    ANTHROPIC_API_KEY = result.apiKey;
    console.log('[Eco Extension Background] API key loaded from storage');
  } else {
    console.warn('[Eco Extension Background] No API key found. Please set your API key in the extension popup.');
  }
});

console.log('[Eco Extension Background] Service worker started');

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('[Eco Extension Background] Message received:', request);
  console.log('[Eco Extension Background] Sender:', sender);
  
  if (request.action === 'findAlternatives') {
    if (!ANTHROPIC_API_KEY) {
      sendResponse({ success: false, error: 'No API key configured. Please set your Anthropic API key in the extension settings.' });
      return true;
    }
    
    console.log('[Eco Extension Background] Finding alternatives for:', request.productInfo);
    
    findEcoAlternatives(request.productInfo)
      .then(alternatives => {
        console.log('[Eco Extension Background] Alternatives found:', alternatives);
        sendResponse({ success: true, alternatives });
      })
      .catch(error => {
        console.error('[Eco Extension Background] Error finding alternatives:', error);
        sendResponse({ success: false, error: error.message });
      });
    return true;
  }
  
  if (request.action === 'reloadApiKey') {
    chrome.storage.local.get(['apiKey'], (result) => {
      if (result.apiKey) {
        ANTHROPIC_API_KEY = result.apiKey;
        console.log('[Eco Extension Background] API key reloaded');
      }
    });
    sendResponse({ success: true });
    return true;
  }
});

async function findEcoAlternatives(productInfo) {
  console.log('[Eco Extension Background] Preparing API call for product:', productInfo.title);
  
  const prompt = `You are an eco-friendly product expert. Based on the following Amazon product, suggest 3-5 REAL eco-friendly, sustainable alternatives that actually exist and can be purchased. 

Product Information:
Title: ${productInfo.title}
Price: ${productInfo.price || 'Not specified'}
Category: ${productInfo.category || 'Not specified'}

For each alternative, provide:
1. Actual product name and brand
2. Brief description (1-2 sentences)
3. Approximate price
4. 2-3 key eco-friendly benefits
5. Where to buy it - provide the actual website URL or store name where this product can be purchased

Important: 
- Suggest REAL products that actually exist
- Include actual brand names
- Provide real store names or website domains where these can be bought (like "Target", "wholefoods.com", "earthhero.com", "packagefreeshop.com", "grove.co", etc.)
- For the link field, use actual URLs when possible (e.g., "https://earthhero.com", "https://www.target.com", "https://packagefreeshop.com") or store names

Format your response as a JSON array with this structure:
[
  {
    "name": "Brand Name - Product Name",
    "description": "Brief description of the actual product",
    "price": "$XX - $XX",
    "benefits": ["Specific benefit 1", "Specific benefit 2", "Specific benefit 3"],
    "link": "https://actualwebsite.com or Store Name"
  }
]

Provide ONLY the JSON array in your response, no other text.`;

  try {
    console.log('[Eco Extension Background] Making API request to Anthropic...');
    
    const requestBody = {
      model: 'claude-3-haiku-20240307',
      max_tokens: 1000,
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7
    };
    
    console.log('[Eco Extension Background] Request body:', JSON.stringify(requestBody, null, 2));
    
    const response = await fetch(ANTHROPIC_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify(requestBody)
    });

    console.log('[Eco Extension Background] API Response status:', response.status);
    
    if (!response.ok) {
      const errorData = await response.text();
      console.error('[Eco Extension Background] API Error response:', errorData);
      throw new Error(`API request failed: ${response.status} - ${errorData}`);
    }

    const data = await response.json();
    console.log('[Eco Extension Background] API Response data:', data);
    
    if (data.content && data.content[0] && data.content[0].text) {
      try {
        const jsonMatch = data.content[0].text.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          const alternatives = JSON.parse(jsonMatch[0]);
          return alternatives;
        } else {
          throw new Error('No JSON array found in response');
        }
      } catch (parseError) {
        console.error('Error parsing JSON:', parseError);
        console.log('Raw response:', data.content[0].text);
        
        return [
          {
            name: "Eco-Friendly Alternative",
            description: "We found alternatives but couldn't parse them properly. Please try again.",
            price: "Varies",
            benefits: ["Sustainable materials", "Lower environmental impact"],
            link: ""
          }
        ];
      }
    } else {
      throw new Error('Unexpected API response structure');
    }
  } catch (error) {
    console.error('Error calling Anthropic API:', error);
    
    if (error.message.includes('401')) {
      throw new Error('API authentication failed. Please check your API key.');
    } else if (error.message.includes('429')) {
      throw new Error('Rate limit exceeded. Please try again later.');
    } else {
      throw error;
    }
  }
}

chrome.runtime.onInstalled.addListener(() => {
  console.log('Eco-Friendly Amazon Alternative Finder installed');
});