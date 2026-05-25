import type { ReactNode } from "react";

interface TabViewProps {
    children: ReactNode;
}
const TabView = ({ children }: TabViewProps) => {
    return (
        <div className="w-full overflow-scroll h-screen bg-gray-100">
            {children}
        </div>
    )
}

export default TabView
