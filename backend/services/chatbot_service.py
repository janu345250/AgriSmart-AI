import os
import json
import requests

EXPERT_KNOWLEDGE_BASE = {
    'improve_soil': {
        'keywords': ['soil health', 'improve soil', 'soil fertility', 'organic matter', 'భూమి సారం', 'మట్టి', 'मिट्टी', 'उर्वरता'],
        'en': (
            "To sustainably improve soil health:\n"
            "1. **Organic Carbon**: Incorporate 5-10 tonnes of well-decomposed Farmyard Manure (FYM) or 2 tonnes of vermicompost per acre annually.\n"
            "2. **Green Manuring**: Grow green manure crops like Sunnhemp (Janumu) or Dhaincha (Jeeluga) before monsoon and incorporate into soil at 45 days.\n"
            "3. **Crop Rotation**: Alternate exhaustive crops (cereal/cotton) with nitrogen-fixing pulses (blackgram, chickpea, cowpea).\n"
            "4. **pH Correction**: For acidic soils (pH < 6.0), apply agricultural lime; for alkaline soils (pH > 8.0), apply agricultural gypsum.\n"
            "5. **Biofertilizers**: Treat soil with Trichoderma, Azotobacter, and Phosphate Solubilizing Bacteria (PSB) to unlock fixed soil phosphorus."
        ),
        'te': (
            "నేల సారాన్ని పెంచడానికి ముఖ్యమైన సూచనలు:\n"
            "1. **సేంద్రీయ ఎరువులు**: ఎకరాకు 5-10 టన్నుల పశువుల ఎరువు లేదా 2 టన్నుల వర్మీకంపోస్ట్ వేయండి.\n"
            "2. **పచ్చిరొట్ట ఎరువులు**: వర్షాకాలం ప్రారంభంలో జనుము లేదా జీలుగ విత్తి, 45 రోజుల వయసులో భూమిలో కలియదున్నండి.\n"
            "3. **పంట మార్పిడి**: పత్తి లేదా వరి తర్వాత మినుము, పెసర లేదా శనగ వంటి పప్పుధాన్యాల పంటలను సాగు చేయండి.\n"
            "4. **భూసార పరీక్ష**: ప్రతి 2-3 సంవత్సరాలకు ఒకసారి మట్టి పరీక్ష చేయించి, సిఫార్సు చేసిన మోతాదులోనే రసాయన ఎరువులు వాడండి."
        ),
        'hi': (
            "मिट्टी की उर्वरता सुधारने के मुख्य उपाय:\n"
            "1. **जैविक खाद**: प्रति एकड़ 5-10 टन अच्छी सड़ी गोबर की खाद या 2 टन केंचुआ खाद (वर्मीकम्पोस्ट) डालें।\n"
            "2. **हरी खाद**: मानसून पूर्व ढैंचा या सनई की बुआई करें और 45 दिनों बाद जुताई करके मिट्टी में दबा दें।\n"
            "3. **फसल चक्र**: लगातार अनाज की जगह दलहनी फसलें (चना, मूंग, उड़द) लगाएं जिससे प्राकृतिक नाइट्रोजन संचय हो।\n"
            "4. **मृदा परीक्षण**: हर दो साल में मिट्टी जांच करवाएं और जरूरत अनुसार ही जिप्सम या चूना का प्रयोग करें।"
        )
    },
    'rice_planting': {
        'keywords': ['rice', 'paddy', 'transplanting', 'వరి', 'వరి సాగు', 'धान', 'चावल'],
        'en': (
            "Crucial checks before planting / transplanting Rice:\n"
            "1. **Seed Treatment**: Treat seed with Carbendazim (2g/kg) or Pseudomonas (10g/kg) to eliminate seed-borne fungal blast.\n"
            "2. **Nursery Age**: Transplant seedlings at optimal age of 21-25 days for medium duration varieties.\n"
            "3. **Puddling**: Ensure thorough puddling to minimize water percolation loss and establish a hardpan.\n"
            "4. **Basal Fertilizer**: Apply full recommended Phosphorus (DAP/SSP) and 1/3rd Nitrogen at final puddling.\n"
            "5. **Water Depth**: Maintain shallow water (2-3 cm) during the first week to encourage early root gripping."
        ),
        'te': (
            "వరి నాట్లు వేసేముందు గమనించవలసిన విషయాలు:\n"
            "1. **విత్తన శుద్ధి**: కార్బండిజిమ్ (2 గ్రా/కిలో) లేదా సూడోమోనాస్ తో విత్తన శుద్ధి చేసుకోవాలి.\n"
            "2. **నారు వయస్సు**: 20-25 రోజుల కంటే ఎక్కువ ముదిరిన నారు నాటకూడదు.\n"
            "3. **దమ్ము చేయడం**: నీరు ఇంకిపోకుండా నేలను బాగా దమ్ము చేసి చదును చేయాలి.\n"
            "4. **ప్రాథమిక ఎరువులు**: ఆఖరి దమ్ములో పూర్తి భాస్వరం మరియు మూడవ వంతు నత్రజని వేసుకోవాలి.\n"
            "5. **నీటి యాజమాన్యం**: నాటిన మొదటి వారం రోజులు 2-3 సెం.మీ తక్కువ నీరు ఉండేలా చూసుకోవాలి."
        ),
        'hi': (
            "धान की रोपाई से पहले जरूरी सावधानियां:\n"
            "1. **बीज शोधन**: कार्बेंडाजिम (2 ग्राम/किग्रा) या ट्राइकोडर्मा से बीज शोधन अवश्य करें।\n"
            "2. **पौध की उम्र**: 21 से 25 दिन की स्वस्थ पौध ही रोपाई के लिए चुनें।\n"
            "3. **लेव लगाना (Puddling)**: खेत में अच्छी तरह जुताई और पाटा लगाकर लेव बनाएं ताकि पानी का रिसाव रुके।\n"
            "4. **आधार उर्वरक**: अंतिम जुताई के समय पूरा फास्फोरस (DAP) व एक-तिहाई यूरिया डालें।"
        )
    },
    'heavy_rainfall': {
        'keywords': ['heavy rainfall', 'rain', 'flood', 'waterlogging', 'వర్షం', 'వరద', 'భారీ వర్షాలు', 'बारिश', 'जलभराव', 'बाढ़'],
        'en': (
            "Farming precautions during heavy rainfall / storms:\n"
            "1. **Drainage First**: Immediately clear field drainage channels to prevent stagnant waterlogging around roots.\n"
            "2. **Suspend Chemical Spraying**: Do not spray fertilizers or pesticides as rain will wash chemicals away.\n"
            "3. **Support Lodging Crops**: For banana and sugarcane, provide prop supports (bamboo/earthing up) against lodging winds.\n"
            "4. **Post-Rain Fungicide**: Once rains cease, spray protective fungicide (Mancozeb or Copper Oxychloride) as water saturation triggers fungal root rots.\n"
            "5. **Nutrient Leaching Recovery**: Top-dress light urea or foliar 19:19:19 spray once excess water recedes to compensate for leached nutrients."
        ),
        'te': (
            "భారీ వర్షాలు మరియు తుఫాను సమయంలో తీసుకోవలసిన జాగ్రత్తలు:\n"
            "1. **మురుగునీటి నివారణ**: పొలంలో నిలిచిన అదనపు నీటిని వెంటనే బయటకు పంపడానికి మురుగు కాలువలను శుభ్రం చేయండి.\n"
            "2. **రసాయనాలు చల్లవద్దు**: వర్షం పడుతున్నప్పుడు పురుగుమందులు లేదా ఎరువులు వాడవద్దు.\n"
            "3. **ఆసరా కల్పించడం**: అరటి మరియు చెరకు పంటలకు గాలికి పడిపోకుండా మట్టి ఎగదోయడం లేదా వెదురు బొంగులతో ఆసరా ఇవ్వండి.\n"
            "4. **తెగుళ్ల నివారణ**: వర్షం తగ్గాక వేరుకుళ్ళు రాకుండా కాపర్ ఆక్సీక్లోరైడ్ లేదా మాంకోజెబ్ మందును పిచికారీ చేయండి."
        ),
        'hi': (
            "अत्यधिक बारिश और जलभराव के दौरान सावधानियां:\n"
            "1. **जल निकासी**: खेत से तुरंत अतिरिक्त पानी निकालने के लिए नालियों को साफ करें।\n"
            "2. **छिड़काव स्थगित रखें**: बारिश के दौरान कोई भी कीटनाशक या रासायनिक खाद न डालें।\n"
            "3. **फसलों को सहारा दें**: गन्ने और केले की फसलों को तेज हवाओं से बचाने के लिए सहारा दें।\n"
            "4. **फफूंदनाशक का छिड़काव**: पानी कम होने के बाद फफूंद जनित रोगों से बचाव के लिए कॉपर ऑक्सीक्लोराइड या मैंकोजेब का स्प्रे करें।"
        )
    },
    'disease_identification': {
        'keywords': ['disease', 'pest', 'leaf spot', 'blight', 'తెగులు', 'పురుగు', 'రోగం', 'रोग', 'कीट', 'बीमारी'],
        'en': (
            "How to accurately identify common crop diseases:\n"
            "1. **Examine Leaf Underside**: White/grey powdery growth indicates downy or powdery mildew; concentric rings indicate fungal blight.\n"
            "2. **Observe Discoloration Pattern**: Veinal chlorosis usually points to viral infections (e.g., Yellow Vein Mosaic) spread by whiteflies.\n"
            "3. **Stem & Collar Check**: Discoloration or rotting at the ground level (collar) indicates damping-off, collar rot, or Rhizoctonia root rot.\n"
            "4. **Use AgriSmart Disease Scanner**: Use our AI Disease Detection feature on this portal to upload a clear close-up picture of the affected leaf for instant diagnosis."
        ),
        'te': (
            "పంట తెగుళ్లను గుర్తించే విధానం:\n"
            "1. **ఆకు అడుగు భాగం పరిశీలించండి**: బూడిద లేదా తెల్లటి పొర ఉంటే బూడిద తెగులు, వలయాల వంటి మచ్చలు ఉంటే ఆకుమచ్చ తెగులు.\n"
            "2. **ఈనెల పసుపు రంగు**: ఆకు ఈనెలు పసుపుగా మారి ముడుచుకుంటే తెల్లదోమ ద్వారా వ్యాపించే వైరస్ తెగులుగా గుర్తించాలి.\n"
            "3. **మొక్క మొదలు తనిఖీ**: భూమి మట్టం వద్ద కాండం నల్లబడి కుళ్ళితే మొదలు కుళ్ళు లేదా వేరుకుళ్ళు తెగులు.\n"
            "4. **అగ్రిస్మార్ట్ ఏఐ స్కానర్**: మా పోర్టల్‌లోని 'క్రాప్ డిసీజ్ డిటెక్షన్' టూల్ ద్వారా ఆకు ఫోటో తీసి అప్‌లోడ్ చేస్తే తక్షణ విశ్లేషణ పొందవచ్చు."
        ),
        'hi': (
            "फसल रोगों की पहचान के मुख्य तरीके:\n"
            "1. **पत्तियों की जांच**: यदि पत्तियों के नीचे सफेद या भूरा चूर्ण दिखाई दे तो यह फफूंद रोग है; छल्लेदार भूरे धब्बे झुलसा रोग (Blight) का संकेत हैं।\n"
            "2. **पत्तियों का मुड़ना**: यदि पत्तियां पीली पड़कर मुड़ रही हैं तो यह सफेद मक्खी द्वारा फैलाया वायरस रोग हो सकता है।\n"
            "3. **जड़ व तने की जांच**: यदि तना जमीन के पास से काला पड़ रहा हो तो यह जड़ गलन (Root Rot) है।\n"
            "4. **एग्रीस्मार्ट एआई स्कैनर**: सटीक पहचान के लिए हमारे 'क्रॉप डिजीज डिटेक्शन' पेज पर रोगी पत्ती का फोटो अपलोड करें।"
        )
    }
}

class ChatbotService:
    def __init__(self):
        self.gemini_api_key = os.environ.get('GEMINI_API_KEY', '').strip()

    def query(self, question, language='en'):
        lang = language.lower()
        if lang not in ['en', 'te', 'hi']:
            lang = 'en'

        # Check if Gemini API Key is configured
        if self.gemini_api_key:
            try:
                lang_instruction = {
                    'en': 'Respond in clear, professional English tailored for an Indian farmer.',
                    'te': 'Respond in natural, grammatically correct Telugu (తెలుగు) using simple agricultural vocabulary.',
                    'hi': 'Respond in natural, clear Hindi (हिंदी) using respectful, practical farming vocabulary.'
                }.get(lang, 'Respond in English.')

                system_prompt = (
                    "You are 'AgriSmart AI', an expert agricultural science advisor. "
                    "Provide scientifically sound, practical farming advice on crops, soil nutrients, organic practices, "
                    "pest & disease IPM, weather resilience, and sustainable yield optimization. "
                    "Never recommend banned or hazardous pesticides. Never make unrealistic guaranteed yield claims. "
                    f"{lang_instruction}"
                )

                url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={self.gemini_api_key}"
                payload = {
                    "contents": [{
                        "parts": [
                            {"text": f"System Directive: {system_prompt}\n\nFarmer's Question: {question}"}
                        ]
                    }],
                    "generationConfig": {"temperature": 0.4, "maxOutputTokens": 600}
                }
                resp = requests.post(url, json=payload, timeout=12)
                if resp.status_code == 200:
                    data = resp.json()
                    candidates = data.get('candidates', [])
                    if candidates and 'content' in candidates[0]:
                        ans = candidates[0]['content']['parts'][0]['text']
                        return {
                            'answer': ans,
                            'engine': 'Gemini 1.5 Flash (AI Service)',
                            'is_ai_connected': True,
                            'language': lang
                        }
            except Exception as e:
                print(f"Gemini API query error: {e}. Falling back to Agronomic Expert Engine.")

        # Agronomic Expert Knowledge Engine Fallback
        q_lower = question.lower()
        matched_category = None
        for cat, data in EXPERT_KNOWLEDGE_BASE.items():
            if any(k in q_lower for k in data['keywords']):
                matched_category = cat
                break

        if matched_category:
            answer_text = EXPERT_KNOWLEDGE_BASE[matched_category].get(lang, EXPERT_KNOWLEDGE_BASE[matched_category]['en'])
        else:
            if lang == 'te':
                answer_text = (
                    f"ధన్యవాదాలు! మీ ప్రశ్న: \"{question}\".\n\n"
                    "ఈ విషయమై వ్యవసాయ నిపుణుల సలహా:\n"
                    "1. మీ నేల లక్షణాలు మరియు స్థానిక వాతావరణాన్ని బట్టి సమతుల్య పోషకాలు (NPK) అందించండి.\n"
                    "2. సేంద్రియ పదార్ధాన్ని పెంచడానికి పశువుల ఎరువు లేదా వర్మీకంపోస్ట్ వాడండి.\n"
                    "3. మా పోర్టల్‌లోని 'క్రాప్ రికమండేషన్' మరియు 'సాయిల్ అనాలిసిస్' టూల్స్ ద్వారా మరింత ఖచ్చితమైన విశ్లేషణ పొందవచ్చు.\n"
                    "4. అత్యవసర పురుగుల లేదా తెగుళ్ల సమస్యలకు సమీపంలోని కృషి విజ్ఞాన కేంద్రం (KVK) అధికారులను సంప్రదించండి."
                )
            elif lang == 'hi':
                answer_text = (
                    f"धन्यवाद! आपका प्रश्न: \"{question}\".\n\n"
                    "कृषि वैज्ञानिक मार्गदर्शन:\n"
                    "1. अपनी मिट्टी और जलवायु के अनुकूल फसलों व संतुलित उर्वरक (NPK) का चुनाव करें।\n"
                    "2. जमीन में जैविक कार्बन बढ़ाने के लिए गोबर की सड़ी खाद या केंचुआ खाद का नियमित उपयोग करें।\n"
                    "3. अधिक सटीक सलाह के लिए हमारे 'फसल सिफारिश' और 'मृदा विश्लेषण' मॉड्यूल का उपयोग करें।\n"
                    "4. गंभीर कीट या रोग की स्थिति में अपने नजदीकी कृषि विज्ञान केंद्र (KVK) से संपर्क करें।"
                )
            else:
                answer_text = (
                    f"Thank you for your question: \"{question}\".\n\n"
                    "Agronomic Guidance:\n"
                    "1. Base your crop management on local soil type, irrigation availability, and current seasonal conditions.\n"
                    "2. Maintain balanced nutrition (NPK + micronutrients like Zinc & Boron) to avoid plant stress.\n"
                    "3. Use our interactive 'AI Crop Recommendation' and 'Soil Analysis' modules to get customized reports.\n"
                    "4. For specific crop pest emergencies, verify with your nearest Krishi Vigyan Kendra (KVK) agricultural extension officer."
                )

        engine_note = "AgriSmart Expert Knowledge Base (Pre-configured Agronomic Engine)"
        if not self.gemini_api_key:
            engine_note += " — GEMINI_API_KEY not configured in backend/.env; using validated expert system."

        return {
            'answer': answer_text,
            'engine': engine_note,
            'is_ai_connected': bool(self.gemini_api_key),
            'language': lang
        }

chatbot_service = ChatbotService()
