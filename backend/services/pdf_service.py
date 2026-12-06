import io
from datetime import datetime
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors

class PDFReportService:
    def __init__(self):
        self.primary_color = colors.HexColor('#166534')    # Forest Green
        self.secondary_color = colors.HexColor('#22C55E')  # Leaf Green
        self.accent_color = colors.HexColor('#FACC15')     # Golden Yellow
        self.bg_light = colors.HexColor('#F8FAF5')

    def generate_soil_report_pdf(self, report_obj, user_obj, farm_obj=None):
        buffer = io.BytesIO()
        doc = SimpleDocTemplate(
            buffer, pagesize=letter,
            rightMargin=36, leftMargin=36, topMargin=36, bottomMargin=36
        )

        styles = getSampleStyleSheet()
        title_style = ParagraphStyle(
            'TitleStyle',
            parent=styles['Heading1'],
            fontName='Helvetica-Bold',
            fontSize=20,
            textColor=self.primary_color,
            spaceAfter=6
        )
        subtitle_style = ParagraphStyle(
            'SubtitleStyle',
            parent=styles['Normal'],
            fontName='Helvetica',
            fontSize=10,
            textColor=colors.HexColor('#4B5563'),
            spaceAfter=15
        )
        h2_style = ParagraphStyle(
            'H2Style',
            parent=styles['Heading2'],
            fontName='Helvetica-Bold',
            fontSize=13,
            textColor=self.primary_color,
            spaceBefore=10,
            spaceAfter=6
        )
        body_style = ParagraphStyle(
            'Body',
            parent=styles['Normal'],
            fontName='Helvetica',
            fontSize=9,
            textColor=colors.HexColor('#1F2937'),
            leading=13
        )
        alert_style = ParagraphStyle(
            'Alert',
            parent=styles['Normal'],
            fontName='Helvetica-Oblique',
            fontSize=8,
            textColor=colors.HexColor('#4B5563'),
            leading=11
        )

        elements = []

        # Header Banner
        elements.append(Paragraph("AgriSmart AI — Smart Soil Health & Nutrient Analysis Report", title_style))
        report_date = report_obj.created_at.strftime('%B %d, %Y - %I:%M %p') if report_obj.created_at else datetime.now().strftime('%B %d, %Y')
        elements.append(Paragraph(f"Official Advisory Report • Generated on {report_date} • Report ID: #SOIL-{report_obj.id:04d}", subtitle_style))
        elements.append(HRFlowable(width="100%", thickness=2, color=self.primary_color, spaceAfter=15))

        # Farmer & Farm Details Table
        farm_name = farm_obj.farm_name if farm_obj else "Primary Cultivation Plot"
        farm_area = f"{farm_obj.farm_area} {farm_obj.area_unit}" if farm_obj else "Not Specified"
        farm_loc = (farm_obj.location or user_obj.district or "India") if farm_obj else (user_obj.district or "India")

        farmer_data = [
            [Paragraph("<b>Farmer Name:</b>", body_style), Paragraph(user_obj.full_name, body_style),
             Paragraph("<b>Farm Name:</b>", body_style), Paragraph(farm_name, body_style)],
            [Paragraph("<b>Contact:</b>", body_style), Paragraph(user_obj.email, body_style),
             Paragraph("<b>Farm Area:</b>", body_style), Paragraph(farm_area, body_style)],
            [Paragraph("<b>Location:</b>", body_style), Paragraph(f"{farm_loc}, {user_obj.state or ''}", body_style),
             Paragraph("<b>Preferred Language:</b>", body_style), Paragraph(user_obj.preferred_language.upper(), body_style)]
        ]
        farmer_table = Table(farmer_data, colWidths=[100, 170, 100, 170])
        farmer_table.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#F3F4F6')),
            ('PADDING', (0,0), (-1,-1), 5),
            ('BOX', (0,0), (-1,-1), 0.5, colors.HexColor('#D1D5DB')),
            ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor('#E5E7EB')),
        ]))
        elements.append(farmer_table)
        elements.append(Spacer(1, 15))

        # Soil Test Measurements Table
        elements.append(Paragraph("1. Soil Test Measurements & Chemical Ratings", h2_style))
        
        ph_val = report_obj.soil_ph
        ph_status = "Neutral (Optimal)" if 6.0 <= ph_val <= 7.5 else ("Acidic (Requires Lime)" if ph_val < 6.0 else "Alkaline (Requires Gypsum)")

        measurements = [
            ["Nutrient / Parameter", "Measured Value", "Standard Range", "Nutrient Status"],
            ["Nitrogen (N)", f"{report_obj.nitrogen} kg/ha", "280 - 560 kg/ha", "Low" if report_obj.nitrogen < 280 else ("Medium" if report_obj.nitrogen <= 560 else "High")],
            ["Phosphorus (P)", f"{report_obj.phosphorus} kg/ha", "23 - 56 kg/ha", "Low" if report_obj.phosphorus < 23 else ("Medium" if report_obj.phosphorus <= 56 else "High")],
            ["Potassium (K)", f"{report_obj.potassium} kg/ha", "145 - 335 kg/ha", "Low" if report_obj.potassium < 145 else ("Medium" if report_obj.potassium <= 335 else "High")],
            ["Soil pH Level", f"{report_obj.soil_ph}", "6.0 - 7.5 pH", ph_status]
        ]
        
        test_table = Table(measurements, colWidths=[150, 120, 130, 140])
        test_table.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,0), self.primary_color),
            ('TEXTCOLOR', (0,0), (-1,0), colors.white),
            ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
            ('FONTSIZE', (0,0), (-1,-1), 9),
            ('PADDING', (0,0), (-1,-1), 5),
            ('BOX', (0,0), (-1,-1), 0.5, colors.HexColor('#9CA3AF')),
            ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor('#E5E7EB')),
            ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, colors.HexColor('#F9FAFB')])
        ]))
        elements.append(test_table)
        elements.append(Spacer(1, 15))

        # Analysis & Agronomic Guidance
        elements.append(Paragraph("2. Soil Health Interpretation & Fertilizer Management", h2_style))
        analysis = report_obj.get_analysis()
        suggestions = analysis.get('suggestions', [
            "Incorporate 5-8 tonnes of decomposed farmyard manure per acre before seasonal sowing.",
            "Apply split nitrogen doses (33% basal, 33% tillering, 34% panicle initiation) to reduce leaching.",
            "Ensure phosphorus is placed 4-5 cm below seed depth for early root development."
        ])
        for s in suggestions:
            elements.append(Paragraph(f"• {s}", body_style))
            elements.append(Spacer(1, 4))

        elements.append(Spacer(1, 15))

        # Disclaimers & Next Steps
        elements.append(Paragraph("3. Recommended Next Steps & Advisory Limitations", h2_style))
        elements.append(Paragraph(
            "• Verify soil texture and micronutrients (Zinc, Iron, Boron) through an accredited government soil testing laboratory.<br/>"
            "• Calibrate fertilizer application in accordance with the upcoming crop variety and irrigation availability.<br/>"
            "• Re-test soil every 2-3 years to monitor organic carbon accumulation.", body_style
        ))
        elements.append(Spacer(1, 15))

        elements.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor('#D1D5DB'), spaceAfter=8))
        elements.append(Paragraph(
            "<b>Disclaimer:</b> This report is generated by AgriSmart AI based on user-supplied analytical figures and standard agronomic algorithms. "
            "It is designed for guidance and advisory purposes. AgriSmart AI is not liable for commercial yield fluctuations caused by climatic events or pest epidemics.",
            alert_style
        ))

        doc.build(elements)
        buffer.seek(0)
        return buffer

    def generate_crop_report_pdf(self, crop_rec_obj, user_obj, farm_obj=None):
        buffer = io.BytesIO()
        doc = SimpleDocTemplate(
            buffer, pagesize=letter,
            rightMargin=36, leftMargin=36, topMargin=36, bottomMargin=36
        )

        styles = getSampleStyleSheet()
        title_style = ParagraphStyle(
            'TitleStyle', parent=styles['Heading1'],
            fontName='Helvetica-Bold', fontSize=20, textColor=self.primary_color, spaceAfter=6
        )
        subtitle_style = ParagraphStyle(
            'SubtitleStyle', parent=styles['Normal'],
            fontName='Helvetica', fontSize=10, textColor=colors.HexColor('#4B5563'), spaceAfter=15
        )
        h2_style = ParagraphStyle(
            'H2Style', parent=styles['Heading2'],
            fontName='Helvetica-Bold', fontSize=13, textColor=self.primary_color, spaceBefore=10, spaceAfter=6
        )
        body_style = ParagraphStyle(
            'Body', parent=styles['Normal'],
            fontName='Helvetica', fontSize=9, textColor=colors.HexColor('#1F2937'), leading=13
        )
        alert_style = ParagraphStyle(
            'Alert', parent=styles['Normal'],
            fontName='Helvetica-Oblique', fontSize=8, textColor=colors.HexColor('#4B5563'), leading=11
        )

        elements = []

        elements.append(Paragraph("AgriSmart AI — AI Crop Recommendation Advisory Report", title_style))
        report_date = crop_rec_obj.created_at.strftime('%B %d, %Y - %I:%M %p') if crop_rec_obj.created_at else datetime.now().strftime('%B %d, %Y')
        elements.append(Paragraph(f"Machine Learning Evaluation • Model {crop_rec_obj.model_version} • Report ID: #CROP-{crop_rec_obj.id:04d}", subtitle_style))
        elements.append(HRFlowable(width="100%", thickness=2, color=self.primary_color, spaceAfter=15))

        # Farmer Details
        farm_name = farm_obj.farm_name if farm_obj else "Main Farmland"
        farmer_data = [
            [Paragraph("<b>Farmer Name:</b>", body_style), Paragraph(user_obj.full_name, body_style),
             Paragraph("<b>Farm Name:</b>", body_style), Paragraph(farm_name, body_style)],
            [Paragraph("<b>Location:</b>", body_style), Paragraph(f"{user_obj.district or ''}, {user_obj.state or 'India'}", body_style),
             Paragraph("<b>Date:</b>", body_style), Paragraph(report_date, body_style)]
        ]
        f_table = Table(farmer_data, colWidths=[100, 170, 100, 170])
        f_table.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#F3F4F6')),
            ('PADDING', (0,0), (-1,-1), 5),
            ('BOX', (0,0), (-1,-1), 0.5, colors.HexColor('#D1D5DB')),
            ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor('#E5E7EB')),
        ]))
        elements.append(f_table)
        elements.append(Spacer(1, 15))

        # Input Parameters Table
        elements.append(Paragraph("1. Evaluated Agro-Climatic Parameters", h2_style))
        inputs_data = [
            ["Nitrogen (N)", f"{crop_rec_obj.nitrogen} kg/ha", "Temperature", f"{crop_rec_obj.temperature} °C"],
            ["Phosphorus (P)", f"{crop_rec_obj.phosphorus} kg/ha", "Humidity", f"{crop_rec_obj.humidity} %"],
            ["Potassium (K)", f"{crop_rec_obj.potassium} kg/ha", "Rainfall", f"{crop_rec_obj.rainfall} mm"],
            ["Soil pH Level", f"{crop_rec_obj.soil_ph}", "Model Architecture", "Random Forest Classifier (100 Trees)"]
        ]
        in_table = Table(inputs_data, colWidths=[130, 140, 130, 140])
        in_table.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#F9FAFB')),
            ('FONTSIZE', (0,0), (-1,-1), 9),
            ('PADDING', (0,0), (-1,-1), 5),
            ('BOX', (0,0), (-1,-1), 0.5, colors.HexColor('#9CA3AF')),
            ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor('#E5E7EB')),
        ]))
        elements.append(in_table)
        elements.append(Spacer(1, 15))

        # Top Recommended Crops Table
        elements.append(Paragraph("2. Top AI-Recommended Crop Options", h2_style))
        rec_list = crop_rec_obj.get_recommended_crops()

        rec_table_data = [["Rank", "Crop Name", "Suitability Score", "Optimal Season", "Water Requirement"]]
        for idx, crop in enumerate(rec_list, start=1):
            name = crop.get('name', 'Crop')
            score = crop.get('suitability_score', f"{crop.get('confidence', 90)}%")
            season = crop.get('season', 'Seasonal')
            water = crop.get('water_requirement', 'Moderate')
            rec_table_data.append([f"#{idx}", name, score, season, water])

        r_table = Table(rec_table_data, colWidths=[40, 130, 110, 130, 130])
        r_table.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,0), self.primary_color),
            ('TEXTCOLOR', (0,0), (-1,0), colors.white),
            ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
            ('FONTSIZE', (0,0), (-1,-1), 9),
            ('PADDING', (0,0), (-1,-1), 5),
            ('BOX', (0,0), (-1,-1), 0.5, colors.HexColor('#9CA3AF')),
            ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor('#E5E7EB')),
            ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, colors.HexColor('#F9FAFB')])
        ]))
        elements.append(r_table)
        elements.append(Spacer(1, 15))

        # Agronomic Guidance details for Top 1 Crop
        if rec_list:
            top_crop = rec_list[0]
            elements.append(Paragraph(f"3. Specific Agronomic Guidelines for #{top_crop.get('name')}", h2_style))
            elements.append(Paragraph(f"<b>Soil Requirements:</b> {top_crop.get('soil_requirement', 'Well drained loamy soil')}", body_style))
            elements.append(Paragraph(f"<b>Growth Duration:</b> {top_crop.get('growth_duration', '100-120 days')}", body_style))
            elements.append(Paragraph(f"<b>Farming Guidance:</b> {top_crop.get('guidance', 'Follow standard extension package of practices.')}", body_style))
            elements.append(Spacer(1, 15))

        elements.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor('#D1D5DB'), spaceAfter=8))
        elements.append(Paragraph(
            "<b>Important Limitations:</b> Model predictions assess statistical compatibility with macro-nutrients and weather ranges. "
            "Market prices, local seed availability, and groundwater depth must be factored in prior to sowing.", alert_style
        ))

        doc.build(elements)
        buffer.seek(0)
        return buffer

pdf_service = PDFReportService()
