import type { ForwardRefExoticComponent } from "react"
import { ButtonVariant, RenameStatus } from "./types"
import { BadgeCheck, Ban, Wrench, WrenchIcon, type LucideProps } from "lucide-react"

export const STATUS_TEXT_MAP: Record<RenameStatus, string> = {
    [RenameStatus.IDLE]: "Rename Files",
    [RenameStatus.RENAMING]: "Renaming...",
    [RenameStatus.SUCCESS]: "Renamed Successfully!",
    [RenameStatus.ERROR]: "Error Renaming Files",
}

export const STATUS_ICON_MAP: Record<RenameStatus, ForwardRefExoticComponent<Omit<LucideProps, "ref"> & React.RefAttributes<SVGSVGElement>>> = {
    [RenameStatus.IDLE]: WrenchIcon,
    [RenameStatus.RENAMING]: Wrench,
    [RenameStatus.SUCCESS]: BadgeCheck,
    [RenameStatus.ERROR]: Ban,
}

export const BUTTON_VARIANT_MAP: Record<RenameStatus, ButtonVariant> = {
    [RenameStatus.IDLE]: ButtonVariant.PRIMARY,
    [RenameStatus.RENAMING]: ButtonVariant.PRIMARY,
    [RenameStatus.SUCCESS]: ButtonVariant.SUCCESS,
    [RenameStatus.ERROR]: ButtonVariant.ERROR,
}