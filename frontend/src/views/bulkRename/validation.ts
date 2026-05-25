import * as Yup from "yup";

export const bulkRenameValidationSchema = Yup.object().shape({

    folder: Yup.string().required("Folder is required"),

    prefix: Yup.string().required("Prefix is required"),

    startNum: Yup.number().min(0, "Start number must be a positive integer").required("Start number is required"),

});
