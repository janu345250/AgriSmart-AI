import os
from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

from models import db
from models.models import User
from routes.auth import auth_bp
from routes.crops import crops_bp
from routes.soil import soil_bp
from routes.fertilizer import fertilizer_bp
from routes.disease import disease_bp
from routes.weather import weather_bp
from routes.chat import chat_bp
from routes.farms import farms_bp
from routes.tasks import tasks_bp
from routes.articles import articles_bp
from routes.reports import reports_bp
from routes.admin import admin_bp
from routes.routes import routes_bp
from routes.irrigation import irrigation_bp
from routes.markets import markets_bp
from seed_data import seed_initial_data

def create_app(test_config=None):
    app = Flask(__name__)

    # Configuration
    app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'agrismart_super_secret_production_key_2026_x789')
    app.config['JWT_SECRET_KEY'] = os.environ.get('JWT_SECRET_KEY', 'agrismart_jwt_secure_token_secret_key_2026_z123')
    
    # Database URL configuration (PostgreSQL supported with SQLite default)
    database_url = os.environ.get('DATABASE_URL', 'sqlite:///agrismart.db')
    if database_url.startswith("postgres://"):
        database_url = database_url.replace("postgres://", "postgresql://", 1)
    app.config['SQLALCHEMY_DATABASE_URI'] = database_url
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

    # Uploads folder
    upload_folder = os.path.join(app.root_path, os.environ.get('UPLOAD_FOLDER', 'uploads'))
    os.makedirs(upload_folder, exist_ok=True)
    app.config['UPLOAD_FOLDER'] = upload_folder
    app.config['MAX_CONTENT_LENGTH'] = 10 * 1024 * 1024  # 10MB

    # Enable CORS
    CORS(app, resources={r"/api/*": {"origins": "*"}}, supports_credentials=True)

    # Initialize Extensions
    db.init_app(app)
    jwt = JWTManager(app)

    # JWT Error Handlers
    @jwt.unauthorized_loader
    def unauthorized_callback(callback):
        return jsonify({'error': 'Authentication required. Missing Bearer token in Authorization header.'}), 401

    @jwt.invalid_token_loader
    def invalid_token_callback(callback):
        return jsonify({'error': 'Invalid authentication token.'}), 401

    @jwt.expired_token_loader
    def expired_token_callback(jwt_header, jwt_payload):
        return jsonify({'error': 'Session expired. Please log in again.'}), 401

    # Register Blueprints
    app.register_blueprint(auth_bp)
    app.register_blueprint(crops_bp)
    app.register_blueprint(soil_bp)
    app.register_blueprint(fertilizer_bp)
    app.register_blueprint(disease_bp)
    app.register_blueprint(weather_bp)
    app.register_blueprint(chat_bp)
    app.register_blueprint(farms_bp)
    app.register_blueprint(tasks_bp)
    app.register_blueprint(articles_bp)
    app.register_blueprint(reports_bp)
    app.register_blueprint(admin_bp)
    app.register_blueprint(routes_bp)
    app.register_blueprint(irrigation_bp)
    app.register_blueprint(markets_bp)

    # Centralized JSON error handlers
    @app.errorhandler(400)
    def bad_request(e):
        return jsonify({'error': 'Bad Request', 'message': str(e)}), 400

    @app.errorhandler(404)
    def not_found(e):
        return jsonify({'error': 'Endpoint not found'}), 404

    @app.errorhandler(413)
    def request_entity_too_large(e):
        return jsonify({'error': 'File too large. Maximum size is 10MB.'}), 413

    @app.errorhandler(500)
    def internal_server_error(e):
        return jsonify({'error': 'An internal server error occurred.'}), 500

    @app.route('/api/health', methods=['GET'])
    def health_check():
        return jsonify({
            'status': 'healthy',
            'platform': 'AgriSmart AI API',
            'version': '2.0.0',
            'database': 'Connected'
        }), 200

    # Initialize tables and seed data
    with app.app_context():
        db.create_all()
        seed_initial_data(app)

    return app

if __name__ == '__main__':
    app = create_app()
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)
