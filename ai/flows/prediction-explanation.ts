// prediction-explanation.ts
'use server';

/**
 * @fileOverview Explains ADME property predictions for a given molecule.
 *
 * - explainAdmePrediction - A function that handles the explanation process.
 * - ExplainAdmePredictionInput - The input type for the explainAdmePrediction function.
 * - ExplainAdmePredictionOutput - The return type for the explainAdmePrediction function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExplainAdmePredictionInputSchema = z.object({
  smiles: z.string().describe('The SMILES string of the molecule.'),
  propertyName: z.string().describe('The name of the ADME property to explain (e.g., solubility, absorption).'),
  propertyValue: z.number().describe('The predicted value of the ADME property.'),
});
export type ExplainAdmePredictionInput = z.infer<typeof ExplainAdmePredictionInputSchema>;

const ExplainAdmePredictionOutputSchema = z.object({
  explanation: z.string().describe('An explanation of why the ADME property is predicted for the molecule.'),
});
export type ExplainAdmePredictionOutput = z.infer<typeof ExplainAdmePredictionOutputSchema>;

export async function explainAdmePrediction(input: ExplainAdmePredictionInput): Promise<ExplainAdmePredictionOutput> {
  return explainAdmePredictionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'explainAdmePredictionPrompt',
  input: {schema: ExplainAdmePredictionInputSchema},
  output: {schema: ExplainAdmePredictionOutputSchema},
  prompt: `You are an expert medicinal chemist explaining ADME property predictions.

You are provided with the SMILES string of a molecule, the name of an ADME property, and the predicted value of that property.

Your task is to explain why the ADME property is predicted for the molecule, based on its structure.

SMILES: {{{smiles}}}
Property Name: {{{propertyName}}}
Property Value: {{{propertyValue}}}

Explanation:`,
});

const explainAdmePredictionFlow = ai.defineFlow(
  {
    name: 'explainAdmePredictionFlow',
    inputSchema: ExplainAdmePredictionInputSchema,
    outputSchema: ExplainAdmePredictionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
