import os
import uuid
import json
from flask import Blueprint, request, jsonify, current_app, send_from_directory
from werkzeug.utils import secure_filename
from flask_jwt_extended import jwt_required, get_jwt_identity, verify_jwt_in_request
from models import db
from models.models import DiseaseScan
from ml.disease_detector import disease_detector

disease_bp = Blueprint('disease', __name__, url_prefix='/api/disease')

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'webp'}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@disease_bp.route('/predict', methods=['POST'])
def predict_disease():
    if 'image' not in request.files:
        return jsonify({'error': 'No image file uploaded. Please upload a clear photo of the leaf.'}), 400

    file = request.files['image']
    if file.filename == '':
        return jsonify({'error': 'No file selected for upload'}), 400

    if not allowed_file(file.filename):
        return jsonify({'error': 'Unsupported file format. Please upload JPEG, PNG, or WebP images.'}), 400

    crop_type = request.form.get('crop_type', 'all').strip()

    # Read bytes for analysis and check size
    image_bytes = file.read()
    if len(image_bytes) > MAX_FILE_SIZE:
        return jsonify({'error': 'Image file is too large (maximum 10MB allowed)'}), 400

    # Save image securely with unique identifier
    ext = file.filename.rsplit('.', 1)[1].lower()
    unique_filename = f"leaf_{uuid.uuid4().hex[:12]}.{ext}"
    upload_dir = current_app.config.get('UPLOAD_FOLDER', 'uploads')
    os.makedirs(upload_dir, exist_ok=True)
    file_path = os.path.join(upload_dir, unique_filename)

    with open(file_path, 'wb') as f:
        f.write(image_bytes)

    # Run AI inference
    result = disease_detector.predict(image_bytes, crop_hint=crop_type)
    if 'error' in result:
        return jsonify({'error': result['error']}), 400

    image_url = f"/api/disease/uploads/{unique_filename}"
    result['image_url'] = image_url

    # Save to database if user authenticated
    saved_id = None
    try:
        verify_jwt_in_request(optional=True)
        user_identity = get_jwt_identity()
        if user_identity:
            user_id = int(user_identity)
            scan = DiseaseScan(
                user_id=user_id,
                crop_type=result.get('crop', crop_type),
                image_reference=image_url,
                predicted_class=result.get('disease_name', 'Unknown'),
                confidence_score=result.get('confidence_score', 0.0),
                model_version=result.get('model_version', 'v1.2-plant-vision'),
                details=json.dumps({
                    'symptoms': result.get('symptoms'),
                    'organic_treatment': result.get('organic_treatment'),
                    'chemical_treatment': result.get('chemical_treatment'),
                    'prevention': result.get('prevention'),
                    'expert_advisory': result.get('expert_advisory'),
                    'is_healthy': result.get('is_healthy')
                })
            )
            db.session.add(scan)
            db.session.commit()
            saved_id = scan.id
    except Exception as e:
        print(f"Disease scan DB save note: {e}")

    result['saved_id'] = saved_id
    return jsonify({
        'status': 'success',
        'result': result
    }), 200

@disease_bp.route('/uploads/<filename>', methods=['GET'])
def get_uploaded_image(filename):
    clean_filename = secure_filename(filename)
    upload_dir = current_app.config.get('UPLOAD_FOLDER', 'uploads')
    return send_from_directory(upload_dir, clean_filename)

@disease_bp.route('/history', methods=['GET'])
@jwt_required()
def get_disease_history():
    user_id = int(get_jwt_identity())
    scans = DiseaseScan.query.filter_by(user_id=user_id).order_by(DiseaseScan.created_at.desc()).all()
    return jsonify({
        'count': len(scans),
        'history': [s.to_dict() for s in scans]
    }), 200
