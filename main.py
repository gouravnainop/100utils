from fastapi import FastAPI, HTTPException, File, UploadFile
from fastapi.responses import Response
from pydantic import BaseModel
import threading
import uvicorn
import webview
from fastapi.middleware.cors import CORSMiddleware
import bulkRename
import removebg
import os
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import base64
from fpdf import FPDF
import io
import pdfutils

app = FastAPI()

class RenameRequest(BaseModel):
    folder_location: str
    prefix: str
    start_number: int = 1
    numbering: bool = True

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/hello")
def hello():
    return {
        "message": "Hello from Python Backend"
    }

@app.post("/bulk-rename")
def bulk_rename(request: RenameRequest):
    try:
        total = bulkRename.bulk_rename(
            request.folder_location, 
            request.prefix, 
            request.start_number, 
            request.numbering
        )
        return {
            "message": f"Bulk Rename Completed for {request.folder_location}",
            "total_renamed": total
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/remove-bg")
async def remove_bg(file: UploadFile = File(...), bgcolor: str = None):
    try:
        # Read image data
        image_data = await file.read()
        
        # Parse background color if provided (e.g., "r,g,b,a" or "r,g,b")
        bg_tuple = None
        if bgcolor:
            try:
                # Handle hex format like "#RRGGBB"
                if bgcolor.startswith("#"):
                    hex_color = bgcolor.lstrip("#")
                    if len(hex_color) == 6:
                        bg_tuple = tuple(int(hex_color[i:i+2], 16) for i in (0, 2, 4)) + (255,)
                    elif len(hex_color) == 8:
                        bg_tuple = tuple(int(hex_color[i:i+2], 16) for i in (0, 2, 4, 6))
                else:
                    # Handle comma separated format
                    bg_tuple = tuple(map(int, bgcolor.split(",")))
            except Exception as e:
                print(f"Error parsing bgcolor {bgcolor}: {e}")
                bg_tuple = None
        
        # Process the image to remove background
        result_bytes = removebg.remove_background(image_data, bgcolor=bg_tuple)
        
        # Return the resulting image
        return Response(content=result_bytes, media_type="image/png")
    except Exception as e:
        print(f"Error in remove_bg: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/select-folder")
def select_folder():
    try:
        print("Opening folder selection dialog...")
        # Open a folder selection dialog using the global window reference
        result = window.create_file_dialog(webview.FOLDER_DIALOG)
        if result:
            return {"folder": result[0]}
        return {"folder": None}
    except Exception as e:
        print(f"Error in select_folder: {e}")
        raise HTTPException(status_code=500, detail=str(e))


frontend_path = os.path.join(
    os.path.dirname(__file__),
    "frontend",
    "dist"
)

app.mount(
    "/assets",
    StaticFiles(directory=os.path.join(frontend_path, "assets")),
    name="assets"
)


@app.get("/{full_path:path}")
def serve_react(full_path: str):
    index_path = os.path.join(frontend_path, "index.html")
    return FileResponse(index_path)


def start_api():
    uvicorn.run(app, host="127.0.0.1", port=8000)


class Api:
    def save_file(self, data_url):
        try:
            print(f"Received save_file request. Data URL starts with: {data_url[:50]}")
            # data_url format: "data:image/png;base64,..."
            if "," in data_url:
                header, encoded = data_url.split(",", 1)
                data = base64.b64decode(encoded)
                
                # Open a save file dialog
                file_path = window.create_file_dialog(
                    webview.FileDialog.SAVE, 
                    directory=os.path.expanduser("~"),
                    save_filename="removed_bg_image.png"
                )
                
                if file_path:
                    with open(file_path[0], "wb") as f:
                        f.write(data)
                    print(f"File saved to: {file_path[0]}")
            else:
                # If it's just a blob URL, we can't save it directly in Python 
                # because Python doesn't reach into browser's blob memory easily.
                # However, the frontend is passing processedImage which is ObjectURL.
                # We need the frontend to convert ObjectURL to base64.
                print("Error: data_url does not contain a base64 header.")
        except Exception as e:
            print(f"Error in save_file: {e}")

    def create_pdf(self, data_url, password=None):
        try:
            print(f"Received create_pdf request with password: {'yes' if password else 'no'}")
            if "," in data_url:
                header, encoded = data_url.split(",", 1)
                data = base64.b64decode(encoded)
                
                # Create (and optionally encrypt) the PDF
                # Default to passport size, but logic can be extended
                pdf_bytes = pdfutils.create_protected_pdf(data, password)
                
                # Open a save file dialog
                file_path = window.create_file_dialog(
                    webview.FileDialog.SAVE, 
                    directory=os.path.expanduser("~"),
                    save_filename="protected_photo.pdf"
                )
                
                if file_path:
                    with open(file_path[0], "wb") as f:
                        f.write(pdf_bytes)
                    print(f"PDF saved to: {file_path[0]}")
            else:
                print("Error: data_url does not contain a base64 header.")
        except Exception as e:
            print(f"Error in create_pdf: {e}")

    def encrypt_existing_pdf(self, password):
        try:
            # Select existing PDF
            file_path = window.create_file_dialog(
                webview.FileDialog.OPEN,
                file_types=('PDF files (*.pdf)',),
                allow_multiple=False
            )
            
            if file_path:
                with open(file_path[0], "rb") as f:
                    pdf_data = f.read()
                
                encrypted_data = pdfutils.encrypt_pdf(pdf_data, password)
                
                # Save as new file
                save_path = window.create_file_dialog(
                    webview.FileDialog.SAVE,
                    directory=os.path.dirname(file_path[0]),
                    save_filename="encrypted_" + os.path.basename(file_path[0])
                )
                
                if save_path:
                    with open(save_path[0], "wb") as f:
                        f.write(encrypted_data)
                    print(f"Encrypted PDF saved to: {save_path[0]}")
        except Exception as e:
            print(f"Error encrypting PDF: {e}")

    def decrypt_existing_pdf(self, password):
        try:
            # Select existing encrypted PDF
            file_path = window.create_file_dialog(
                webview.FileDialog.OPEN,
                file_types=('PDF files (*.pdf)',),
                allow_multiple=False
            )
            
            if file_path:
                with open(file_path[0], "rb") as f:
                    pdf_data = f.read()
                
                decrypted_data = pdfutils.decrypt_pdf(pdf_data, password)
                
                # Save as new file
                save_path = window.create_file_dialog(
                    webview.FileDialog.SAVE,
                    directory=os.path.dirname(file_path[0]),
                    save_filename="decrypted_" + os.path.basename(file_path[0])
                )
                
                if save_path:
                    with open(save_path[0], "wb") as f:
                        f.write(decrypted_data)
                    print(f"Decrypted PDF saved to: {save_path[0]}")
        except Exception as e:
            print(f"Error decrypting PDF: {e}")

    def print_directly(self, data_url):
        try:
            print(f"Received print_directly request.")
            if "," in data_url:
                header, encoded = data_url.split(",", 1)
                data = base64.b64decode(encoded)
                
                # Use PIL to check image dimensions/aspect ratio
                from PIL import Image as PILImage
                image_stream = io.BytesIO(data)
                img = PILImage.open(image_stream)
                width, height = img.size
                aspect_ratio = width / height
                
                # A4 ratio: 210/297 = 0.707
                # Passport ratio: 35/45 = 0.777
                # We'll use A4 if it's closer to 0.707
                is_a4 = abs(aspect_ratio - (210/297)) < abs(aspect_ratio - (35/45))
                
                if is_a4:
                    pdf_w, pdf_h = 210, 297
                    print("Detected A4 page format")
                else:
                    pdf_w, pdf_h = 35, 45
                    print("Detected Passport size format")

                # Create the PDF with detected size
                pdf = FPDF(unit="mm", format=(pdf_w, pdf_h))
                pdf.add_page()
                
                # Reset stream for fpdf2
                image_stream.seek(0)
                pdf.image(image_stream, x=0, y=0, w=pdf_w, h=pdf_h, type='png')
                
                # Save to a temporary file
                import tempfile
                with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp:
                    pdf.output(tmp.name)
                    temp_pdf_path = tmp.name
                
                print(f"Temporary PDF created at: {temp_pdf_path}")
                
                import subprocess
                subprocess.run(['xdg-open', temp_pdf_path])
                
        except Exception as e:
            print(f"Error in print_directly: {e}")

api = Api()

window = webview.create_window(
    "100 Utils",
    "http://localhost:5173",
    js_api=api,
    width=800,
    height=600,
    resizable=True,
    frameless=False,
    easy_drag=False,
    confirm_close=True,
    background_color="#fff",
    
)

threading.Thread(target=start_api, daemon=True).start()

webview.start(window.maximize)