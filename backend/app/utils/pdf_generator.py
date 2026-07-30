import io
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors

def generate_invoice_pdf(invoice_data: dict) -> bytes:
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter, rightMargin=36, leftMargin=36, topMargin=36, bottomMargin=36)
    styles = getSampleStyleSheet()
    
    title_style = ParagraphStyle(
        'InvoiceTitle',
        parent=styles['Heading1'],
        fontSize=24,
        textColor=colors.HexColor('#0F172A'),
        spaceAfter=10
    )
    subtitle_style = ParagraphStyle(
        'InvoiceSubtitle',
        parent=styles['Normal'],
        fontSize=10,
        textColor=colors.HexColor('#64748B'),
        spaceAfter=20
    )
    bold_style = ParagraphStyle(
        'BoldText',
        parent=styles['Normal'],
        fontSize=10,
        fontName='Helvetica-Bold',
        textColor=colors.HexColor('#1E293B')
    )
    normal_style = ParagraphStyle(
        'NormalText',
        parent=styles['Normal'],
        fontSize=10,
        textColor=colors.HexColor('#334155')
    )
    
    elements = []
    
    # Header
    elements.append(Paragraph("<b>Aarogya Hospital Management System</b>", title_style))
    elements.append(Paragraph("12 MG Road, Andheri East, Mumbai - 400069 | Phone: +91 98765-43000", subtitle_style))
    elements.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor('#E2E8F0'), spaceAfter=15))
    
    # Meta Table
    meta_data = [
        [
            Paragraph(f"<b>Invoice #:</b> {invoice_data.get('invoice_number', 'N/A')}", normal_style),
            Paragraph(f"<b>Date:</b> {invoice_data.get('created_at', '2026-07-29')}", normal_style)
        ],
        [
            Paragraph(f"<b>Patient Name:</b> {invoice_data.get('patient_name', 'N/A')}", normal_style),
            Paragraph(f"<b>Payment Status:</b> <font color='{'#16A34A' if invoice_data.get('status')=='paid' else '#DC2626'}'>{invoice_data.get('status', 'Pending').upper()}</font>", normal_style)
        ],
        [
            Paragraph(f"<b>Patient ID/MRN:</b> {invoice_data.get('patient_mrn', 'N/A')}", normal_style),
            Paragraph(f"<b>Doctor:</b> {invoice_data.get('doctor_name', 'N/A')}", normal_style)
        ]
    ]
    meta_table = Table(meta_data, colWidths=[270, 270])
    meta_table.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
    ]))
    elements.append(meta_table)
    elements.append(Spacer(1, 15))
    
    # Line items
    items = invoice_data.get('items', [])
    table_data = [
        [Paragraph("<b>Description</b>", bold_style), Paragraph("<b>Qty</b>", bold_style), Paragraph("<b>Unit Price</b>", bold_style), Paragraph("<b>Total</b>", bold_style)]
    ]
    
    for item in items:
        table_data.append([
            Paragraph(item.get('name', 'Service'), normal_style),
            Paragraph(str(item.get('quantity', 0)), normal_style),
            Paragraph(f"₹{item.get('unit_price', 0.00):.2f}", normal_style),
            Paragraph(f"₹{item.get('total', 0.00):.2f}", normal_style),
        ])
        
    items_table = Table(table_data, colWidths=[260, 60, 110, 110])
    items_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#F8FAFC')),
        ('BOTTOMPADDING', (0,0), (-1,-1), 8),
        ('TOPPADDING', (0,0), (-1,-1), 8),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#CBD5E1')),
    ]))
    elements.append(items_table)
    elements.append(Spacer(1, 15))
    
    # Total calculation
    total_amount = invoice_data.get('total_amount', 0.0)
    tax = invoice_data.get('tax', 0.0)
    grand_total = invoice_data.get('grand_total', total_amount + tax)
    
    summary_data = [
        [Paragraph("<b>Subtotal:</b>", normal_style), Paragraph(f"₹{total_amount:.2f}", normal_style)],
        [Paragraph("<b>Tax / Fees:</b>", normal_style), Paragraph(f"₹{tax:.2f}", normal_style)],
        [Paragraph("<b>Grand Total:</b>", bold_style), Paragraph(f"<b>₹{grand_total:.2f}</b>", bold_style)],
    ]
    summary_table = Table(summary_data, colWidths=[430, 110])
    summary_table.setStyle(TableStyle([
        ('ALIGN', (0,0), (-1,-1), 'RIGHT'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
    ]))
    elements.append(summary_table)
    elements.append(Spacer(1, 30))
    
    # Footer
    elements.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor('#E2E8F0'), spaceAfter=10))
    elements.append(Paragraph("Thank you for choosing Aarogya Hospital. For questions regarding this bill, contact billing@aarogyahospital.org.", subtitle_style))
    
    doc.build(elements)
    pdf_val = buffer.getvalue()
    buffer.close()
    return pdf_val
