"""
AgriSmart AI Fertilizer Recommendation & Nutrient Advisory Engine
Based on Indian Council of Agricultural Research (ICAR) & State Agricultural University Guidelines.
"""

# Benchmark target N-P-K nutrient values (kg/hectare) for major field and horticultural crops
CROP_NUTRIENT_TARGETS = {
    'rice': {'N': 100, 'P': 50, 'K': 50, 'name': 'Rice (Paddy)'},
    'wheat': {'N': 120, 'P': 60, 'K': 40, 'name': 'Wheat'},
    'maize': {'N': 120, 'P': 60, 'K': 40, 'name': 'Maize (Corn)'},
    'cotton': {'N': 120, 'P': 60, 'K': 60, 'name': 'Cotton'},
    'sugarcane': {'N': 250, 'P': 100, 'K': 120, 'name': 'Sugarcane'},
    'chickpea': {'N': 25, 'P': 50, 'K': 25, 'name': 'Chickpea (Gram)'},
    'pigeonpeas': {'N': 25, 'P': 50, 'K': 25, 'name': 'Pigeon Pea (Arhar)'},
    'groundnut': {'N': 25, 'P': 50, 'K': 75, 'name': 'Groundnut'},
    'soybean': {'N': 30, 'P': 60, 'K': 40, 'name': 'Soybean'},
    'potato': {'N': 150, 'P': 100, 'K': 120, 'name': 'Potato'},
    'tomato': {'N': 120, 'P': 80, 'K': 100, 'name': 'Tomato'},
    'chilli': {'N': 100, 'P': 50, 'K': 50, 'name': 'Chilli / Pepper'},
    'onion': {'N': 100, 'P': 50, 'K': 80, 'name': 'Onion'},
    'banana': {'N': 200, 'P': 60, 'K': 300, 'name': 'Banana'},
    'mango': {'N': 100, 'P': 50, 'K': 100, 'name': 'Mango'}
}

# Standard fertilizer contents:
# Urea: 46% N
# DAP (Diammonium Phosphate): 18% N, 46% P2O5
# SSP (Single Super Phosphate): 16% P2O5, 11% S
# MOP (Muriate of Potash): 60% K2O
# Zinc Sulfate: 21% Zn or 33% Zn

def recommend_fertilizer(crop_name, growth_stage, n_soil, p_soil, k_soil, farm_area=1.0, area_unit='Acres', soil_type='Loamy'):
    crop_key = crop_name.lower().strip()
    target = CROP_NUTRIENT_TARGETS.get(crop_key, {'N': 100, 'P': 50, 'K': 50, 'name': crop_name.capitalize()})

    # Convert area to hectares (1 acre = 0.404686 hectares)
    area_factor = 0.4047 if 'acre' in area_unit.lower() else 1.0
    effective_ha = farm_area * area_factor

    # Evaluate Deficiencies / Surpluses
    # Normal agricultural soil rating ranges (in kg/ha or test index):
    # Low: N < 280 (or test < 60), P < 10 (or test < 30), K < 110 (or test < 35)
    n_diff = target['N'] - n_soil
    p_diff = target['P'] - p_soil
    k_diff = target['K'] - k_soil

    deficiencies = []
    status = {'nitrogen': 'Balanced', 'phosphorus': 'Balanced', 'potassium': 'Balanced'}

    if n_diff > 15:
        deficiencies.append({
            'nutrient': 'Nitrogen (N)',
            'status': 'Deficient',
            'severity': 'High' if n_diff > 40 else 'Moderate',
            'symptoms': 'Yellowing of older lower leaves (chlorosis), stunted vegetative growth, low tillering.'
        })
        status['nitrogen'] = 'Deficient'
    elif n_diff < -25:
        status['nitrogen'] = 'Excess'
        deficiencies.append({
            'nutrient': 'Nitrogen (N)',
            'status': 'Excess',
            'severity': 'Moderate',
            'symptoms': 'Excessive dark green foliage, delayed crop maturity, increased pest susceptibility.'
        })

    if p_diff > 10:
        deficiencies.append({
            'nutrient': 'Phosphorus (P)',
            'status': 'Deficient',
            'severity': 'High' if p_diff > 25 else 'Moderate',
            'symptoms': 'Purplish or bronze discoloration along leaf margins, weak root branching, poor flowering.'
        })
        status['phosphorus'] = 'Deficient'

    if k_diff > 10:
        deficiencies.append({
            'nutrient': 'Potassium (K)',
            'status': 'Deficient',
            'severity': 'High' if k_diff > 25 else 'Moderate',
            'symptoms': 'Marginal leaf scorch, curling of leaf tips, poor drought resistance, reduced grain weight.'
        })
        status['potassium'] = 'Deficient'

    # Growth stage specific split application guidance
    stage = growth_stage.lower()
    split_info = {}
    if 'basal' in stage or 'sowing' in stage or 'planting' in stage:
        split_info = {
            'stage_name': 'Basal (At Sowing/Transplanting)',
            'n_pct': 33, 'p_pct': 100, 'k_pct': 50,
            'guidance': 'Apply 1/3rd of total Nitrogen and entire quantity of Phosphorus and 50% Potassium before final harrowing.'
        }
    elif 'vegetative' in stage or 'tillering' in stage:
        split_info = {
            'stage_name': 'Vegetative / Active Tillering',
            'n_pct': 33, 'p_pct': 0, 'k_pct': 0,
            'guidance': 'Top dress remaining Nitrogen (1/3rd) after weeding and ensure sufficient soil moisture.'
        }
    elif 'flowering' in stage or 'panicle' in stage or 'grain' in stage:
        split_info = {
            'stage_name': 'Panicle Initiation / Flowering',
            'n_pct': 34, 'p_pct': 0, 'k_pct': 50,
            'guidance': 'Apply final split of Nitrogen and remaining Potassium to support grain filling and fruit size.'
        }
    else:
        split_info = {
            'stage_name': 'General Maintenance / Standard Schedule',
            'n_pct': 50, 'p_pct': 100, 'k_pct': 50,
            'guidance': 'Split nitrogen application into 2-3 installments to avoid leaching losses.'
        }

    # Calculate practical chemical fertilizer quantities based on deficit
    recommendations = []
    if n_diff > 0:
        # Urea needed (Urea has 46% N) -> kg Urea = N_diff / 0.46
        urea_needed_per_ha = max(0.0, n_diff / 0.46)
        total_urea = round(urea_needed_per_ha * effective_ha, 1)
        recommendations.append({
            'fertilizer': 'Urea (46% N)',
            'dosage': f"{total_urea} kg for total area ({round(urea_needed_per_ha * (0.4047 if 'acre' in area_unit.lower() else 1.0), 1)} kg/{area_unit.rstrip('s')})",
            'application_method': 'Split into 2-3 top dressings under moist soil conditions.',
            'purpose': 'Rapid replenishment of canopy nitrogen reserves.'
        })

    if p_diff > 0:
        # DAP (46% P2O5) or SSP (16% P2O5)
        dap_needed_per_ha = max(0.0, p_diff / 0.46)
        total_dap = round(dap_needed_per_ha * effective_ha, 1)
        recommendations.append({
            'fertilizer': 'DAP (Diammonium Phosphate) or SSP (Single Super Phosphate)',
            'dosage': f"{total_dap} kg DAP (or {round(total_dap * 2.8, 1)} kg SSP)",
            'application_method': 'Apply 100% as basal dose placed 3-5 cm below seed depth.',
            'purpose': 'Promotes deep root proliferation and vigorous early establishment.'
        })

    if k_diff > 0:
        # MOP (60% K2O)
        mop_needed_per_ha = max(0.0, k_diff / 0.60)
        total_mop = round(mop_needed_per_ha * effective_ha, 1)
        recommendations.append({
            'fertilizer': 'Muriate of Potash (MOP - 60% K2O)',
            'dosage': f"{total_mop} kg for total area",
            'application_method': 'Incorporate half at basal and half during fruit/grain setting.',
            'purpose': 'Enhances drought resistance, stem strength, and disease tolerance.'
        })

    # Organic Recommendations
    organic_alternatives = [
        {
            'name': 'Well-Decomposed Farmyard Manure (FYM)',
            'dosage': f"{round(5 * effective_ha, 1)} tonnes (approx 2 tonnes per acre)",
            'benefits': 'Restores beneficial microflora, improves cation exchange capacity (CEC), and conserves soil moisture.'
        },
        {
            'name': 'Vermicompost + Neem Cake blend',
            'dosage': f"{round(1.5 * effective_ha, 1)} tonnes vermicompost + 200 kg neem cake",
            'benefits': 'Slow-release organic nutrition and acts as a biological repellent against root nematodes and termites.'
        },
        {
            'name': 'Biofertilizers (Azotobacter / Rhizobium & PSB)',
            'dosage': '2 kg/acre each mixed with 50 kg compost',
            'benefits': 'Solubilizes fixed phosphorus and fixes atmospheric nitrogen naturally.'
        }
    ]

    precautions = [
        "Never broadcast Urea or DAP on waterlogged or completely dry topsoil without immediate mixing.",
        "Maintain a safe distance of 5-8 cm between concentrated fertilizer granules and germinating seed embryos.",
        "Perform a micro-nutrient check (especially Zinc and Boron) if crop shows interveinal chlorosis despite adequate NPK.",
        "Avoid excessive nitrogen application in rainy weather as it invites fungal blast, sheath blight, and leaf folder insects."
    ]

    disclaimer = (
        "IMPORTANT AGRONOMIC NOTICE: Fertilizer dosages provided are scientific estimates derived from standard ICAR "
        "crop guidelines and the provided soil parameters. Actual nutrient absorption varies according to soil organic matter, "
        "irrigation quality, soil pH, and specific seed hybrid. For commercial operations, consult your local Krishi Vigyan "
        "Kendra (KVK) or certified agricultural extension officer."
    )

    return {
        'crop': target['name'],
        'growth_stage': split_info['stage_name'],
        'stage_guidance': split_info['guidance'],
        'nutrient_status': status,
        'deficiencies': deficiencies,
        'recommended_products': recommendations,
        'organic_amendments': organic_alternatives,
        'precautions': precautions,
        'disclaimer': disclaimer,
        'target_requirements': target,
        'soil_analysis_input': {'N': n_soil, 'P': p_soil, 'K': k_soil, 'soil_type': soil_type}
    }
