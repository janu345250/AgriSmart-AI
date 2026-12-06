import json
from datetime import datetime, timezone, date, timedelta
from models import db
from models.models import User, Farm, CropRecommendation, SoilReport, DiseaseScan, FarmingTask, FarmingArticle

def seed_initial_data(app):
    with app.app_context():
        # Check if database already has users
        if User.query.first():
            print("Database already seeded with initial records.")
            return

        print("Seeding initial database records...")

        # 1. Admin User
        admin = User(
            full_name="Dr. Ramesh Sharma (Chief Agronomist)",
            email="admin@agrismart.ai",
            mobile_number="+91 98765 43210",
            state="Andhra Pradesh",
            district="Guntur",
            preferred_language="en",
            role="admin",
            farm_size=25.0,
            farming_experience="15+ yrs",
            main_crops_grown="Cotton, Chilli, Rice"
        )
        admin.set_password("Admin@123")
        db.session.add(admin)

        # 2. Demo Farmer User
        farmer = User(
            full_name="Venkatesh Rao",
            email="farmer@agrismart.ai",
            mobile_number="+91 98480 12345",
            state="Andhra Pradesh",
            district="Guntur",
            preferred_language="te",
            role="farmer",
            farm_size=5.5,
            farming_experience="8 yrs",
            main_crops_grown="Rice, Cotton, Black Gram"
        )
        farmer.set_password("Farmer@123")
        db.session.add(farmer)
        db.session.commit()

        # 3. Demo Farm
        demo_farm = Farm(
            user_id=farmer.id,
            farm_name="Sri Krishna Krishi Kshetram",
            farm_area=5.5,
            area_unit="Acres",
            soil_type="Black Cotton Soil",
            location="Tenali Mandal, Guntur, Andhra Pradesh"
        )
        db.session.add(demo_farm)
        db.session.commit()

        # 4. Verified Farming Knowledge Articles (English, Telugu, Hindi across 9 categories)
        articles_data = [
            {
                'title': 'Deep Summer Plowing and Soil Health Reclamation',
                'category': 'Soil Preparation',
                'summary': 'Exposing soil pathogens and dormant weed seeds to scorching summer heat improves soil aeration and porosity.',
                'content': (
                    "Deep summer plowing (disc plowing up to 25-30 cm) immediately after the Rabi harvest is a cornerstone of integrated pest and weed management.\n\n"
                    "Key Agronomic Benefits:\n"
                    "1. **Pest Destruction**: Dormant pupae of gram pod borer, tobacco caterpillar, and soil nematodes perish when exposed to direct summer solar radiation (>40°C).\n"
                    "2. **Weed Desiccation**: Rhizomes of problematic perennial weeds like Cyperus rotundus (Nutgrass) and Cynodon dactylon (Bermuda grass) dry out completely.\n"
                    "3. **Infiltration Rate**: Hardpan layers formed by continuous shallow tillage are shattered, allowing rainwater infiltration during first monsoon showers.\n\n"
                    "Field Execution Steps:\n"
                    "- Carry out deep plowing across the slope to create ridges that curb surface runoff.\n"
                    "- Apply 8-10 tonnes of FYM per hectare 15 days before pre-monsoon sowing to boost microbial biomass."
                ),
                'language': 'en',
                'read_time': '4 min read',
                'author': 'ICAR Agricultural Extension Team'
            },
            {
                'title': 'భూసార పరీక్ష ప్రాముఖ్యత మరియు మట్టి నమూనాల సేకరణ పద్ధతి',
                'category': 'Soil Preparation',
                'summary': 'శాస్త్రీయ పద్ధతిలో మట్టి నమూనాలు సేకరించి భూసార పరీక్ష చేయించడం ద్వారా అనవసర ఎరువుల ఖర్చు 30% వరకు ఆదా చేయవచ్చు.',
                'content': (
                    "భూసార పరీక్ష అనేది పంటలకు సరైన పోషకాలు అందించడానికి మొదటి మెట్టు.\n\n"
                    "నమూనా సేకరణ పద్ధతి:\n"
                    "1. పొలంలో 'V' ఆకారంలో 15 సెం.మీ (వరికి) లేదా 30 సెం.మీ (పత్తి, పండ్ల తోటలకు) గుంత తీయాలి.\n"
                    "2. గుంత పైనుంచి క్రింది వరకు ఒక సెం.మీ మందంతో మట్టిని గీకి సేకరించాలి.\n"
                    "3. పొలంలో 8-10 చోట్ల సేకరించిన మట్టిని ఒకచోట చేర్చి శుభ్రమైన గోనెసంచిపై బాగా కలపాలి.\n"
                    "4. 'క్వార్టరింగ్' పద్ధతి ద్వారా అర కిలో మట్టిని మిగిల్చి, నీడలో ఆరబెట్టి భూసార పరీక్ష కేంద్రానికి పంపాలి.\n\n"
                    "సూచన: చెట్ల నీడ, కంచె గట్లు, ఎరువుల కుప్పలు ఉన్న ప్రాంతాలలో నమూనాలు తీయరాదు."
                ),
                'language': 'te',
                'read_time': '5 నిమిషాలు',
                'author': 'ఆచార్య ఎన్.జి. రంగా వ్యవసాయ విశ్వవిద్యాలయం'
            },
            {
                'title': 'ಉತ್ತಮ ಬೀಜ ಆಯ್ಕೆ ಮತ್ತು ಬೀಜೋಪಚಾರ ವಿಧಾನಗಳು (Seed Selection & Treatment)',
                'category': 'Seed Selection',
                'summary': 'విత్తన శుద్ధి చేయడం ద్వారా విత్తనం మరియు నేల ద్వారా వ్యాపించే 80% శిలీంధ్ర తెగుళ్లను మొలక దశలోనే అరికట్టవచ్చు.',
                'content': (
                    "ఆరోగ్యకరమైన పంటకు స్వచ్ఛమైన విత్తనం పునాది.\n\n"
                    "విత్తన శుద్ధి సూత్రాలు:\n"
                    "1. **ఉప్పు నీటి ద్రావణం**: వరి విత్తనాలలోని తాలు గింజలను వేరు చేయడానికి 10% ఉప్పు నీటిలో విత్తనాలను ముంచాలి. బరువైన గింజలు అడుగుకు చేరతాయి.\n"
                    "2. **రసాయన శుద్ధి**: కిలో విత్తనానికి 2-3 గ్రాముల కార్బండిజిమ్ లేదా మాంకోజెబ్ పొడిని పట్టించాలి.\n"
                    "3. **జీవ నియంత్రణ**: కిలో విత్తనానికి 10 గ్రాముల ట్రైకోడెర్మా విరిడి లేదా సూడోమోనాస్ బ్యాక్టీరియా కలపడం ద్వారా వేరుకుళ్ళు మరియు ఆకుమచ్చ తెగుళ్లు రావు.\n"
                    "4. **రైజోబియం కల్చర్**: పప్పుధాన్యాల విత్తనాలకు రైజోబియం పట్టించడం వల్ల గాలిలోని నత్రజని వేరు బుడిపెలలో స్థిరీకరించబడుతుంది."
                ),
                'language': 'te',
                'read_time': '4 నిమిషాలు',
                'author': 'కృషి విజ్ఞాన కేంద్రం (KVK)'
            },
            {
                'title': 'उन्नत बीज चयन एवं जैव बीजोपचार की वैज्ञानिक विधियां',
                'category': 'Seed Selection',
                'summary': 'गुणवत्तापूर्ण प्रमाणित बीज चयन और उचित बीजोपचार से अंकुरण क्षमता में 20-25% की वृद्धि और रोगों से सुरक्षा मिलती है।',
                'content': (
                    "स्वस्थ फसल की शुरुआत प्रमाणित और स्वस्थ बीजों से ही होती है।\n\n"
                    "बीजोपचार के मुख्य चरण (FIR क्रम):\n"
                    "1. **Fungicide (फफूंदनाशक)**: सबसे पहले बीजों को कार्बेंडाजिम या थीरम (2.5 ग्राम/किग्रा) से उपचारित करें।\n"
                    "2. **Insecticide (कीटनाशक)**: दीमक व रसचूसक कीटों से सुरक्षा के लिए इमिडाक्लोप्रिड (3 मिली/किग्रा) लगाएं।\n"
                    "3. **Rhizobium / PSB (जैव उर्वरक)**: दलहनी फसलों में राइजोबियम कल्चर (20 ग्राम/किग्रा) से अंतिम उपचार करें।\n\n"
                    "उपचारित बीजों को हमेशा छांव में सुखाकर ही बुआई करें, धूप में सीधे न रखें।"
                ),
                'language': 'hi',
                'read_time': '5 मिनट',
                'author': 'भारतीय कृषि अनुसंधान संस्थान (IARI)'
            },
            {
                'title': 'Precision Micro-Irrigation: Drip and Sprinkler Optimization',
                'category': 'Irrigation',
                'summary': 'Micro-irrigation saves up to 45% water, lowers weed pressure, and delivers dissolved nutrients straight to the root zone.',
                'content': (
                    "Drip fertigation optimizes water use efficiency (WUE) to over 90% compared to traditional flood irrigation (35-45%).\n\n"
                    "Best Operating Practices:\n"
                    "1. **Pressure Regulation**: Maintain 1.0 to 1.5 kg/cm² operating pressure across inline lateral pipes.\n"
                    "2. **Acid Flushing**: Inject phosphoric acid or hydrochloric acid (pH 4.0) once every 45 days to dissolve calcium carbonate emitter clogs.\n"
                    "3. **Soil Moisture Sensor**: Install tensiometers at 15 cm and 30 cm depths to trigger irrigation when soil matric suction crosses 30 kPa."
                ),
                'language': 'en',
                'read_time': '6 min read',
                'author': 'Water Technology Centre'
            },
            {
                'title': 'Integrated Pest Management (IPM) for Sucking Pests in Cotton',
                'category': 'Pest Management',
                'summary': 'Combining pheromone traps, border barrier crops, and bio-pesticides minimizes chemical spraying and protects natural predators.',
                'content': (
                    "Cotton sucking pests (jassids, aphids, thrips, and whiteflies) can devastate squaring if addressed with indiscriminate sprays.\n\n"
                    "IPM Protocol:\n"
                    "1. **Border Barrier**: Plant 2-3 rows of maize, sorghum, or pearl millet around cotton borders to harbor predatory spiders and ladybird beetles.\n"
                    "2. **Sticky Traps**: Install 10 yellow and 10 blue sticky traps per acre at crop canopy level.\n"
                    "3. **Bio-agent**: Spray Neem Seed Kernel Extract (NSKE 5%) or Verticillium lecanii at initial nymph emergence."
                ),
                'language': 'en',
                'read_time': '5 min read',
                'author': 'Central Institute for Cotton Research'
            },
            {
                'title': 'సేంద్రియ వ్యవసాయంలో జీవామృతం మరియు పంచగవ్య తయారీ విధానం',
                'category': 'Organic Farming',
                'summary': 'దేశవాళీ ఆవు పేడ మరియు మూత్రంతో తయారుచేసే జీవామృతం నేలలోని వానపాములు మరియు సూక్ష్మజీవుల సంఖ్యను విశేషంగా పెంచుతుంది.',
                'content': (
                    "జీవామృతం తయారుచేయు పద్ధతి (ఒక ఎకరాకు):\n"
                    "కావలసిన పదార్థాలు:\n"
                    "- 10 కిలోల తాజా దేశీ ఆవు పేడ\n"
                    "- 10 లీటర్ల దేశీ ఆవు మూత్రం\n"
                    "- 2 కిలోల నల్ల బెల్లం\n"
                    "- 2 కిలోల పప్పుధాన్యాల పిండి (శనగ/మినుము)\n"
                    "- గుప్పెడు పొలం గట్టు మట్టి\n"
                    "- 200 లీటర్ల నీరు\n\n"
                    "తయారీ విధానం: వీటన్నింటినీ ఒక డ్రమ్ములో వేసి కర్రతో సవ్యదిశలో బాగా కలపాలి. గోనెసంచి కప్పి 48-72 గంటలు నీడలో ఉంచాలి. ఉదయం, సాయంత్రం 2 నిమిషాలు కలపాలి. 4వ రోజున సాగునీటితో పాటు లేదా పిచికారీ ద్వారా పొలానికి అందించాలి."
                ),
                'language': 'te',
                'read_time': '6 నిమిషాలు',
                'author': 'సుభాష్ పాలేకర్ సహజ వ్యవసాయ నిపుణులు'
            },
            {
                'title': 'రబీ మరియు ఖరీఫ్ పంటల కాల నిర్ణయం మరియు యాజమాన్యం',
                'category': 'Seasonal Farming',
                'summary': 'వాతావరణ మార్పులకు అనుగుణంగా విత్తే సమయాన్ని సర్దుబాటు చేయడం ద్వారా దిగుబడి నష్టాలను సమర్థవంతంగా నివారించవచ్చు.',
                'content': (
                    "ముఖ్యమైన పంటల సీజన్ సూచనలు:\n"
                    "1. **ఖరీఫ్ (జూన్ - అక్టోబర్)**: తొలకరి వర్షాలు పడగానే దుక్కులు సిద్ధం చేసుకోవాలి. పత్తి, వరి, మొక్కజొన్న, కంది పంటలకు అనుకూలం.\n"
                    "2. **రబీ (అక్టోబర్ - మార్చి)**: అక్టోబర్ చివరి నుండి నవంబర్ మధ్యలో శనగ, మినుము, జొన్న, పొద్దుతిరుగుడు విత్తుకోవాలి.\n"
                    "3. **జాయద్ / ఎండకాలం (ఫిబ్రవరి - మే)**: నీటి వసతి ఉన్న రైతులు నువ్వులు, పుచ్చకాయ, దోస మరియు వేసవి పెసర సాగు చేయవచ్చు."
                ),
                'language': 'te',
                'read_time': '5 నిమిషాలు',
                'author': 'వ్యవసాయ పరిశోధనా కేంద్రం'
            },
            {
                'title': 'अनाज का वैज्ञानिक भंडारण एवं कीट नियंत्रण',
                'category': 'Harvesting and Storage',
                'summary': 'कटाई के बाद अनाज को 10-12% नमी तक सुखाकर भंडारण करने से घुन (Weevil) और फफूंद से 100% सुरक्षा मिलती है।',
                'content': (
                    "अनाज भंडारण की वैज्ञानिक सावधानियां:\n"
                    "1. **नमी नियंत्रण**: भंडारण से पहले अनाज को कड़ी धूप में सुखाकर नमी 10% से नीचे लाएं।\n"
                    "2. **भंडारण कक्ष स्वच्छता**: गोदाम की दीवारों की दरारें भरें और मैलाथियान 50% ईसी (3 मिली/लीटर) का छिड़काव करें।\n"
                    "3. **नीम की पत्तियों का प्रयोग**: धातु की कोठियों या जूट की बोरियों में सूखी नीम की पत्तियां (2 किग्रा प्रति क्विंटल) मिलाएं।\n"
                    "4. **हवा बंद साइलो**: नमी और कीटों से सुरक्षा के लिए पक्के स्टील साइलो ड्रम का प्रयोग सबसे सुरक्षित है।"
                ),
                'language': 'hi',
                'read_time': '4 मिनट',
                'author': 'राष्ट्रीय कृषि विस्तार एवं भंडारण निदेशालय'
            }
        ]

        for art in articles_data:
            article = FarmingArticle(
                title=art['title'],
                category=art['category'],
                summary=art['summary'],
                content=art['content'],
                language=art['language'],
                read_time=art['read_time'],
                author=art['author']
            )
            db.session.add(article)

        db.session.commit()

        # 5. Sample Crop Recommendation Record for Demo Farmer
        sample_rec = CropRecommendation(
            user_id=farmer.id,
            farm_id=demo_farm.id,
            nitrogen=85.0,
            phosphorus=48.0,
            potassium=42.0,
            soil_ph=6.8,
            temperature=26.5,
            humidity=82.0,
            rainfall=210.0,
            recommended_crops=json.dumps([
                {
                    'crop_key': 'rice',
                    'name': 'Rice (Paddy)',
                    'category': 'Cereals',
                    'confidence': 94.2,
                    'suitability_score': '94.2%',
                    'season': 'Kharif (June - November)',
                    'water_requirement': 'High (Standing water 5-10 cm)',
                    'soil_requirement': 'Clayey loam or alluvial soils with high water retention capacity',
                    'growth_duration': '110 - 150 days',
                    'reasons': [
                        'Optimal soil nitrogen reserves support robust canopy development.',
                        'Rainfall (210 mm) provides ideal moisture conditions for Rice (Paddy).',
                        'Neutral soil pH (6.8) enables optimal macro & micronutrient availability.'
                    ],
                    'guidance': 'Maintain puddle soil conditions during transplanting. Split nitrogen into basal, tillering, and panicle initiation.'
                },
                {
                    'crop_key': 'jute',
                    'name': 'Jute (Golden Fiber)',
                    'category': 'Fiber Crop',
                    'confidence': 88.5,
                    'suitability_score': '88.5%',
                    'season': 'Kharif (March - August)',
                    'water_requirement': 'High rainfall and warm humid monsoon climate',
                    'soil_requirement': 'Alluvial silt deposited plain soils',
                    'growth_duration': '120 - 150 days',
                    'reasons': ['High rainfall and humidity match fiber retting requirements.'],
                    'guidance': 'Harvest at 50% flowering stage for optimal tensile fiber strength.'
                },
                {
                    'crop_key': 'maize',
                    'name': 'Maize (Corn)',
                    'category': 'Cereals / Coarse Grains',
                    'confidence': 79.1,
                    'suitability_score': '79.1%',
                    'season': 'Kharif, Rabi, and Spring',
                    'water_requirement': 'Moderate (500 - 800 mm)',
                    'soil_requirement': 'Well-drained fertile loamy soils with neutral pH',
                    'growth_duration': '90 - 120 days',
                    'reasons': ['Favorable temperature and nutrient indices support vegetative canopy.'],
                    'guidance': 'Avoid waterlogging at flowering and grain formation.'
                }
            ]),
            model_version='v1.0-rf'
        )
        db.session.add(sample_rec)

        # 6. Sample Soil Report Record
        sample_soil = SoilReport(
            user_id=farmer.id,
            farm_id=demo_farm.id,
            nitrogen=320.0,
            phosphorus=32.0,
            potassium=180.0,
            soil_ph=7.2,
            additional_measurements=json.dumps({
                'soil_type': 'Black Cotton Soil',
                'electrical_conductivity': 0.85,
                'organic_carbon': 0.62,
                'location': 'Tenali Mandal, Guntur, AP'
            }),
            analysis_result=json.dumps({
                'overall_score': 88,
                'ph_analysis': {'value': 7.2, 'status': 'Neutral (Optimal)', 'advice': 'Ideal neutral pH. Maximizes bioavailability of nutrients.'},
                'nitrogen_analysis': {'value': 320.0, 'status': 'Medium (Sufficient)', 'advice': 'Adequate available nitrogen.'},
                'phosphorus_analysis': {'value': 32.0, 'status': 'Medium', 'advice': 'Satisfactory phosphorus levels.'},
                'potassium_analysis': {'value': 180.0, 'status': 'Medium', 'advice': 'Normal potassium availability.'},
                'suitable_crops': ['Rice', 'Cotton', 'Maize', 'Chickpea', 'Chilli'],
                'suggestions': [
                    'Soil pH is 7.2 (Neutral). Ideal conditions for nutrient uptake.',
                    'Available Nitrogen is 320 kg/ha (Medium). Adequate for vegetative phase.',
                    'Maintain regular addition of 4 tonnes of FYM per acre to boost organic carbon beyond 0.75%.'
                ]
            })
        )
        db.session.add(sample_soil)

        # 7. Sample Disease Scan Record
        sample_scan = DiseaseScan(
            user_id=farmer.id,
            crop_type='Tomato',
            image_reference='/samples/tomato_leaf_sample.jpg',
            predicted_class='Tomato Early Blight (Alternaria solani)',
            confidence_score=93.4,
            model_version='v1.2-plant-vision',
            details=json.dumps({
                'symptoms': [
                    'Concentric target-like rings (dark brown/black spots) on older leaves.',
                    'Surrounding yellow halo around circular lesions.',
                    'Premature leaf defoliation starting from the lower canopy.'
                ],
                'organic_treatment': 'Apply neem oil (0.5%) or copper hydroxide spray early in the morning.',
                'chemical_treatment': 'Foliar application of Mancozeb 75% WP (2 g/L) at first symptom onset.',
                'prevention': [
                    'Practice minimum 2-3 year crop rotation with non-solanaceous crops.',
                    'Use drip irrigation instead of overhead sprinklers to keep foliage dry.'
                ],
                'expert_advisory': 'Consult local extension officer if more than 20% of leaf area is affected.',
                'is_healthy': False
            })
        )
        db.session.add(sample_scan)

        # 8. Sample Farming Tasks
        today = date.today()
        sample_tasks = [
            FarmingTask(
                user_id=farmer.id,
                farm_id=demo_farm.id,
                crop="Rice (Paddy)",
                title="Panicle Initiation Irrigation Check",
                description="Ensure 3-5 cm shallow standing water during early panicle boot stage.",
                task_category="irrigation",
                priority="high",
                due_date=today + timedelta(days=2),
                status="pending"
            ),
            FarmingTask(
                user_id=farmer.id,
                farm_id=demo_farm.id,
                crop="Rice (Paddy)",
                title="Top-dress Potassium & Urea Split",
                description="Apply 15 kg MOP + 20 kg Urea per acre under moist non-flooded conditions.",
                task_category="fertilizer",
                priority="medium",
                due_date=today + timedelta(days=6),
                status="pending"
            ),
            FarmingTask(
                user_id=farmer.id,
                farm_id=demo_farm.id,
                crop="Cotton",
                title="Scout for Whitefly & Sticky Trap Installation",
                description="Install 10 yellow sticky cards per acre to monitor sucking pest thresholds.",
                task_category="spray",
                priority="high",
                due_date=today + timedelta(days=10),
                status="pending"
            ),
            FarmingTask(
                user_id=farmer.id,
                farm_id=demo_farm.id,
                crop="Rice (Paddy)",
                title="Seed Treatment with Carbendazim & Trichoderma",
                description="Completed certified seed soaking and shade drying prior to nursery sowing.",
                task_category="seed",
                priority="medium",
                due_date=today - timedelta(days=25),
                status="completed"
            )
        ]
        for t in sample_tasks:
            db.session.add(t)

        db.session.commit()
        print("Database seeded successfully with Demo accounts, Knowledge articles, and sample records!")

if __name__ == '__main__':
    from app import create_app
    app = create_app()
    seed_initial_data(app)
