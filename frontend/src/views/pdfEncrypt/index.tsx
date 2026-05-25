import { useFormik } from 'formik';
import { File } from 'lucide-react';
import { useState } from 'react';
import Button from '../../components/common/button/Button';
import InputFeild from '../../components/common/field/InputField';
import UploadFile from '../../components/common/upload/UploadFile';

interface EncryptFormValues {
  password: string;
  confirmPassword: string;
}

const EncryptImage = () => {
  const [pdfSrc, setPdfSrc] = useState<string | null>(null);

  const formik = useFormik<EncryptFormValues>({
    initialValues: {
      password: '',
      confirmPassword: ''
    },
    onSubmit: async (values) => {
      if (values.password !== values.confirmPassword) {
        alert("Passwords do not match!");
        return;
      }

      if (!pdfSrc) {
        alert("No PDF uploaded!");
        return;
      }
      if ((window as any).pywebview?.api?.encrypt_existing_pdf) {
        try {
          await (window as any).pywebview.api.encrypt_existing_pdf(values.password);
        } catch (error) {
          console.error('Error encrypting PDF:', error);
          alert("Failed to encrypt PDF. Please try again.");
        }
      } else {
        alert("Encryption API not available. Please ensure you're running the application in the correct environment.");
      }
    }
  });


  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const reader = new FileReader();
      reader.addEventListener('load', () => setPdfSrc(reader.result as string));
      reader.readAsDataURL(e.target.files[0]);
    }
  }

  const handleReset = () => {
    setPdfSrc(null);
  }

  return (
    <div className="flex flex-col gap-6 p-4">
      <UploadFile
        uploadId="pdf-upload"
        handleFileChange={handleFileChange}
        handleReset={handleReset}
        uploadBtnLabel="Upload PDF"
        uploadLabel='Upload A Pdf To Continue'
        resetLabel="Reset PDF"
        accept='application/pdf'
        sourceFile={pdfSrc}
        icon={File}
      />
      {pdfSrc && (
        <div className="border p-4 rounded bg-gray-50">
          <p className="text-sm text-gray-600">PDF loaded successfully. Implement encryption options here.</p>
          <div className='flex flex-col space-y-6'>
            <InputFeild
              label="Password"
              name="password"
              formik={formik}
              type="password"
              placeholder="Enter password"
              required
            />
            <InputFeild
              label="Confirm Password"
              name="confirmPassword"
              formik={formik}
              type="password"
              placeholder="Confirm password"
              required
            />
            <Button btnType='button' handleOnClick={() => formik.handleSubmit()}>Encrypt PDF</Button>
          </div>
        </div>
      )}
    </div>
  )
}

export default EncryptImage
