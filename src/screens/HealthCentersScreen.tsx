import React from 'react';
import { HealthCenterFinder } from '../components/vaxie/HealthCenterFinder';
import type { HealthCenterResult } from '../types/vaxie';

export const HealthCentersScreen: React.FC<{
  onSelectCenterForMap: (center: HealthCenterResult) => void;
}> = ({ onSelectCenterForMap }) => <HealthCenterFinder onSelectCenterForMap={onSelectCenterForMap} />;
