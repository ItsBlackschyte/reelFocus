'use server';

/**
 * @fileOverview Uses LLM-assisted scene detection to help determine the best highlight moments.
 *
 * - analyzeVideoForHighlights - A function that handles the video analysis and highlight detection process.
 * - AnalyzeVideoInput - The input type for the analyzeVideoForHighlights function.
 * - AnalyzeVideoOutput - The return type for the analyzeVideoForHighlights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeVideoInputSchema = z.object({
  videoDataUri: z
    .string()
    .describe(
      'A video to analyze, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.'
    ),
});
export type AnalyzeVideoInput = z.infer<typeof AnalyzeVideoInputSchema>;

const AnalyzeVideoOutputSchema = z.object({
  highlightMoments: z
    .array(z.object({start: z.number(), end: z.number()}))
    .describe('An array of highlight moments, with start and end timestamps in seconds.'),
});
export type AnalyzeVideoOutput = z.infer<typeof AnalyzeVideoOutputSchema>;

export async function analyzeVideoForHighlights(
  input: AnalyzeVideoInput
): Promise<AnalyzeVideoOutput> {
  return analyzeVideoForHighlightsFlow(input);
}

const sceneDetectionTool = ai.defineTool({
  name: 'sceneDetection',
  description: 'Detects the different scenes present in the video.',
  inputSchema: z.object({
    videoDataUri: z
      .string()
      .describe(
        'The video to analyze, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.'
      ),
  }),
  outputSchema: z.array(z.object({start: z.number(), end: z.number()})),
},
async input => {
  // In a real implementation, this would use a dedicated scene detection library/service.
  // This dummy implementation returns some hardcoded scenes.
  console.log('Calling sceneDetection tool with video: ', input.videoDataUri);
  return [
    {start: 0, end: 10},
    {start: 15, end: 25},
    {start: 30, end: 40},
  ];
});

const analyzeVideoForHighlightsPrompt = ai.definePrompt({
  name: 'analyzeVideoForHighlightsPrompt',
  tools: [sceneDetectionTool],
  input: {schema: AnalyzeVideoInputSchema},
  output: {schema: AnalyzeVideoOutputSchema},
  prompt: `You are an AI video analyst that suggests the best moments for a short video reel.

Detect scenes within the provided video using the sceneDetection tool.

Based on the detected scenes, identify the most engaging and visually appealing moments that would capture audience attention.

Return an array of highlight moments with start and end timestamps in seconds.

Video: {{media url=videoDataUri}}
`,
});

const analyzeVideoForHighlightsFlow = ai.defineFlow(
  {
    name: 'analyzeVideoForHighlightsFlow',
    inputSchema: AnalyzeVideoInputSchema,
    outputSchema: AnalyzeVideoOutputSchema,
  },
  async input => {
    const {output} = await analyzeVideoForHighlightsPrompt(input);
    return output!;
  }
);
