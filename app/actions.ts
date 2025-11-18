
"use server";

import { z } from "zod";
import { admePropertyPrediction, ADMEPropertyPredictionOutput } from "@/ai/flows/adme-property-prediction";
import { explainAdmePrediction, ExplainAdmePredictionOutput } from "@/ai/flows/prediction-explanation";

const formSchema = z.object({
  smiles: z.string().min(1, "SMILES string cannot be empty."),
});

export interface PredictionResult {
  prediction: ADMEPropertyPredictionOutput;
  explanation: ExplainAdmePredictionOutput;
}

export interface ActionState {
  data?: PredictionResult;
  error?: string;
  message?: string;
}

export async function getAdmePrediction(
  prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const validatedFields = formSchema.safeParse({
    smiles: formData.get("smiles"),
  });

  if (!validatedFields.success) {
    return {
      error: "Invalid SMILES string.",
    };
  }

  const smiles = validatedFields.data.smiles;

  try {
    const prediction = await admePropertyPrediction({ smilesString: smiles });
    
    const explanation = await explainAdmePrediction({
        smiles: smiles,
        propertyName: "Solubility",
        propertyValue: prediction.waterSolubility.logS,
    });

    return {
      data: { prediction, explanation },
      message: "Prediction successful.",
    };
  } catch (error) {
    console.error(error);
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
    return {
      error: `Failed to get prediction: ${errorMessage}`,
    };
  }
}
