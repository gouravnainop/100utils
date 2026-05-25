
import { useFormik } from 'formik';
import { Columns, Download, Image as ImageIcon, Plus, Rows, Scissors } from 'lucide-react';
import React, { useRef, useState } from 'react';
import { HexColorPicker } from 'react-colorful';
import { MdOutlineTextFields } from 'react-icons/md';
import { RxBorderWidth } from 'react-icons/rx';
import ReactCrop, { type Crop, centerCrop, makeAspectCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import { apiUrl } from '../../app.config';
import Button from '../../components/common/button/Button';
import InputFeild from '../../components/common/field/InputField';
import A4PageCanvas from '../../components/common/pageView/a4';
import UploadFile from '../../components/common/upload/UploadFile';
import { getCroppedImg } from './cropImage';

interface PassportFormValues {
    rows: number;
    cols: number;
    border: number;
    imageLabel: string;
    bgColor: string;
    customColors: CustomColor[];
}

interface CustomColor {
    name: string;
    value: string;
    style?: React.CSSProperties;
    class?: string;
    isCustom?: boolean;
}

const PassportSizePhoto = () => {
    const [imageSrc, setImageSrc] = useState<string | null>(null);
    const [crop, setCrop] = useState<Crop>();
    const [completedCrop, setCompletedCrop] = useState<any>(null);
    const [processedImage, setProcessedImage] = useState<string | null>(null);
    const [showColorPicker, setShowColorPicker] = useState(false);
    const [newColor, setNewColor] = useState('#ffffff');
    const [loading, setLoading] = useState(false);

    const imgRef = useRef<HTMLImageElement>(null);

    const formik = useFormik<PassportFormValues>({
        initialValues: {
            rows: 2,
            cols: 6,
            border: 0,
            imageLabel: '',
            bgColor: '',
            customColors: [
                { name: 'Transparent', value: '', class: 'bg-gray-200' },
                { name: 'White', value: '#ffffff', style: { backgroundColor: '#ffffff' }, isCustom: true },
                { name: 'Blue', value: '#0047ab', style: { backgroundColor: '#0047ab' }, isCustom: true },
                { name: 'Light Blue', value: '#add8e6', style: { backgroundColor: '#add8e6' }, isCustom: true },
            ],
        },
        onSubmit: values => {
            console.log('Form values:', values);
        }
    })

    const customColors = formik.values.customColors;
    const bgColor = formik.values.bgColor;

    const setCustomColors = (colors: CustomColor[]) => {
        formik.setFieldValue('customColors', colors);
    };

    const setBgColor = (color: string) => {
        formik.setFieldValue('bgColor', color);
    };




    const handleAddCustomColor = () => {
        if (!customColors.find(c => c.value.toLowerCase() === newColor.toLowerCase())) {
            setCustomColors([...customColors, {
                name: `Custom ${newColor}`,
                value: newColor,
                style: { backgroundColor: newColor },
                isCustom: true
            }]);
        }
        setBgColor(newColor);
        setShowColorPicker(false);
    };

    const onImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
        const { width, height } = e.currentTarget;
        const initialCrop = centerCrop(
            makeAspectCrop(
                {
                    unit: 'px',
                    width: width * 0.8,
                },
                2 / 2.5,
                width,
                height
            ),
            width,
            height
        );
        setCrop(initialCrop);
        setCompletedCrop(initialCrop);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const reader = new FileReader();
            reader.addEventListener('load', () => setImageSrc(reader.result as string));
            reader.readAsDataURL(e.target.files[0]);
            setProcessedImage(null);
        }
    };

    const handlePrint = (base64data: string) => {
        try {
            setLoading(true);
            if ((window as any).pywebview?.api?.print_directly) {
                (window as any).pywebview.api.print_directly(base64data);
            } else {
                alert('Printing is only available in the desktop app.');
            }
        } catch (error) {
            console.error('Error printing image:', error);
            alert('Failed to print image. Please try again.');
        } finally {
            setLoading(false);
        }
    }

    const handleProcessImage = async () => {
        if (!imageSrc || !completedCrop || !imgRef.current) return;

        try {
            setLoading(true);

            const scaleX = imgRef.current.naturalWidth / imgRef.current.width;
            const scaleY = imgRef.current.naturalHeight / imgRef.current.height;

            const pixelCrop = {
                x: Math.round(completedCrop.x * scaleX),
                y: Math.round(completedCrop.y * scaleY),
                width: Math.round(completedCrop.width * scaleX),
                height: Math.round(completedCrop.height * scaleY)
            };

            const croppedBlob = await getCroppedImg(imageSrc, pixelCrop);

            const formData = new FormData();
            formData.append('file', croppedBlob, 'passport_photo.png');

            const url = new URL(`${apiUrl}/remove-bg`);
            if (bgColor) {
                url.searchParams.append('bgcolor', bgColor);
            }

            const response = await fetch(url.toString(), {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) throw new Error('Failed to process image');

            const blob = await response.blob();
            setProcessedImage(URL.createObjectURL(blob));
        } catch (error) {
            console.error('Error processing image:', error);
            alert('Failed to process image. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleDownload = async () => {
        if (!processedImage) return;

        // Use pywebview's save_file if available
        if ((window as any).pywebview?.api?.save_file) {
            try {
                // processedImage is a blob URL, we need to convert it to base64 for Python
                const response = await fetch(processedImage);
                const blob = await response.blob();
                const reader = new FileReader();
                reader.onloadend = () => {
                    const base64data = reader.result as string;
                    (window as any).pywebview.api.save_file(base64data);
                };
                reader.readAsDataURL(blob);
            } catch (error) {
                console.error('Error converting blob to base64:', error);
            }
        } else {
            const link = document.createElement('a');
            link.href = processedImage;
            link.download = 'passport_photo.png';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    const handleDownloadPDF = async () => {
        if (!processedImage) return;

        if ((window as any).pywebview?.api?.print_directly) {
            try {
                const response = await fetch(processedImage);
                const blob = await response.blob();
                const reader = new FileReader();
                reader.onloadend = () => {
                    (window as any).pywebview.api.print_directly(reader.result as string);
                };
                reader.readAsDataURL(blob);
            } catch (error) {
                console.error('Error creating PDF:', error);
            }
        } else {
            alert('PDF generation is only available in the desktop app.');
        }
    };

    const handleReset = () => {
        formik.resetForm()
        setImageSrc(null);
        setCustomColors([
            { name: 'Transparent', value: '', class: 'bg-gray-200' },
            { name: 'White', value: '#ffffff', style: { backgroundColor: '#ffffff' }, isCustom: true },
            { name: 'Blue', value: '#0047ab', style: { backgroundColor: '#0047ab' }, isCustom: true },
            { name: 'Light Blue', value: '#add8e6', style: { backgroundColor: '#add8e6' }, isCustom: true },
        ]);
        setBgColor('');
        setLoading(false);
        setShowColorPicker(false);
        setProcessedImage(null);
    }
    return (
        <div className="flex flex-col gap-6 p-4">
            <UploadFile
                uploadId="photo-upload"
                handleFileChange={handleFileChange}
                handleReset={handleReset}
                uploadBtnLabel="Upload Image"
                uploadLabel='Upload A Image to Continue'
                resetLabel="Reset Image"
                accept='*/image/*'
                icon={ImageIcon}
                sourceFile={imageSrc}
            />

            {imageSrc && !processedImage && (
                <div className="flex flex-col gap-4">
                    <div className="flex justify-center items-center w-full p-4 overflow-hidden bg-gray-50">
                        <ReactCrop
                            crop={crop}
                            onChange={(c) => setCrop(c)}
                            onComplete={(c) => setCompletedCrop(c)}
                            aspect={2 / 2.5}
                            keepSelection
                        >
                            <img
                                ref={imgRef}
                                src={imageSrc}
                                alt="Crop source"
                                onLoad={onImageLoad}
                                style={{
                                    maxHeight: '690px',
                                    maxWidth: '100%'
                                }}
                                className="block w-auto"
                            />
                        </ReactCrop>
                    </div>


                    <div className="flex flex-col gap-2">
                        <div className="flex flex-wrap gap-3">
                            {customColors.map((color) => (
                                <button
                                    key={color.name}
                                    onClick={() => setBgColor(color.value)}
                                    style={color.style}
                                    className={`w-10 h-10 rounded-full ${color.class || ''} transition-all ${bgColor === color.value
                                        ? 'ring-2 ring-blue-500 ring-offset-2 scale-110'
                                        : 'hover:scale-105 shadow-sm border border-gray-100'
                                        }`}
                                    title={color.name}
                                />
                            ))}
                            <div className='relative'>
                                <Button
                                    handleOnClick={() => setShowColorPicker(!showColorPicker)}
                                    className='relative'
                                    icon={Plus}
                                    rounded
                                />
                                {showColorPicker && (
                                    <div className="absolute bottom-full left-0 mb-2 z-50 bg-white p-3 rounded-xl shadow-xl border border-gray-100 flex flex-col gap-3">
                                        <HexColorPicker color={newColor} onChange={setNewColor} className='w-full!' />
                                        <div className="flex gap-2 items-center">
                                            <div
                                                className="w-8 h-8 rounded-lg border shadow-sm"
                                                style={{ backgroundColor: newColor }}
                                            />
                                            <input
                                                type="text"
                                                value={newColor}
                                                onChange={(e) => setNewColor(e.target.value)}
                                                className="flex-1 text-xs p-1 border rounded uppercase font-mono"
                                            />
                                            <Button
                                                handleOnClick={handleAddCustomColor}
                                                icon={Plus}
                                                rounded
                                            >
                                                Add
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <Button
                        handleOnClick={handleProcessImage}
                        isLoading={loading}
                        loadingText="Processing..."
                        fullWidth
                        className="py-6"
                    >
                        <Scissors className="mr-2" size={20} />
                        Create Passport Size Photo
                    </Button>
                </div>
            )}

            {processedImage && (
                <>
                    <div className="flex flex-col items-center gap-6 bg-white p-8 rounded-xl shadow-sm border border-gray-100">
                        <div className="text-center">
                            <h3 className="text-lg font-medium text-gray-800 mb-1">Result</h3>
                            <p className="text-sm text-gray-500">Background removed successfully</p>
                        </div>

                        <div
                            className="relative group rounded-lg overflow-hidden border border-gray-200 shadow-inner"
                            style={{
                                backgroundImage: `conic-gradient(#f3f4f6 0.25turn, white 0.25turn 0.5turn, #f3f4f6 0.5turn 0.75turn, white 0.75turn)`,
                                backgroundSize: '20px 20px'
                            }}
                        >
                            <img
                                src={processedImage}
                                alt="Processed"
                                className="max-h-120 w-auto object-contain block relative z-10"
                            />
                        </div>

                        <div className="flex flex-col gap-3 w-full max-w-sm">
                            <div className="flex gap-3">
                                <Button
                                    handleOnClick={() => {
                                        setImageSrc(null);
                                        setProcessedImage(null);
                                    }}
                                    variant="outline"
                                    className="flex-1 justify-center"
                                >
                                    Reset
                                </Button>
                                <Button
                                    handleOnClick={handleDownload}
                                    className="flex-1 justify-center"
                                >
                                    <Download className="mr-2" size={18} />
                                    PNG
                                </Button>
                            </div>
                            <Button
                                handleOnClick={handleDownloadPDF}
                                className="w-full justify-center bg-red-600 hover:bg-red-700"
                            >
                                <Download className="mr-2" size={18} />
                                Download as PDF (Passport Size)
                            </Button>
                        </div>

                        <div className="w-full max-w-sm grid grid-cols-2 gap-4 border-t pt-6">
                            <div className="space-y-2">
                                <InputFeild
                                    formik={formik}
                                    label='Rows'
                                    name='rows'
                                    type='number'
                                    icon={Rows}
                                    minNumber={1}
                                    maxNumber={7}
                                />
                            </div>
                            <div className="space-y-2">
                                <InputFeild
                                    formik={formik}
                                    label='Columns'
                                    name='cols'
                                    type='number'
                                    icon={Columns}
                                    minNumber={1}
                                    maxNumber={6}
                                />
                            </div>
                            <div className="space-y-2">
                                <InputFeild
                                    formik={formik}
                                    label='Border Width'
                                    name='border'
                                    type='number'
                                    icon={RxBorderWidth}
                                    minNumber={1}
                                    maxNumber={6}
                                />
                            </div>
                            <div className="space-y-2">
                                <InputFeild
                                    formik={formik}
                                    label='Add Text To Image'
                                    name='imageLabel'
                                    type='text'
                                    icon={MdOutlineTextFields}
                                    minNumber={1}
                                    maxNumber={6}
                                />
                            </div>
                        </div>
                    </div>
                    <A4PageCanvas
                        imageSrc={processedImage}
                        numberOfRows={formik.values.rows}
                        numberOfCols={formik.values.cols}
                        borderWidth={formik.values.border}
                        hadnleOnPrint={handlePrint}
                        imageLabel={formik.values.imageLabel}
                        hasPrintAccess={!!(window as any).pywebview}
                        loading={loading}
                    />
                </>
            )}
        </div>
    );
};

export default PassportSizePhoto;
