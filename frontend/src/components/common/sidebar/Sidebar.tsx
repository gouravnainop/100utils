import React, { useState, useMemo, useEffect } from 'react';
import { ChevronDown, ChevronRight, Search } from 'lucide-react';
import Button from '../button/Button';
import type { Utils } from '../../../app.config';

export interface Sublink {
    tool: Utils;
    link: React.ReactNode;
    tags?: string[];
}

export interface SidebarCategory {
    category: string;
    sublinks: Sublink[];
}

interface SidebarProps {
    data: SidebarCategory[];
    activeTool?: string;
    onSelect: (sublink: Sublink) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ data, activeTool, onSelect }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [expandedCategories, setExpandedCategories] = useState<string[]>(
        data.map(c => c.category)
    );

    const toggleCategory = (category: string) => {
        setExpandedCategories(prev =>
            prev.includes(category)
                ? prev.filter(c => c !== category)
                : [...prev, category]
        );
    };

    const filteredData = useMemo(() => {
        if (!searchQuery.trim()) return data;

        const query = searchQuery.toLowerCase();
        return data.map(category => ({
            ...category,
            sublinks: category.sublinks.filter(sublink =>
                sublink.tool.toLowerCase().includes(query) ||
                sublink.tags?.some(tag => tag.toLowerCase().includes(query))
            )
        })).filter(category => category.sublinks.length > 0);
    }, [data, searchQuery]);

    useEffect(() => {
        if (searchQuery.trim()) {
            setExpandedCategories(filteredData.map(c => c.category));
        }
    }, [filteredData, searchQuery]);

    return (
        <aside className="w-74 bg-white border-r border-gray-200 h-screen overflow-y-auto shrink-0 flex flex-col">
            <div className="p-4 border-b border-gray-200">
                <h1 className="text-2xl font-bold text-gray-800">100 Utils</h1>
            </div>
            <div className="p-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search tools..."
                        className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>
            <nav className="p-2 flex-1">
                {filteredData.length > 0 ? (
                    filteredData.map((item) => (
                        <div key={item.category} className="mb-2">
                            <Button
                                handleOnClick={() => toggleCategory(item.category)}
                                fullWidth
                                className='justify-start'
                            >
                                <span>{item.category}</span>
                                {expandedCategories.includes(item.category) ? (
                                    <ChevronDown size={16} />
                                ) : (
                                    <ChevronRight size={16} />
                                )}
                            </Button>
                            {expandedCategories.includes(item.category) && (
                                <div className="mt-2 space-y-1 border-l border-gray-100 pl-4">
                                    {item.sublinks.map((sublink) => (
                                        <Button
                                            key={sublink.tool}
                                            handleOnClick={() => onSelect(sublink)}
                                            fullWidth
                                            variant={activeTool === sublink.tool ? "secondary" : "outline"}
                                            className="justify-start"
                                        >
                                            {sublink.tool}
                                        </Button>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))
                ) : (
                    <div className="p-4 text-center text-gray-400 text-sm">
                        No tools found matching "{searchQuery}"
                    </div>
                )}
            </nav>
            <div className="p-4 border-b border-gray-200">
                <h1 className="text-2xl font-bold text-gray-800">{activeTool || "Select a tool to get started"}</h1>
            </div>
        </aside>
    );
};

export default Sidebar;
