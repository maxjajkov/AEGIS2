
import React from 'react';
import { DirectoryType } from '../../types';
import { TowingRegister } from '../registers/towing/TowingRegister'; // Updated
import { EvidenceRegister } from '../registers/EvidenceRegister';
import { DeigRegister } from '../registers/DeigRegister';
import { VisitorRegister } from '../registers/VisitorRegister';
import { VehicleRegister } from '../registers/vehicle/VehicleRegister';
import { KeyRegister } from '../registers/KeyRegister';
import { StationLogRegister } from '../registers/StationLogRegister';

interface DirectoryModuleProps {
  type: DirectoryType;
}

export const DirectoryModule: React.FC<DirectoryModuleProps> = ({ type }) => {
  const renderContent = () => {
      if (type === 'towing') return <TowingRegister />;
      if (type === 'evidence') return <EvidenceRegister />;
      if (type === 'deig') return <DeigRegister />;
      if (type === 'visitors') return <VisitorRegister />;
      if (type === 'vehicles') return <VehicleRegister />;
      if (type === 'keys') return <KeyRegister />;
      if (type === 'stationLog') return <StationLogRegister />;
      return <div>Liste nicht gefunden</div>;
  };

  return renderContent();
};
