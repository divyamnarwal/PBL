export const BUILDINGS = [
  {
    buildingId: 'office-demo-001',
    buildingType: 'OFFICE',
    emissions: [
      { emissionSource: 'HVAC', actualPercentage: 65 },
      { emissionSource: 'LIGHTING', actualPercentage: 15 },
      { emissionSource: 'ELECTRICITY', actualPercentage: 15 },
      { emissionSource: 'EQUIPMENT', actualPercentage: 5 }
    ]
  },
  {
    buildingId: 'campus-demo-001',
    buildingType: 'CAMPUS',
    emissions: [
      { emissionSource: 'TRANSPORT', actualPercentage: 35 },
      { emissionSource: 'ELECTRICITY', actualPercentage: 30 },
      { emissionSource: 'LIGHTING', actualPercentage: 20 },
      { emissionSource: 'EQUIPMENT', actualPercentage: 15 }
    ]
  }
];
