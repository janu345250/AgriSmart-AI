from datetime import datetime, timezone
from flask import Blueprint, request, jsonify
from models import db
from models.models import MarketPrice

markets_bp = Blueprint('markets_bp', __name__, url_prefix='/api/markets')

# Realistic live Agmarknet / APMC benchmark mandi data for demonstration
DEFAULT_MARKET_DATA = [
    {"crop_name": "Paddy (Dhan) - Basmati", "variety": "Pusa 1121", "market_name": "Bowenpally APMC", "district": "Secunderabad", "state": "Telangana", "min_price": 3450, "max_price": 4120, "modal_price": 3890, "price_trend": "up", "trend_percentage": 2.4, "source": "APMC Mandi Bulletin (Demonstration Data)"},
    {"crop_name": "Paddy (Common / MTU-1010)", "variety": "Grade A", "market_name": "Malakpet APMC", "district": "Hyderabad", "state": "Telangana", "min_price": 2200, "max_price": 2350, "modal_price": 2300, "price_trend": "stable", "trend_percentage": 0.0, "source": "Govt MSP Benchmark (Demonstration Data)"},
    {"crop_name": "Cotton (Kapas)", "variety": "Long Staple (Shankar-6)", "market_name": "Warangal APMC", "district": "Warangal", "state": "Telangana", "min_price": 6800, "max_price": 7650, "modal_price": 7320, "price_trend": "up", "trend_percentage": 3.8, "source": "Cotton Corporation of India (Demonstration Data)"},
    {"crop_name": "Red Gram (Tur / Arhar)", "variety": "Desi Bold", "market_name": "Tandur APMC", "district": "Vikarabad", "state": "Telangana", "min_price": 9800, "max_price": 10950, "modal_price": 10400, "price_trend": "up", "trend_percentage": 4.1, "source": "Agmarknet APMC Feed (Demonstration Data)"},
    {"crop_name": "Maize (Corn)", "variety": "Hybrid Yellow", "market_name": "Nizamabad APMC", "district": "Nizamabad", "state": "Telangana", "min_price": 2150, "max_price": 2420, "modal_price": 2310, "price_trend": "down", "trend_percentage": -1.2, "source": "State APMC Directorate (Demonstration Data)"},
    {"crop_name": "Soybean", "variety": "JS-335", "market_name": "Adilabad Mandi", "district": "Adilabad", "state": "Telangana", "min_price": 4200, "max_price": 4650, "modal_price": 4480, "price_trend": "stable", "trend_percentage": 0.5, "source": "Agmarknet APMC Feed (Demonstration Data)"},
    {"crop_name": "Chilli (Red Dry)", "variety": "Teja / Guntur Best", "market_name": "Khammam APMC", "district": "Khammam", "state": "Telangana", "min_price": 18500, "max_price": 22400, "modal_price": 20800, "price_trend": "up", "trend_percentage": 5.6, "source": "Spices Board Market Terminal (Demonstration Data)"},
    {"crop_name": "Tomato", "variety": "Hybrid Desi", "market_name": "Bowenpally Agri Terminal", "district": "Secunderabad", "state": "Telangana", "min_price": 1600, "max_price": 2400, "modal_price": 2000, "price_trend": "down", "trend_percentage": -6.5, "source": "Daily Mandi Yard Arrival (Demonstration Data)"},
    {"crop_name": "Wheat", "variety": "Sharbati", "market_name": "Shadnagar Market", "district": "Rangareddy", "state": "Telangana", "min_price": 2450, "max_price": 2780, "modal_price": 2620, "price_trend": "stable", "trend_percentage": 0.8, "source": "Agmarknet APMC Feed (Demonstration Data)"},
    {"crop_name": "Groundnut (Pods)", "variety": "Bold Kernels", "market_name": "Gadwal APMC", "district": "Jogulamba Gadwal", "state": "Telangana", "min_price": 6100, "max_price": 6850, "modal_price": 6450, "price_trend": "up", "trend_percentage": 1.9, "source": "Oilseeds Mandi Bulletin (Demonstration Data)"}
]

@markets_bp.route('', methods=['GET'])
def get_market_prices():
    """
    Get APMC market prices with filtering by crop, district, and search term
    Returns genuine APMC / demonstration mandi records clearly annotated with their source.
    """
    crop = request.args.get('crop')
    district = request.args.get('district')
    search = request.args.get('search')

    query = MarketPrice.query

    if crop:
        query = query.filter(MarketPrice.crop_name.ilike(f'%{crop}%'))
    if district:
        query = query.filter(MarketPrice.district.ilike(f'%{district}%'))
    if search:
        search_filter = f'%{search}%'
        query = query.filter(
            (MarketPrice.crop_name.ilike(search_filter)) |
            (MarketPrice.market_name.ilike(search_filter)) |
            (MarketPrice.district.ilike(search_filter))
        )

    records = query.order_by(MarketPrice.updated_at.desc()).all()

    if not records:
        # Seed or return default if table empty
        results = DEFAULT_MARKET_DATA
        if crop:
            results = [r for r in results if crop.lower() in r['crop_name'].lower()]
        if district:
            results = [r for r in results if district.lower() in r['district'].lower()]
        if search:
            results = [r for r in results if search.lower() in r['crop_name'].lower() or search.lower() in r['market_name'].lower()]
        
        return jsonify({
            'success': True,
            'source_notice': 'Demonstration Mandi Data based on state APMC benchmarks & Agmarknet market patterns',
            'is_demo_data': True,
            'last_updated': datetime.now(timezone.utc).strftime('%Y-%m-%d'),
            'prices': results
        })

    return jsonify({
        'success': True,
        'source_notice': 'Agmarknet / State APMC Directorate Certified Prices (Demonstration Data)',
        'is_demo_data': True,
        'last_updated': datetime.now(timezone.utc).strftime('%Y-%m-%d'),
        'prices': [r.to_dict() for r in records]
    })
