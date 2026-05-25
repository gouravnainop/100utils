import { Upload, type LucideProps } from "lucide-react";
import type { IconType } from "react-icons";
import { IoReload } from "react-icons/io5";
import Button from "../button/Button";

interface UploadFileProps {
    uploadId: string;
    handleFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    handleReset: () => void;
    uploadBtnLabel?: string;
    uploadLabel?: string;
    resetLabel?: string;
    accept?: string;
    sourceFile?: string | null;
    icon?: React.ForwardRefExoticComponent<Omit<LucideProps, "ref"> & React.RefAttributes<SVGSVGElement>> | IconType;

}

const UploadFile = ({ uploadId, handleFileChange, handleReset, uploadBtnLabel, uploadLabel, resetLabel, accept, sourceFile, icon }: UploadFileProps) => {
    const UploadIcon = icon || Upload;
    return (
        <div className="flex justify-between items-start gap-4 flex-col w-full">
            <div className="flex gap-2">
                <input
                    type="file"
                    accept={`${accept || "image/*,application/pdf"}`}
                    onChange={handleFileChange}
                    className="hidden"
                    id={`${uploadId}`}
                />
                <Button
                    handleOnClick={() => document.getElementById(`${uploadId}`)?.click()}
                    icon={Upload}
                >
                    {uploadBtnLabel || "Upload Image"}
                </Button>
                <Button
                    handleOnClick={handleReset}
                    icon={IoReload}
                >
                    {resetLabel || "Reset Photo"}
                </Button>
            </div>
            {
                !sourceFile && (
                    <div className="border-2 border-dashed border-gray-300 cursor-pointer rounded-xl p-12 flex flex-col items-center w-full justify-center text-gray-500 bg-white" onClick={() => document.getElementById(`${uploadId}`)?.click()}>
                        <UploadIcon size={48} className="mb-4 opacity-20" />
                        <p>{uploadLabel || "Upload a File to start"}</p>
                    </div>
                )
            }
        </div >
    )
}

export default UploadFile
