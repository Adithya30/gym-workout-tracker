import React from 'react';

const SkeletonCard = () => {
    return (
        <div className="p-6 rounded-2xl bg-card border border-gray-800 animate-pulse">
            <div className="flex justify-between items-start mb-4">
                <div className="space-y-2">
                    <div className="h-6 w-32 bg-gray-800 rounded"></div>
                    <div className="h-3 w-24 bg-gray-800 rounded"></div>
                </div>
                <div className="h-8 w-8 bg-gray-800 rounded-full"></div>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="h-10 bg-gray-800 rounded-lg"></div>
                <div className="h-10 bg-gray-800 rounded-lg"></div>
                <div className="h-10 bg-gray-800 rounded-lg"></div>
            </div>

            <div className="h-16 bg-gray-800 rounded-xl"></div>
        </div>
    );
};

export default SkeletonCard;
