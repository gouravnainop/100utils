import { useFormik } from "formik";
import { ArrowDown01, Folder, FolderUp, Pencil } from "lucide-react";
import { useState } from "react";
import { apiUrl } from "../../app.config";
import Button from "../../components/common/button/Button";
import InputFeild from "../../components/common/field/InputField";
import { BUTTON_VARIANT_MAP, STATUS_ICON_MAP, STATUS_TEXT_MAP } from "./constants";
import { RenameStatus, type BulkRenameFormValues } from "./types";
import { bulkRenameValidationSchema } from "./validation";


function BulkRenameTab() {
    const [renameStatus, setRenameStatus] = useState<RenameStatus>(RenameStatus.IDLE);
    const [renamedCount, setRenamedCount] = useState<number>(0);

    const formik = useFormik({
        initialValues: {
            folder: "",
            prefix: "",
            startNum: 1,
        },
        validationSchema: bulkRenameValidationSchema,
        onSubmit: async (values: BulkRenameFormValues) => {
            await handleRename(values);
        }
    })

    const selectFolder = async () => {
        try {
            setRenameStatus(RenameStatus.IDLE);
            const response = await fetch(`${apiUrl}/select-folder`);
            const data = await response.json();
            if (data.folder) {
                formik.setFieldValue("folder", data.folder);
            }
        } catch (error) {
            console.error("Error selecting folder:", error);
        }
    };

    const handleRename = async (values: BulkRenameFormValues) => {
        if (!values.folder || !values.prefix) {
            return;
        }
        try {
            setRenameStatus(RenameStatus.RENAMING);
            const response = await fetch(`${apiUrl}/bulk-rename`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    folder_location: values.folder,
                    prefix: values.prefix,
                    start_number: values.startNum,
                    numbering: true,
                }),
            });
            if (!response.ok) {
                throw new Error("Failed to rename files");
            }
            const result = await response.json();
            console.log(result)
            setRenamedCount(result.total_renamed);
            setRenameStatus(RenameStatus.SUCCESS);
        } catch (error) {
            setRenameStatus(RenameStatus.ERROR);
        } finally {
            formik.setSubmitting(false);
        }
    };

    return (
        <div className="flex items-center justify-center h-full">
            <form onSubmit={formik.handleSubmit} className="space-y-6 min-w-5xl">
                <div className="space-y-6">
                    <div className="flex gap-2 justify-center items-center relative">
                        <InputFeild
                            label="Folder Location"
                            placeholder="/home/user/Documents/photos"
                            formik={formik}
                            name="folder"
                            icon={Folder}
                            type="text"
                        />
                        <Button
                            handleOnClick={selectFolder}
                            variant="ghost"
                            className="absolute right-1 top-12.5 transform -translate-y-1/2"
                            btnType="button"
                            icon={FolderUp}
                        />
                    </div>
                </div>

                <div>
                    <InputFeild
                        label="Prefix"
                        placeholder="vacation_"
                        formik={formik}
                        name="prefix"
                        icon={Pencil}
                        type="text"
                    />
                </div>

                <div>
                    <InputFeild
                        label="Start Numbering From"
                        placeholder="1"
                        formik={formik}
                        name="startNum"
                        icon={ArrowDown01}
                        type="number"
                    />
                </div>
                <Button
                    fullWidth
                    variant={BUTTON_VARIANT_MAP[renameStatus]}
                    className="mb-2"
                    btnType="submit"
                    icon={STATUS_ICON_MAP[renameStatus]}
                    isLoading={formik.isSubmitting}
                    loadingText="Renaming"
                >
                    {STATUS_TEXT_MAP[renameStatus]} {renameStatus === RenameStatus.SUCCESS && `(${renamedCount} files renamed)`}
                </Button>
            </form>
        </div>
    );
}

export default BulkRenameTab;