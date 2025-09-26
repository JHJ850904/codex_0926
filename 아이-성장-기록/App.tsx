import React, { useState, useMemo, useEffect } from 'react';
// Fix: Use `Record` directly to avoid confusion with the specific `GrowthRecord` type.
import type { Child, Record } from './types';
import useLocalStorage from './hooks/useLocalStorage';
import Header from './components/Header';
import ChildSelector from './components/ChildSelector';
import Dashboard from './components/Dashboard';
import AddChildModal from './components/AddChildModal';
import AddRecordModal from './components/AddRecordModal';
import { Welcome } from './components/Welcome';

const App: React.FC = () => {
  const [children, setChildren] = useLocalStorage<Child[]>('growth-tracker-children', []);
  const [selectedChildId, setSelectedChildId] = useLocalStorage<string | null>('growth-tracker-selected-child', null);
  const [isAddChildModalOpen, setAddChildModalOpen] = useState(false);
  const [isAddRecordModalOpen, setAddRecordModalOpen] = useState(false);

  // Effect to manage child selection logic, avoiding side-effects in render
  useEffect(() => {
    const selectedChildExists = selectedChildId && children.some(c => c.id === selectedChildId);

    // If no child is selected, or if the selected child was deleted, select the first child available.
    if ((!selectedChildId || !selectedChildExists) && children.length > 0) {
      setSelectedChildId(children[0].id);
    } else if (children.length === 0) {
      setSelectedChildId(null);
    }
  }, [children, selectedChildId, setSelectedChildId]);


  const selectedChild = useMemo(() => {
    return children.find(child => child.id === selectedChildId) || null;
  }, [children, selectedChildId]);

  const handleAddChild = (child: Omit<Child, 'id' | 'records'>) => {
    const newChild: Child = {
      ...child,
      id: Date.now().toString(),
      records: [],
    };
    const newChildren = [...children, newChild];
    setChildren(newChildren);
    setSelectedChildId(newChild.id);
    setAddChildModalOpen(false);
  };

  const handleAddRecord = (record: Omit<Record, 'id'>) => {
    if (!selectedChildId) return;

    // Fix: Add type assertion `as Record` because TypeScript can't infer the correct discriminated union type after spreading.
    const newRecord: Record = { ...record, id: Date.now().toString() } as Record;

    const updatedChildren = children.map(child => {
      if (child.id === selectedChildId) {
        const sortedRecords = [...child.records, newRecord].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        return { ...child, records: sortedRecords };
      }
      return child;
    });

    setChildren(updatedChildren);
    setAddRecordModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <Header onAddChildClick={() => setAddChildModalOpen(true)} hasChildren={children.length > 0} />
      <main className="p-4 sm:p-6 max-w-4xl mx-auto">
        {children.length > 0 ? (
          <>
            <ChildSelector
              children={children}
              selectedChildId={selectedChildId}
              onSelectChild={setSelectedChildId}
            />
            {selectedChild ? (
              <Dashboard
                child={selectedChild}
                onAddRecordClick={() => setAddRecordModalOpen(true)}
              />
            ) : (
               <div className="text-center py-10">
                  <p className="text-lg text-slate-500">아이를 선택해주세요.</p>
               </div>
            )}
          </>
        ) : (
          <Welcome onAddChildClick={() => setAddChildModalOpen(true)} />
        )}
      </main>

      <AddChildModal
        isOpen={isAddChildModalOpen}
        onClose={() => setAddChildModalOpen(false)}
        onAddChild={handleAddChild}
      />
      
      <AddRecordModal
        isOpen={isAddRecordModalOpen && !!selectedChild}
        onClose={() => setAddRecordModalOpen(false)}
        onAddRecord={handleAddRecord}
    />
    </div>
  );
};

export default App;