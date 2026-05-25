import io
import base64
from fpdf import FPDF
# Note: pypdf is required for encryption/decryption of existing PDFs
try:
    from pypdf import PdfReader, PdfWriter
except ImportError:
    PdfReader = None
    PdfWriter = None

def encrypt_pdf(pdf_bytes, password):
    """Encrypts a PDF using the provided password."""
    if not PdfWriter:
        raise ImportError("pypdf is not installed. Please install it using 'pip install pypdf'")
    
    reader = PdfReader(io.BytesIO(pdf_bytes))
    writer = PdfWriter()

    for page in reader.pages:
        writer.add_page(page)

    writer.encrypt(password)
    
    output_stream = io.BytesIO()
    writer.write(output_stream)
    return output_stream.getvalue()

def decrypt_pdf(pdf_bytes, password):
    """Decrypts a PDF using the provided password."""
    if not PdfReader:
        raise ImportError("pypdf is not installed. Please install it using 'pip install pypdf'")
    
    reader = PdfReader(io.BytesIO(pdf_bytes))
    if reader.is_encrypted:
        reader.decrypt(password)
    
    writer = PdfWriter()
    for page in reader.pages:
        writer.add_page(page)
    
    output_stream = io.BytesIO()
    writer.write(output_stream)
    return output_stream.getvalue()

def create_protected_pdf(image_data, password, width=35, height=45):
    """Creates a new passport-sized PDF and encrypts it immediately."""
    pdf = FPDF(unit="mm", format=(width, height))
    pdf.add_page()
    
    image_stream = io.BytesIO(image_data)
    pdf.image(image_stream, x=0, y=0, w=width, h=height, type='png')
    
    # Get PDF bytes
    pdf_bytes = pdf.output()
    
    # Encrypt if password provided
    if password and PdfWriter:
        return encrypt_pdf(pdf_bytes, password)
    
    return pdf_bytes
