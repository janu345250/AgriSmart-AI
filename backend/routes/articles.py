from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity, verify_jwt_in_request
from models import db
from models.models import FarmingArticle, SavedArticle, User

articles_bp = Blueprint('articles', __name__, url_prefix='/api/articles')

@articles_bp.route('', methods=['GET'])
def get_articles():
    category = request.args.get('category')
    search = request.args.get('search', '').strip().lower()
    language = request.args.get('language')

    query = FarmingArticle.query

    if category and category.lower() != 'all':
        query = query.filter_by(category=category)

    if language and language.lower() in ['en', 'te', 'hi']:
        query = query.filter_by(language=language)

    articles = query.order_by(FarmingArticle.created_at.desc()).all()

    # Search filter in title, summary, or content
    if search:
        articles = [
            a for a in articles
            if search in a.title.lower() or (a.summary and search in a.summary.lower()) or search in a.content.lower()
        ]

    # Check saved status for logged in user
    saved_ids = set()
    try:
        verify_jwt_in_request(optional=True)
        user_id = get_jwt_identity()
        if user_id:
            saved = SavedArticle.query.filter_by(user_id=int(user_id)).all()
            saved_ids = {s.article_id for s in saved}
    except Exception:
        pass

    results = []
    for a in articles:
        d = a.to_dict()
        d['is_saved'] = a.id in saved_ids
        results.append(d)

    return jsonify({
        'count': len(results),
        'articles': results
    }), 200

@articles_bp.route('/<int:article_id>', methods=['GET'])
def get_article_detail(article_id):
    article = FarmingArticle.query.get(article_id)
    if not article:
        return jsonify({'error': 'Article not found'}), 404

    is_saved = False
    try:
        verify_jwt_in_request(optional=True)
        user_id = get_jwt_identity()
        if user_id:
            saved = SavedArticle.query.filter_by(user_id=int(user_id), article_id=article.id).first()
            is_saved = bool(saved)
    except Exception:
        pass

    data = article.to_dict()
    data['is_saved'] = is_saved
    return jsonify({'article': data}), 200

@articles_bp.route('/<int:article_id>/save', methods=['POST'])
@jwt_required()
def toggle_save_article(article_id):
    user_id = int(get_jwt_identity())
    article = FarmingArticle.query.get(article_id)
    if not article:
        return jsonify({'error': 'Article not found'}), 404

    existing = SavedArticle.query.filter_by(user_id=user_id, article_id=article_id).first()
    if existing:
        db.session.delete(existing)
        db.session.commit()
        return jsonify({'message': 'Article removed from saved collection', 'is_saved': False}), 200
    else:
        new_save = SavedArticle(user_id=user_id, article_id=article_id)
        db.session.add(new_save)
        db.session.commit()
        return jsonify({'message': 'Article saved successfully!', 'is_saved': True}), 201

@articles_bp.route('/saved', methods=['GET'])
@jwt_required()
def get_saved_articles():
    user_id = int(get_jwt_identity())
    saved = SavedArticle.query.filter_by(user_id=user_id).order_by(SavedArticle.created_at.desc()).all()
    return jsonify({
        'count': len(saved),
        'saved_articles': [s.to_dict() for s in saved if s.article]
    }), 200

@articles_bp.route('', methods=['POST'])
@jwt_required()
def create_article():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if not user or user.role != 'admin':
        return jsonify({'error': 'Unauthorized. Administrator access required.'}), 403

    data = request.get_json() or {}
    title = data.get('title', '').strip()
    category = data.get('category', '').strip()
    content = data.get('content', '').strip()
    summary = data.get('summary', '').strip()
    language = data.get('language', 'en')

    if not title or not category or not content:
        return jsonify({'error': 'Title, category, and content are required'}), 400

    article = FarmingArticle(
        title=title,
        category=category,
        content=content,
        summary=summary,
        language=language,
        author=user.full_name or 'AgriSmart Editorial'
    )
    db.session.add(article)
    db.session.commit()

    return jsonify({'message': 'Article created successfully', 'article': article.to_dict()}), 201
