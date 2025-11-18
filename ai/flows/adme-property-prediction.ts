// This is a server-side file.
'use server';
/**
 * @fileOverview Predicts ADME properties of a molecule given its SMILES string.
 *
 * - admePropertyPrediction - A function that handles the ADME property prediction process.
 * - ADMEPropertyPredictionInput - The input type for the admePropertyPrediction function.
 * - ADMEPropertyPredictionOutput - The return type for the admePropertyPrediction function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ADMEPropertyPredictionInputSchema = z.object({
  smilesString: z.string().describe('The SMILES string of the molecule.'),
});
export type ADMEPropertyPredictionInput = z.infer<typeof ADMEPropertyPredictionInputSchema>;

const PhysicochemicalPropertiesSchema = z.object({
  formula: z.string().describe('The chemical formula of the molecule.'),
  molecularWeight: z.number().describe('The molecular weight of the molecule in g/mol.'),
  numHeavyAtoms: z.number().describe('The number of heavy atoms in the molecule.'),
  numAromaticHeavyAtoms: z.number().describe('The number of aromatic heavy atoms in the molecule.'),
  fractionCsp3: z.number().describe('The fraction of sp3 hybridized carbon atoms.'),
  numRotatableBonds: z.number().describe('The number of rotatable bonds in the molecule.'),
  numHbondAcceptors: z.number().describe('The number of hydrogen bond acceptors in the molecule.'),
  numHbondDonors: z.number().describe('The number of hydrogen bond donors in the molecule.'),
  molarRefractivity: z.number().describe('The molar refractivity of the molecule.'),
  tpsa: z.number().describe('The topological polar surface area of the molecule in Å².')
});

const LipophilicitySchema = z.object({
  iLogP: z.number().describe('The iLOGP value for lipophilicity.'),
  xLogP3: z.number().describe('The XLOGP3 value for lipophilicity.'),
  wLogP: z.number().describe('The WLOGP value for lipophilicity.'),
  mLogP: z.number().describe('The MLOGP value for lipophilicity.'),
  silicosItLogP: z.number().describe('The SILICOS-IT LogP value for lipophilicity.'),
  consensusLogP: z.number().describe('The consensus LogP value for lipophilicity.'),
});

const WaterSolubilitySchema = z.object({
    logS: z.number().describe('The LogS value for water solubility.'),
    solubility: z.string().describe('The solubility value in mg/ml and mol/l.'),
    class: z.string().describe('The solubility class (e.g., Soluble, Very Soluble).')
});

const PharmacokineticsSchema = z.object({
    giAbsorption: z.string().describe('The gastrointestinal absorption prediction (e.g., High, Low).'),
    bbbPermeant: z.boolean().describe('Whether the molecule is a blood-brain barrier permeant.'),
    pGpSubstrate: z.boolean().describe('Whether the molecule is a P-glycoprotein substrate.'),
    cyp1a2Inhibitor: z.boolean().describe('Whether the molecule is a CYP1A2 inhibitor.'),
    cyp2c19Inhibitor: z.boolean().describe('Whether the molecule is a CYP2C19 inhibitor.'),
    cyp2c9Inhibitor: z.boolean().describe('Whether the molecule is a CYP2C9 inhibitor.'),
    cyp2d6Inhibitor: z.boolean().describe('Whether the molecule is a CYP2D6 inhibitor.'),
    cyp3a4Inhibitor: z.boolean().describe('Whether the molecule is a CYP3A4 inhibitor.'),
    logKp: z.number().describe('The skin permeation value in cm/s.')
});

const DruglikenessSchema = z.object({
    lipinski: z.string().describe('The Lipinski rule violation status (e.g., Yes; 0 violation).'),
    ghose: z.string().describe('The Ghose filter violation status.'),
    veber: z.string().describe('The Veber rule violation status.'),
    egan: z.string().describe('The Egan rule violation status.'),
    muegge: z.string().describe('The Muegge rule violation status.'),
    bioavailabilityScore: z.number().describe('The bioavailability score.')
});

const MedicinalChemistrySchema = z.object({
    pains: z.string().describe('The PAINS (Pan Assay Interference Compounds) alert.'),
    brenk: z.string().describe('The Brenk alert for structural alerts.'),
    leadlikeness: z.string().describe('The lead-likeness violation status.'),
    syntheticAccessibility: z.number().describe('The synthetic accessibility score.')
});

const RadarDataSchema = z.object({
    lipo: z.number().describe('Lipophilicity value for radar chart'),
    size: z.number().describe('Size value for radar chart'),
    polar: z.number().describe('Polarity value for radar chart'),
    insolu: z.number().describe('Insolubility value for radar chart'),
    insatu: z.number().describe('Insaturation value for radar chart'),
    flex: z.number().describe('Flexibility value for radar chart'),
});


const ADMEPropertyPredictionOutputSchema = z.object({
    moleculeName: z.string().describe('The common name of the molecule.'),
    physicochemicalProperties: PhysicochemicalPropertiesSchema,
    lipophilicity: LipophilicitySchema,
    waterSolubility: WaterSolubilitySchema,
    pharmacokinetics: PharmacokineticsSchema,
    druglikeness: DruglikenessSchema,
    medicinalChemistry: MedicinalChemistrySchema,
    radar: RadarDataSchema,
    moleculeImageUrl: z.string().describe('A URL to an image of the molecule.'),
});

const ADMEPropertyPredictionPromptOutputSchema = ADMEPropertyPredictionOutputSchema.omit({ moleculeImageUrl: true });


export type ADMEPropertyPredictionOutput = z.infer<typeof ADMEPropertyPredictionOutputSchema>;

export async function admePropertyPrediction(input: ADMEPropertyPredictionInput): Promise<ADMEPropertyPredictionOutput> {
  return admePropertyPredictionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'admePropertyPredictionPrompt',
  input: {schema: ADMEPropertyPredictionInputSchema},
  output: {schema: ADMEPropertyPredictionPromptOutputSchema},
  prompt: `You are an expert in ADME properties of molecules.
  Given the SMILES string of a molecule, you will first identify the common name of the molecule.
  Then, you will predict its ADME properties based on the SwissADME tool.
  SMILES string: {{{smilesString}}}
  Please provide a full report. For any boolean value, return a boolean, not a string. For numeric values, return a number.`,
});

const admePropertyPredictionFlow = ai.defineFlow(
  {
    name: 'admePropertyPredictionFlow',
    inputSchema: ADMEPropertyPredictionInputSchema,
    outputSchema: ADMEPropertyPredictionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    const moleculeImageUrl = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/smiles/${encodeURIComponent(input.smilesString)}/PNG`;
    return {
        ...output!,
        moleculeImageUrl,
    };
  }
);
