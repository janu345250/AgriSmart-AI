from flask import Blueprint, send_file, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models.models import User, SoilReport, CropRecommendation, Farm
from services.pdf_service import pdf_service

reports_bp = Blueprint('reports', __name__, url_prefix='/api/reports')

@reports_bp.route('/soil/<int:report_id>/pdf', methods=['GET'])
@jwt_required()
def download_soil_pdf(report_id):
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404

    report = SoilReport.query.get(report_id)
    if not report:
        return jsonify({'error': 'Soil report not found'}), 404

    # Security check: verify user owns this report or is admin
    if report.user_id != user.id and user.role != 'admin':
        return jsonify({'error': 'Access denied: You can only access your own farm reports'}), 403

    farm = Farm.query.get(report.farm_id) if report.farm_id else None
    pdf_buffer = pdf_service.generate_soil_report_pdf(report_obj=report, user_obj=user, farm_obj=farm)

    return send_file(
        pdf_buffer,
        mimetype='application/pdf',
        as_attachment=True,
        download_name=f"AgriSmart_Soil_Report_{report.id}.pdf"
    )

@reports_bp.route('/crop/<int:rec_id>/pdf', methods=['GET'])
@jwt_required()
def download_crop_pdf(rec_id):
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404

    rec = CropRecommendation.query.get(rec_id)
    if not rec:
        return jsonify({'error': 'Crop recommendation not found'}), 404

    # Security check: verify user owns this recommendation or is admin
    if rec.user_id != user.id and user.role != 'admin':
        return jsonify({'error': 'Access denied: You can only access your own farm reports'}), 403

    farm = Farm.query.get(rec.farm_id) if rec.farm_id else None
    pdf_buffer = pdf_service.generate_crop_report_pdf(crop_rec_obj=rec, user_obj=user, farm_obj=farm)

    return send_file(
        pdf_buffer,
        mimetype='application/pdf',
        as_attachment=True,
        download_name=f"AgriSmart_Crop_Advisory_{rec.id}.pdf"
    )
