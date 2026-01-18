// AI Analyzer for Privacy Policies

let PRIVACY_ANALYSIS_SCHEMA;
fetch(chrome.runtime.getURL('schema.json'))
    .then(response => response.json())
    .then(schema => {
        PRIVACY_ANALYSIS_SCHEMA = schema;
        console.log('[AI Analyzer] Schema loaded');
    })
    .catch(error => console.error('[AI Analyzer] Failed to load schema:', error));

async function analyzeWithAI(content, url, apiKey) {
    const maxLength = 15000;
    const truncatedContent = content.length > maxLength ? content.substring(0, maxLength) + '...' : content;

    const prompt = `Analyze this privacy policy from ${url}:

${truncatedContent}

Provide comprehensive analysis with:
- privacyScore: 0-100 (100 = best privacy)
- dataCollection: all personal data types collected (email, name, location, device info, etc.)
- collectionMethods: how data is collected (forms, cookies, analytics, third-party tools, etc.)
- dataUsage: how the collected data is used (marketing, personalization, analytics, etc.)
- thirdPartySharing: all third parties data is shared with (advertisers, partners, service providers, etc.)
- dataRetention: how long data is kept and deletion policies
- securityMeasures: security practices and technologies used to protect data
- userControl: what users can control (preferences, opt-out, settings, etc.)
- userRights: user rights like access, deletion, portability, correction
- cookies: cookie usage, tracking technologies, and analytics tools
- childrenPrivacy: policies for children's data and age restrictions (COPPA compliance, etc.)
- geographicScope: applicable regions and laws (GDPR, CCPA, PIPEDA, etc.)
- suspiciousItems: red flags or concerning practices
- userAwareness: critical things users must know before accepting
- legalBindings: legal terms, exemptions, disclaimers, and liabilities
- policyChanges: how users are notified of policy updates
- contactInfo: contact details for privacy inquiries

Be thorough and extract all relevant details from the policy.`;

    try {
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`,
                'HTTP-Referer': 'https://github.com/policylens',
                'X-Title': 'PolicyLens'
            },
            body: JSON.stringify({
                model: 'mistralai/devstral-2512:free',
                messages: [
                    {
                        role: 'system',
                        content: 'You are a privacy policy expert. You MUST respond with ONLY valid JSON matching the provided schema. Do not include any explanatory text, markdown formatting, or code blocks - just raw JSON.'
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                response_format: {
                    type: 'json_schema',
                    json_schema: {
                        name: 'PrivacyAnalysis',
                        strict: true,
                        schema: PRIVACY_ANALYSIS_SCHEMA
                    }
                },
                temperature: 0.7,
                max_tokens: 2000
            })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error?.message || 'API request failed');
        }

        const data = await response.json();
        const analysisText = data.choices[0].message.content;

        console.log('[AI Analyzer] Raw response length:', analysisText.length);
        console.log('[AI Analyzer] Raw response:', analysisText.substring(0, 500));

        let analysis;
        try {
            let jsonText = analysisText.trim();
            
            try {
                analysis = JSON.parse(jsonText);
                console.log('[AI Analyzer] Direct JSON parse succeeded');
            } catch (directError) {
                console.log('[AI Analyzer] Direct parse failed:', directError.message);
                jsonText = jsonText.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
                
                const firstBrace = jsonText.indexOf('{');
                const lastBrace = jsonText.lastIndexOf('}');
                
                if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
                    jsonText = jsonText.substring(firstBrace, lastBrace + 1);
                    console.log('[AI Analyzer] Extracted JSON from position', firstBrace, 'to', lastBrace);
                }
                
                analysis = JSON.parse(jsonText);
                console.log('[AI Analyzer] Extracted JSON parse succeeded');
            }


        } catch (parseError) {
            console.error('[AI Analyzer] JSON parse error:', parseError);
            console.error('[AI Analyzer] Failed text (full):', analysisText);
            throw new Error('Failed to parse AI response: ' + parseError.message);
        }

        // Return validated analysis (all fields are arrays as per schema)
        return {
            privacyScore: analysis.privacyScore,
            dataCollection: analysis.dataCollection,
            collectionMethods: analysis.collectionMethods,
            dataUsage: analysis.dataUsage,
            thirdPartySharing: analysis.thirdPartySharing,
            dataRetention: analysis.dataRetention,
            securityMeasures: analysis.securityMeasures,
            userControl: analysis.userControl,
            userRights: analysis.userRights,
            cookies: analysis.cookies,
            childrenPrivacy: analysis.childrenPrivacy,
            geographicScope: analysis.geographicScope,
            suspiciousItems: analysis.suspiciousItems,
            userAwareness: analysis.userAwareness,
            legalBindings: analysis.legalBindings,
            policyChanges: analysis.policyChanges,
            contactInfo: analysis.contactInfo
        };

    } catch (error) {
        console.error('AI Analysis error:', error);
        throw error;
    }
}
