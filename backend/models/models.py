import json
from datetime import datetime, timezone
from werkzeug.security import generate_password_hash, check_password_hash
from . import db

class User(db.Model):
    __tablename__ = 'users'

    id = db.Column(db.Integer, primary_key=True)
    full_name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(256), nullable=False)
    mobile_number = db.Column(db.String(20), nullable=True)
    state = db.Column(db.String(80), nullable=True)
    district = db.Column(db.String(80), nullable=True)
    preferred_language = db.Column(db.String(20), default='en')  # 'en', 'te', 'hi'
    role = db.Column(db.String(20), default='farmer')  # 'farmer', 'admin'
    farm_size = db.Column(db.Float, nullable=True)  # in acres
    farming_experience = db.Column(db.String(50), nullable=True)  # '< 2 yrs', '2-5 yrs', '5+ yrs'
    main_crops_grown = db.Column(db.String(255), nullable=True)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    # Relationships
    farms = db.relationship('Farm', backref='user', lazy=True, cascade='all, delete-orphan')
    crop_recommendations = db.relationship('CropRecommendation', backref='user', lazy=True, cascade='all, delete-orphan')
    soil_reports = db.relationship('SoilReport', backref='user', lazy=True, cascade='all, delete-orphan')
    disease_scans = db.relationship('DiseaseScan', backref='user', lazy=True, cascade='all, delete-orphan')
    tasks = db.relationship('FarmingTask', backref='user', lazy=True, cascade='all, delete-orphan')
    saved_articles = db.relationship('SavedArticle', backref='user', lazy=True, cascade='all, delete-orphan')
    chat_history = db.relationship('ChatHistory', backref='user', lazy=True, cascade='all, delete-orphan')

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            'id': self.id,
            'full_name': self.full_name,
            'email': self.email,
            'mobile_number': self.mobile_number,
            'state': self.state,
            'district': self.district,
            'preferred_language': self.preferred_language,
            'role': self.role,
            'farm_size': self.farm_size,
            'farming_experience': self.farming_experience,
            'main_crops_grown': self.main_crops_grown,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


class Farm(db.Model):
    __tablename__ = 'farms'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False, index=True)
    farm_name = db.Column(db.String(100), nullable=False)
    farm_area = db.Column(db.Float, nullable=False)
    area_unit = db.Column(db.String(20), default='Acres')  # 'Acres', 'Hectares', 'Guntas'
    soil_type = db.Column(db.String(50), nullable=True)  # 'Alluvial', 'Black', 'Red', 'Laterite', etc.
    location = db.Column(db.String(150), nullable=True)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    # Relationships
    tasks = db.relationship('FarmingTask', backref='farm', lazy=True, cascade='all, delete-orphan')

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'farm_name': self.farm_name,
            'farm_area': self.farm_area,
            'area_unit': self.area_unit,
            'soil_type': self.soil_type,
            'location': self.location,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


class CropRecommendation(db.Model):
    __tablename__ = 'crop_recommendations'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False, index=True)
    farm_id = db.Column(db.Integer, db.ForeignKey('farms.id', ondelete='SET NULL'), nullable=True)
    nitrogen = db.Column(db.Float, nullable=False)
    phosphorus = db.Column(db.Float, nullable=False)
    potassium = db.Column(db.Float, nullable=False)
    soil_ph = db.Column(db.Float, nullable=False)
    temperature = db.Column(db.Float, nullable=False)
    humidity = db.Column(db.Float, nullable=False)
    rainfall = db.Column(db.Float, nullable=False)
    recommended_crops = db.Column(db.Text, nullable=False)  # JSON-encoded array of recommendations
    model_version = db.Column(db.String(50), default='v1.0-rf')
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def get_recommended_crops(self):
        try:
            return json.loads(self.recommended_crops)
        except Exception:
            return []

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'farm_id': self.farm_id,
            'nitrogen': self.nitrogen,
            'phosphorus': self.phosphorus,
            'potassium': self.potassium,
            'soil_ph': self.soil_ph,
            'temperature': self.temperature,
            'humidity': self.humidity,
            'rainfall': self.rainfall,
            'recommended_crops': self.get_recommended_crops(),
            'model_version': self.model_version,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


class SoilReport(db.Model):
    __tablename__ = 'soil_reports'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False, index=True)
    farm_id = db.Column(db.Integer, db.ForeignKey('farms.id', ondelete='SET NULL'), nullable=True)
    nitrogen = db.Column(db.Float, nullable=False)
    phosphorus = db.Column(db.Float, nullable=False)
    potassium = db.Column(db.Float, nullable=False)
    soil_ph = db.Column(db.Float, nullable=False)
    additional_measurements = db.Column(db.Text, nullable=True)  # JSON {soil_type, ec, oc, location}
    analysis_result = db.Column(db.Text, nullable=False)  # JSON structure with ratings, suggestions, deficiencies
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def get_additional(self):
        try:
            return json.loads(self.additional_measurements) if self.additional_measurements else {}
        except Exception:
            return {}

    def get_analysis(self):
        try:
            return json.loads(self.analysis_result) if self.analysis_result else {}
        except Exception:
            return {}

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'farm_id': self.farm_id,
            'nitrogen': self.nitrogen,
            'phosphorus': self.phosphorus,
            'potassium': self.potassium,
            'soil_ph': self.soil_ph,
            'additional_measurements': self.get_additional(),
            'analysis_result': self.get_analysis(),
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


class DiseaseScan(db.Model):
    __tablename__ = 'disease_scans'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False, index=True)
    crop_type = db.Column(db.String(80), nullable=False)
    image_reference = db.Column(db.String(255), nullable=False)
    predicted_class = db.Column(db.String(120), nullable=False)
    confidence_score = db.Column(db.Float, nullable=False)
    model_version = db.Column(db.String(50), default='v1.0-cv')
    details = db.Column(db.Text, nullable=True)  # JSON with symptoms, remedies, prevention
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def get_details(self):
        try:
            return json.loads(self.details) if self.details else {}
        except Exception:
            return {}

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'crop_type': self.crop_type,
            'image_reference': self.image_reference,
            'predicted_class': self.predicted_class,
            'confidence_score': round(self.confidence_score, 4),
            'model_version': self.model_version,
            'details': self.get_details(),
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


class FarmingTask(db.Model):
    __tablename__ = 'farming_tasks'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False, index=True)
    farm_id = db.Column(db.Integer, db.ForeignKey('farms.id', ondelete='SET NULL'), nullable=True)
    crop = db.Column(db.String(80), nullable=True)
    title = db.Column(db.String(150), nullable=False)
    description = db.Column(db.Text, nullable=True)
    task_category = db.Column(db.String(50), default='general')  # irrigation, fertilizer, spray, harvest, general
    priority = db.Column(db.String(20), default='medium')  # low, medium, high
    due_date = db.Column(db.Date, nullable=False)
    status = db.Column(db.String(30), default='pending')  # pending, in_progress, completed
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'farm_id': self.farm_id,
            'crop': self.crop,
            'title': self.title,
            'description': self.description,
            'task_category': self.task_category,
            'priority': self.priority,
            'due_date': self.due_date.isoformat() if self.due_date else None,
            'status': self.status,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


class FarmingArticle(db.Model):
    __tablename__ = 'farming_articles'

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    category = db.Column(db.String(80), nullable=False, index=True)
    summary = db.Column(db.String(300), nullable=True)
    content = db.Column(db.Text, nullable=False)
    language = db.Column(db.String(10), default='en', index=True)  # en, te, hi
    read_time = db.Column(db.String(20), default='4 min read')
    author = db.Column(db.String(100), default='AgriSmart Agronomy Team')
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'category': self.category,
            'summary': self.summary,
            'content': self.content,
            'language': self.language,
            'read_time': self.read_time,
            'author': self.author,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


class SavedArticle(db.Model):
    __tablename__ = 'saved_articles'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False, index=True)
    article_id = db.Column(db.Integer, db.ForeignKey('farming_articles.id', ondelete='CASCADE'), nullable=False, index=True)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    article = db.relationship('FarmingArticle', lazy=True)

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'article_id': self.article_id,
            'article': self.article.to_dict() if self.article else None,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


class ChatHistory(db.Model):
    __tablename__ = 'chat_history'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False, index=True)
    question = db.Column(db.Text, nullable=False)
    answer = db.Column(db.Text, nullable=False)
    language = db.Column(db.String(10), default='en')
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'question': self.question,
            'answer': self.answer,
            'language': self.language,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


class RouteHistory(db.Model):
    __tablename__ = 'route_history'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False, index=True)
    start_location = db.Column(db.String(150), nullable=False)
    destination_location = db.Column(db.String(150), nullable=False)
    facility_type = db.Column(db.String(80), nullable=False)
    optimization_mode = db.Column(db.String(20), default='distance')
    total_distance_km = db.Column(db.Float, nullable=False)
    total_time_mins = db.Column(db.Float, nullable=False)
    path_nodes_json = db.Column(db.JSON, nullable=True)
    explored_nodes_count = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'start_location': self.start_location,
            'destination_location': self.destination_location,
            'facility_type': self.facility_type,
            'optimization_mode': self.optimization_mode,
            'total_distance_km': self.total_distance_km,
            'total_time_mins': self.total_time_mins,
            'path_nodes_json': self.path_nodes_json,
            'explored_nodes_count': self.explored_nodes_count,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


class MarketPrice(db.Model):
    __tablename__ = 'market_prices'

    id = db.Column(db.Integer, primary_key=True)
    crop_name = db.Column(db.String(100), nullable=False, index=True)
    variety = db.Column(db.String(80), default='Standard')
    market_name = db.Column(db.String(120), nullable=False, index=True)
    district = db.Column(db.String(80), nullable=False)
    state = db.Column(db.String(80), default='Telangana')
    min_price = db.Column(db.Float, nullable=False)  # in INR per Quintal
    max_price = db.Column(db.Float, nullable=False)
    modal_price = db.Column(db.Float, nullable=False)
    unit = db.Column(db.String(20), default='Rs/Quintal')
    price_trend = db.Column(db.String(20), default='stable')  # up, down, stable
    trend_percentage = db.Column(db.Float, default=0.0)
    source = db.Column(db.String(100), default='Agmarknet / State APMC Directorate')
    updated_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            'id': self.id,
            'crop_name': self.crop_name,
            'variety': self.variety,
            'market_name': self.market_name,
            'district': self.district,
            'state': self.state,
            'min_price': self.min_price,
            'max_price': self.max_price,
            'modal_price': self.modal_price,
            'unit': self.unit,
            'price_trend': self.price_trend,
            'trend_percentage': self.trend_percentage,
            'source': self.source,
            'updated_at': self.updated_at.strftime('%Y-%m-%d') if self.updated_at else None
        }


class AgriculturalService(db.Model):
    __tablename__ = 'agricultural_services'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(150), nullable=False)
    category = db.Column(db.String(80), nullable=False, index=True)  # fertilizer_shop, seed_store, agricultural_market, soil_testing_lab, warehouse, irrigation_service
    district = db.Column(db.String(80), nullable=False)
    address = db.Column(db.String(250), nullable=False)
    latitude = db.Column(db.Float, nullable=False)
    longitude = db.Column(db.Float, nullable=False)
    contact_number = db.Column(db.String(50), nullable=True)
    operating_hours = db.Column(db.String(100), nullable=True)
    services_offered = db.Column(db.Text, nullable=True)
    node_key = db.Column(db.String(50), nullable=True)  # links to A* graph node key
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'category': self.category,
            'district': self.district,
            'address': self.address,
            'latitude': self.latitude,
            'longitude': self.longitude,
            'contact_number': self.contact_number,
            'operating_hours': self.operating_hours,
            'services_offered': self.services_offered,
            'node_key': self.node_key,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


class IrrigationRecord(db.Model):
    __tablename__ = 'irrigation_records'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False, index=True)
    crop_name = db.Column(db.String(100), nullable=False)
    soil_type = db.Column(db.String(80), nullable=False)
    soil_moisture = db.Column(db.Float, nullable=False)  # percentage
    temperature = db.Column(db.Float, nullable=False)
    rainfall_forecast_mm = db.Column(db.Float, default=0.0)
    land_area_acres = db.Column(db.Float, default=1.0)
    irrigation_need = db.Column(db.String(50), nullable=False)  # 'Critical Need', 'Moderate Need', 'Sufficient Moisture', 'Do Not Irrigate'
    suggested_frequency = db.Column(db.String(150), nullable=False)
    water_volume_liters = db.Column(db.Float, nullable=False)
    recommended_methods = db.Column(db.Text, nullable=True)
    alerts = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'crop_name': self.crop_name,
            'soil_type': self.soil_type,
            'soil_moisture': self.soil_moisture,
            'temperature': self.temperature,
            'rainfall_forecast_mm': self.rainfall_forecast_mm,
            'land_area_acres': self.land_area_acres,
            'irrigation_need': self.irrigation_need,
            'suggested_frequency': self.suggested_frequency,
            'water_volume_liters': self.water_volume_liters,
            'recommended_methods': json.loads(self.recommended_methods) if self.recommended_methods else [],
            'alerts': json.loads(self.alerts) if self.alerts else [],
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

