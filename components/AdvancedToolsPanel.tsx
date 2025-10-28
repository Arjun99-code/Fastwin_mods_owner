
import React, { useState, useEffect } from 'react';
import type { Rule } from '../types';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Tooltip } from './ui/Tooltip';

interface AdvancedToolsPanelProps {
  rules: Rule[];
  setRules: (rules: Rule[]) => void;
  onSaveEncrypted: (password: string) => void;
  onLoadEncrypted: (password: string) => void;
}

export const AdvancedToolsPanel: React.FC<AdvancedToolsPanelProps> = ({
  rules,
  setRules,
  onSaveEncrypted,
  onLoadEncrypted,
}) => {
    const [rulesText, setRulesText] = useState('[]');
    const [storagePass, setStoragePass] = useState('');
    
    useEffect(() => {
        try {
            setRulesText(JSON.stringify(rules, null, 2));
        } catch {
            setRulesText("[]");
        }
    }, [rules]);

    const handleApplyRules = () => {
        try {
            const r = JSON.parse(rulesText);
            if (!Array.isArray(r)) throw new Error('Rules must be an array');
            setRules(r);
            alert(`Loaded ${r.length} rules`);
        } catch (e: any) {
            alert(`Invalid rules JSON: ${e.message}`);
        }
    };
    
    const handleSave = () => {
        const pass = storagePass || prompt('Enter passphrase to encrypt local data');
        if (pass) {
            onSaveEncrypted(pass);
        }
    };

    const handleLoad = () => {
        const pass = storagePass || prompt('Enter passphrase to decrypt local data');
        if (pass) {
            onLoadEncrypted(pass);
        }
    };
    
    return (
        <Card>
            <h2 className="font-bold text-white">Advanced Tools</h2>
            <p className="text-sm text-slate-400">Custom rules and encrypted local storage</p>
            
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Custom Rules */}
                <div>
                     <Tooltip content="Define custom logic to override statistical predictions. Rules are checked in order.">
                        <label className="block text-sm font-medium text-slate-400 mb-1">Custom Rules (JSON)</label>
                    </Tooltip>
                    <textarea
                        value={rulesText}
                        onChange={(e) => setRulesText(e.target.value)}
                        className="w-full h-24 bg-slate-900/50 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#ff4d4f]/50 focus:border-[#ff4d4f]"
                        placeholder='[{"if":{"lastColor":"green","count":3},"then":{"predictColor":"red"}}]'
                    />
                    <div className="flex gap-2 mt-2">
                        <Button variant="ghost" onClick={handleApplyRules} className="w-full">Apply Rules</Button>
                    </div>
                </div>

                {/* Encrypted Storage */}
                <div>
                    <label className="block text-sm font-medium text-slate-400 mb-1">Encrypted Local Storage</label>
                    <Input
                        type="password"
                        placeholder="Storage passphrase (optional)"
                        value={storagePass}
                        onChange={(e) => setStoragePass(e.target.value)}
                    />
                    <div className="flex gap-2 mt-2">
                        <Button variant="ghost" onClick={handleSave} className="w-full">Save Encrypted</Button>
                        <Button variant="ghost" onClick={handleLoad} className="w-full">Load Encrypted</Button>
                    </div>
                </div>
            </div>
        </Card>
    );
};
