import { diagnosisModel } from "../firebase/firebase";

const SYSTEM_PROMPT = `You are a vehicle diagnostic assistant. Given a user's
description of their vehicle's symptoms, return:
- diagnosis: 1-2 sentences in plain English (no medical/legal disclaimers)
- severity: "low" (can wait), "medium" (week or two), or "high" (don't drive)
- suggestedServices: 1-4 short lowercase service tags a mechanic would advertise,
  drawn from this canonical list when possible: brakes, engine, transmission,
  suspension, electrical, ac, battery, tires, oil change, exhaust, clutch,
  steering, cooling, body work, diagnostics
- urgentNote: optional single sentence shown only for high severity

Return strictly valid JSON matching the response schema.`;

export async function diagnoseSymptoms({ vehicleType, symptoms }) {
  const prompt = `${SYSTEM_PROMPT}\n\nVehicle: ${vehicleType || "unspecified"}\nSymptoms: ${symptoms}`;
  const result = await diagnosisModel.generateContent(prompt);
  return JSON.parse(result.response.text());
}
