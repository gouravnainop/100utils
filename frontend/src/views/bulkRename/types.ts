
export interface BulkRenameFormValues {
    folder: string;
    prefix: string;
    startNum: number;
}

export enum RenameStatus {
    IDLE = "idle",
    RENAMING = "renaming",
    SUCCESS = "success",
    ERROR = "error",
}

export enum ButtonVariant {
    PRIMARY = "primary",
    OUTLINE = "outline",
    SUCCESS = "success",
    ERROR = "danger"
}
