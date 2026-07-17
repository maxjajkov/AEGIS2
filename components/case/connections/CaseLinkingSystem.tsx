
import React, { useState } from 'react';
import { Case } from '../../../types';
import { HierarchicalLinking } from './HierarchicalLinking';
import { CaseGroupLinking } from './CaseGroupLinking';

interface CaseLinkingSystemProps {
    data: Case;
    // Fix: Added missing onChange prop to allow state updates from child components
    onChange?: (updatedCase: Case) => void;
    onStatusChange?: (isActive: boolean) => void;
}

export const CaseLinkingSystem: React.FC<CaseLinkingSystemProps> = ({ data, onChange, onStatusChange }) => {
    const [isHierarchicalActive, setIsHierarchicalActive] = useState(false);
    const [isGroupActive, setIsGroupActive] = useState(false);

    // Communicate status to parent tab for highlighting
    const handleStatusUpdate = (hierarchical: boolean, group: boolean) => {
        setIsHierarchicalActive(hierarchical);
        setIsGroupActive(group);
        if (onStatusChange) {
            onStatusChange(hierarchical || group);
        }
    };

    return (
        <div className="flex flex-col xl:flex-row gap-6 animate-in fade-in duration-500 items-start">
            {/* 1. Hierarchical System */}
            <div className="flex-1 w-full">
                <HierarchicalLinking 
                    currentCase={data} 
                    // Fix: Pass onChange prop to child component
                    onChange={onChange}
                    onStateChange={(active) => handleStatusUpdate(active, isGroupActive)} 
                />
            </div>

            {/* 2. Group System */}
            <div className="flex-1 w-full">
                <CaseGroupLinking 
                    currentCase={data} 
                    // Fix: Pass onChange prop to child component
                    onChange={onChange}
                    onStateChange={(active) => handleStatusUpdate(isHierarchicalActive, active)} 
                />
            </div>
        </div>
    );
};
