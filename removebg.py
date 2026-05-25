from rembg import remove, new_session
from PIL import Image
import io
import os

# Set the environment variable so rembg looks for models in the local folder
# rembg expects a structure like U2NET_HOME/models/ISNetisnet-general-use.onnx.onnx
# We will point it to our local directory.
models_dir = os.path.join(os.path.dirname(__file__), "rembgmodels")
os.environ["U2NET_HOME"] = models_dir

def remove_background(image_bytes: bytes, bgcolor: tuple = None) -> bytes:
    # Use the 'ISNetisnet-general-use.onnx' model from the local folder.
    model_name = "isnet-general-use"
    session = new_session(model_name)
    
    # Remove background
    result_bytes = remove(image_bytes, session=session, bgcolor=bgcolor)
    return result_bytes
