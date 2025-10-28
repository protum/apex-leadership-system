import React, { useState, useEffect, useCallback } from 'react';
import Card from './Card';
import { Stakeholder } from '../types';
import { useGamification } from '../context/GamificationContext';
import { StyledInput, StyledTextarea, PrimaryButton } from './common';

const StakeholderItem: React.FC<{ stakeholder: Stakeholder; onRemove: (id: number) => void }> =
  React.memo(({ stakeholder, onRemove }) => (
    <div className="p-4 bg-black/5 rounded-xl flex justify-between items-start">
      <div>
        <p className="font-semibold text-gray-800">{stakeholder.name}</p>
        <p className="text-sm text-blue-700">{stakeholder.role}</p>
        <p className="text-sm text-gray-500 mt-1">{stakeholder.notes}</p>
      </div>
      <button
        onClick={() => onRemove(stakeholder.id)}
        className="text-red-400 hover:text-red-600 text-2xl font-bold"
      >
        &times;
      </button>
    </div>
  ));

const RelationshipBuilder: React.FC = () => {
  const { addPoints, achievements } = useGamification();

  const [stakeholders, setStakeholders] = useState<Stakeholder[]>(() => {
    try {
      const saved = localStorage.getItem('relationshipStakeholders');
      return saved
        ? JSON.parse(saved)
        : [
            {
              id: 1,
              name: 'Team Member A',
              role: 'Direct Report',
              notes: 'Weekly 1-on-1s. Motivated by public recognition.',
            },
            {
              id: 2,
              name: 'Jane Doe',
              role: 'Key Investor',
              notes: 'Monthly email update. Prefers data-driven reports.',
            },
            {
              id: 3,
              name: 'Mr. Okello',
              role: 'Community Elder',
              notes: 'Consult on community impact projects. Respect is crucial.',
            },
          ];
    } catch (e) {
      console.error('Failed to parse stakeholders from localStorage', e);
      return [];
    }
  });

  const [newStakeholder, setNewStakeholder] = useState({ name: '', role: '', notes: '' });

  useEffect(() => {
    localStorage.setItem('relationshipStakeholders', JSON.stringify(stakeholders));
  }, [stakeholders]);

  const handleAddStakeholder = () => {
    if (!newStakeholder.name || !newStakeholder.role) return;
    setStakeholders([...stakeholders, { ...newStakeholder, id: Date.now() }]);
    setNewStakeholder({ name: '', role: '', notes: '' });

    if (!achievements.connector.unlocked) {
      addPoints(30, 'connector');
    }
  };

  const handleRemoveStakeholder = useCallback((id: number) => {
    setStakeholders((prev) => prev.filter((s) => s.id !== id));
  }, []);

  return (
    <div className="space-y-8">
      <h2 className="text-3xl md:text-4xl font-bold text-gray-900">Relationship Builder</h2>
      <p className="text-base md:text-lg text-gray-600">
        Leadership success in Uganda is deeply tied to the quality of your relationships. Map your
        key stakeholders to build trust intentionally.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Card title="Key Stakeholder Map">
            <div className="space-y-4">
              {stakeholders.map((s) => (
                <StakeholderItem key={s.id} stakeholder={s} onRemove={handleRemoveStakeholder} />
              ))}
            </div>
            <div className="mt-8 border-t border-white/30 pt-6 space-y-4">
              <h4 className="text-lg font-semibold">Add New Stakeholder</h4>
              <StyledInput
                type="text"
                placeholder="Name"
                value={newStakeholder.name}
                onChange={(e) => setNewStakeholder({ ...newStakeholder, name: e.target.value })}
              />
              <StyledInput
                type="text"
                placeholder="Role (e.g., Investor, Team Lead)"
                value={newStakeholder.role}
                onChange={(e) => setNewStakeholder({ ...newStakeholder, role: e.target.value })}
              />
              <StyledTextarea
                placeholder="Notes on how to build the relationship..."
                value={newStakeholder.notes}
                onChange={(e) => setNewStakeholder({ ...newStakeholder, notes: e.target.value })}
              />
              <div className="pt-2">
                <PrimaryButton onClick={handleAddStakeholder}>Add Stakeholder</PrimaryButton>
              </div>
            </div>
          </Card>
        </div>
        <div>
          <Card title="Tips for Ugandan Context">
            <ul className="list-none space-y-4 text-gray-600">
              <li className="flex items-start space-x-3">
                <span className="text-xl">🤝</span>
                <div>
                  <span className="font-semibold text-gray-800">Greeting Matters:</span> Always take
                  time for pleasantries before diving into business.
                </div>
              </li>
              <li className="flex items-start space-x-3">
                <span className="text-xl">🏛️</span>
                <div>
                  <span className="font-semibold text-gray-800">Respect for Elders:</span> Show
                  deference to older individuals, using appropriate titles.
                </div>
              </li>
              <li className="flex items-start space-x-3">
                <span className="text-xl">🗣️</span>
                <div>
                  <span className="font-semibold text-gray-800">Face-to-Face is Best:</span> Crucial
                  conversations are often best had in person to build genuine rapport.
                </div>
              </li>
              <li className="flex items-start space-x-3">
                <span className="text-xl">🌱</span>
                <div>
                  <span className="font-semibold text-gray-800">Community Focus:</span> Show how
                  your work benefits the broader community to build social capital.
                </div>
              </li>
              <li className="flex items-start space-x-3">
                <span className="text-xl">⏳</span>
                <div>
                  <span className="font-semibold text-gray-800">Patience is a Virtue:</span> Rushing
                  can be perceived as disrespectful. Allow for consultation.
                </div>
              </li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default RelationshipBuilder;
